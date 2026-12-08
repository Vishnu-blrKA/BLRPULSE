// A small banner asking whether visitors want notifications about new events.
// Nothing is sent: tapping "Allow" only asks the browser for permission.
//   • Shown a few seconds after the page opens, never straight away (browsers
//     treat an instant prompt as spam and may block the site from asking at all).
//   • Hidden if the browser can't do notifications, or the visitor already answered,
//     or tapped "Not now" in the last 14 days.
import { useEffect, useState } from "react";
import { useLang } from "../lib/i18n";
import { Icon } from "../lib/ui";

const KEY = "notify-dismissed-at";
const SNOOZE_DAYS = 14;
const DELAY_MS = 6000;

const supported = () => typeof window !== "undefined" && "Notification" in window && window.isSecureContext;
function snoozed() {
  try { return Date.now() - Number(localStorage.getItem(KEY) || 0) < SNOOZE_DAYS * 86400000; } catch (e) { return false; }
}

export default function NotifyPrompt() {
  const { t } = useLang();
  const [state, setState] = useState("hidden"); // hidden | ask | done | blocked

  useEffect(() => {
    // Checked when the delay ends, so an answer given meanwhile (e.g. in another tab) is respected.
    const id = setTimeout(() => {
      if (supported() && Notification.permission === "default" && !snoozed()) setState("ask");
    }, DELAY_MS);
    return () => clearTimeout(id);
  }, []);

  async function allow() {
    let result = "default";
    try { result = await Notification.requestPermission(); } catch (e) { /* older browsers */ }
    if (result === "granted") { setState("done"); setTimeout(() => setState("hidden"), 3500); }
    else if (result === "denied") { setState("blocked"); setTimeout(() => setState("hidden"), 5000); }
    else notNow(); // closed the browser prompt without choosing
  }
  function notNow() {
    try { localStorage.setItem(KEY, String(Date.now())); } catch (e) { /* private mode */ }
    setState("hidden");
  }

  if (state === "hidden") return null;
  return (
    <aside className="notify light" role="region" aria-label={t("notify.aria")} aria-live="polite">
      <span className="notify-icon" aria-hidden="true"><Icon name="bell" /></span>
      {state === "ask" ? <>
        <p><b>{t("notify.title")}</b><span>{t("notify.text")}</span></p>
        <div className="notify-actions">
          <button type="button" className="btn" onClick={allow}>{t("notify.allow")}</button>
          <button type="button" className="btn-ghost" onClick={notNow}>{t("notify.later")}</button>
        </div>
      </> : (
        <p><b>{t(state === "done" ? "notify.doneTitle" : "notify.blockedTitle")}</b><span>{t(state === "done" ? "notify.done" : "notify.blocked")}</span></p>
      )}
      {state === "ask" && <button type="button" className="notify-close" aria-label={t("notify.close")} onClick={notNow}><Icon name="x" /></button>}
    </aside>
  );
}
