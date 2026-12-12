// Arrow keys move through the page a section at a time.
// Down goes to the start of the next section; Up to the start of the current or previous one.
// A long section (like the events list) is stepped through about a screen at a time,
// so nothing gets skipped. Typing, video controls and keyboard shortcuts are left alone.
import { useEffect } from "react";

const HEADER = 84; // matches html { scroll-padding-top } so headings land below the sticky header
const STEP = 0.8; // at most 80% of the screen per press

function sectionTops() {
  return [...document.querySelectorAll("#root section, #root main, #root footer")]
    .filter((el) => el.offsetHeight > 0 && !el.parentElement.closest("section, main"))
    .map((el) => Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY - HEADER)))
    .sort((a, b) => a - b);
}

function ignore(e) {
  if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return true;
  const el = e.target;
  if (!(el instanceof Element)) return false;
  if (el.isContentEditable) return true;
  return !!el.closest("input, textarea, select, video, audio, [role=listbox], [role=menu], [role=slider], [role=combobox], dialog");
}

export function useArrowNav() {
  useEffect(() => {
    // While a smooth scroll is still running, keep counting from where it's heading.
    let heading = null, at = 0;

    const onKey = (e) => {
      if ((e.key !== "ArrowDown" && e.key !== "ArrowUp") || ignore(e)) return;
      e.preventDefault();
      const from = heading !== null && Date.now() - at < 700 ? heading : window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const step = window.innerHeight * STEP;
      const tops = sectionTops();
      let to;
      if (e.key === "ArrowDown") {
        const next = tops.find((t) => t > from + 2);
        to = Math.min(next ?? max, from + step, max);
      } else {
        const prev = [...tops].reverse().find((t) => t < from - 2);
        to = Math.max(prev ?? 0, from - step, 0);
      }
      heading = Math.round(to);
      at = Date.now();
      window.scrollTo({ top: heading }); // smooth unless the visitor prefers reduced motion (set in CSS)
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}
