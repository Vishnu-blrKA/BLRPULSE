// Events BLRPULSE features at the top of the home page.
// Each one shows a countdown, then "Live now" while it's on (Bengaluru time), and disappears once it ends.
// To feature a new event, add an entry here.
import { useEffect, useState } from "react";

export const FEATURED = [
  {
    id: "solvecon-2026",
    name: "SolveCon × MVIT",
    type: "event",
    date: "2026-12-12",
    start: "09:00",
    end: "14:00",
    venue: "Sir M. Visvesvaraya Institute of Technology",
    area: "Hunasamaranahalli",
    organisers: "Reap Benefit × Sir M. Visvesvaraya Institute of Technology",
    link: "https://wa.me/918095500118?text=solveconblr", // the poster's "scan to book your spot" QR
    volunteer: "https://shorturl.at/VFm0q", // volunteer form (certificates provided)
    video: { src: "/assets/featured/solvecon-2026.mp4", poster: "/assets/featured/solvecon-2026.jpg", width: 540, height: 960 },
    text: {
      en: {
        headline: "Own your change",
        highlights: ["Meet people", "Share your talent", "Solve real problems", "Learn something new"],
        about: "Be part of India's largest gathering of problem solvers, coming together to discover, connect and make things happen! Join us for a day of ideas, conversations and solutions that matter.",
        quote: "Don't just identify the problem, be part of the solution.",
      },
      kn: {
        headline: "ನಿಮ್ಮ ಬದಲಾವಣೆಗೆ ನೀವೇ ಮುಂದಾಗಿ",
        highlights: ["ಹೊಸ ಜನರನ್ನು ಭೇಟಿಯಾಗಿ", "ನಿಮ್ಮ ಪ್ರತಿಭೆ ಹಂಚಿಕೊಳ್ಳಿ", "ನಿಜವಾದ ಸಮಸ್ಯೆಗಳನ್ನು ಬಗೆಹರಿಸಿ", "ಹೊಸದನ್ನು ಕಲಿಯಿರಿ"],
        about: "ಸಮಸ್ಯೆಗಳನ್ನು ಬಗೆಹರಿಸುವವರ ಭಾರತದ ಅತಿದೊಡ್ಡ ಸಮಾವೇಶದ ಭಾಗವಾಗಿ: ಹೊಸದನ್ನು ಕಂಡುಕೊಳ್ಳಿ, ಜನರೊಂದಿಗೆ ಬೆರೆಯಿರಿ ಮತ್ತು ಬದಲಾವಣೆ ತನ್ನಿ! ಮುಖ್ಯವಾದ ಆಲೋಚನೆಗಳು, ಸಂವಾದಗಳು ಮತ್ತು ಪರಿಹಾರಗಳ ಒಂದು ದಿನಕ್ಕೆ ನಮ್ಮೊಂದಿಗೆ ಸೇರಿ.",
        quote: "ಸಮಸ್ಯೆಯನ್ನು ಗುರುತಿಸುವುದಷ್ಟೇ ಅಲ್ಲ, ಪರಿಹಾರದ ಭಾಗವಾಗಿ.",
      },
    },
    // end: null means "onwards"
    schedule: [
      { start: "09:00", end: null, en: "Registration opens", kn: "ನೋಂದಣಿ ಆರಂಭ" },
      { start: "09:00", end: "14:00", en: "Mela: stalls, games & activities", kn: "ಮೇಳ: ಮಳಿಗೆಗಳು, ಆಟಗಳು ಮತ್ತು ಚಟುವಟಿಕೆಗಳು", allDay: true },
      { start: "10:15", end: "11:30", slot: 1, en: "Connection Corner, SolverJam, Adda", kn: "ಕನೆಕ್ಷನ್ ಕಾರ್ನರ್, ಸಾಲ್ವರ್‌ಜಾಮ್, ಅಡ್ಡ" },
      { start: "11:45", end: "13:00", slot: 2, en: "Connection Corner, SolverJam, Adda", kn: "ಕನೆಕ್ಷನ್ ಕಾರ್ನರ್, ಸಾಲ್ವರ್‌ಜಾಮ್, ಅಡ್ಡ" },
      { start: "13:15", end: "14:00", en: "Kala Collective performance", kn: "ಕಲಾ ಕಲೆಕ್ಟಿವ್ ಪ್ರದರ್ಶನ" },
    ],
  },
];

// The current date and time in Bengaluru, whatever the visitor's own time zone is.
function nowInBengaluru() {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
}
const utc = (ymd) => { const [y, m, d] = ymd.split("-").map(Number); return Date.UTC(y, m - 1, d); };
const dayDiff = (from, to) => Math.round((utc(to) - utc(from)) / 86400000);

// Where an event stands right now: { phase: "soon" | "today" | "live", days } or null once it's over.
export function statusOf(f, now = nowInBengaluru()) {
  const days = dayDiff(now.date, f.date);
  if (days > 0) return { phase: "soon", days };
  if (days < 0 || now.time >= f.end) return null;
  return { phase: now.time >= f.start ? "live" : "today", days: 0, time: now.time };
}

// Is this schedule item on right now? (Only asked while the event is live.)
export const isOnNow = (item, time) => time >= item.start && (item.end ? time < item.end : false);

// Featured events that are still to come or on now, soonest first, re-checked every 30 seconds.
export function useFeatured() {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((n) => n + 1), 30000);
    return () => clearInterval(id);
  }, []);
  void tick;
  const now = nowInBengaluru();
  return FEATURED.map((f) => ({ ...f, status: statusOf(f, now) }))
    .filter((f) => f.status)
    .sort((a, b) => a.date.localeCompare(b.date));
}

// "9:00 AM" / "ಬೆಳಿಗ್ಗೆ 9:00"
export function clock(hm, lang) {
  const [h, m] = hm.split(":").map(Number);
  const h12 = ((h + 11) % 12) + 1;
  if (lang === "kn") return `${h < 12 ? "ಬೆಳಿಗ್ಗೆ" : h < 16 ? "ಮಧ್ಯಾಹ್ನ" : "ಸಂಜೆ"} ${h12}:${String(m).padStart(2, "0")}`;
  return `${h12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

// Google Calendar link with the exact start and end time (Bengaluru time).
export function featuredCalendarURL(f) {
  const stamp = (hm) => `${f.date.replace(/-/g, "")}T${hm.replace(":", "")}00`;
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: f.name,
    dates: `${stamp(f.start)}/${stamp(f.end)}`,
    ctz: "Asia/Kolkata",
    details: `${f.text.en.about}\n\nBook your spot: ${f.link}\n\nFeatured by BLRPULSE`,
    location: `${f.venue}, ${f.area}, Bengaluru`,
  });
  return `https://calendar.google.com/calendar/render?${p}`;
}
