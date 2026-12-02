// ─────────────────────────────────────────────────────────────
// WELLNESS DATA — marathons, runs, rides and fitness events.
// Every event below was checked against the organiser's site or its official
// registration page on 27 Nov 2026. Re-check the applyLink before relying on it.
//
// Fields (same as events.js, plus `distances`):
//   name, organiser, type ("Marathon" | "Run" | "Cycling" | "Yoga" | "Wellness Fest")
//   startDate, endDate (optional), applyDeadline (optional) → "YYYY-MM-DD"
//   time (optional), venue, area, venueTBA (optional, true)
//   distances (optional) → e.g. "5K · 10K · 21K"
//   free → true / false / leave out if not stated; price (optional)
//   applyLink (the official page), description, tags []
// ─────────────────────────────────────────────────────────────
window.WELLNESS = [
  {
    "name": "Bharat Midnight Marathon Bengaluru 2026",
    "organiser": "Rotary Bangalore IT Corridor",
    "type": "Marathon",
    "startDate": "2026-12-05",
    "endDate": "2026-12-06",
    "applyDeadline": "2026-12-01",
    "time": "4:00 PM to 6:00 AM, overnight",
    "venue": "KTPO",
    "area": "Whitefield",
    "distances": "5K · 10K · Half · 31.6K · Full marathon",
    "free": false,
    "price": "5K fun run ₹1,200 (timed races closed on 8 Nov)",
    "applyLink": "https://registration.eventforce.ai/event/26/bharat-midnight-marathon-at-bengaluru",
    "description": "An overnight running festival. Only the non-timed 5K fun run is still open, until 1 December.",
    "tags": [
      "night-run",
      "charity",
      "marathon"
    ]
  },
  {
    "name": "Bengaluru Marathon 2026",
    "organiser": "Times Health+",
    "type": "Marathon",
    "startDate": "2026-12-20",
    "venue": "Kanteerava Stadium, near Cubbon Park",
    "area": "Cubbon Park",
    "distances": "3K · 5K · 10K · 21K",
    "free": false,
    "price": "10K from ₹2,118",
    "applyLink": "https://timeshealthplus.com/times-events/marathon/bengaluru/2026",
    "description": "A city run with a half marathon, 10K, 5K and a 3K, starting from Kanteerava Stadium.",
    "tags": [
      "half-marathon",
      "10K",
      "city-run"
    ]
  },
  {
    "name": "Bengaluru Corporate Wellness Run",
    "organiser": "Bengaluru Corporate Wellness Run",
    "type": "Run",
    "startDate": "2027-01-10",
    "venue": "Kanteerava Stadium",
    "area": "Cubbon Park",
    "distances": "3K fun run · 5K · 10K timed",
    "free": false,
    "price": "3K ₹900 · 5K ₹990",
    "applyLink": "https://www.indiarunning.com/events/bengaluru_corporate_wellness_run_2026_27940",
    "description": "A Sunday-morning run for teams and individuals, with a 3K fun run, a 5K and a timed 10K.",
    "tags": [
      "corporate",
      "5K",
      "10K"
    ]
  },
  {
    "name": "The Wellness Carnival — Bangalore",
    "organiser": "FindYourFit",
    "type": "Wellness Fest",
    "startDate": "2027-01-17",
    "venue": "Depot 18, Jayamahal",
    "area": "Jayamahal",
    "applyLink": "https://www.findyourfit.club/wellness-carnival",
    "description": "A one-day wellness festival. Tickets are on the official page.",
    "tags": [
      "fitness",
      "festival",
      "workshops"
    ]
  },
  {
    "name": "SBI Green Marathon — Bengaluru",
    "organiser": "You Too Can Run",
    "type": "Marathon",
    "startDate": "2027-01-31",
    "venue": "Venue on the official page",
    "area": "Bengaluru",
    "venueTBA": true,
    "applyLink": "https://youtoocanrun.com/sbigreenmarathon/sbi-green-marathon.php",
    "description": "The Bengaluru leg of the SBI Green Marathon series. Registration is on the official page.",
    "tags": [
      "green",
      "marathon",
      "series"
    ]
  },
  {
    "name": "HCL Cyclothon — Bengaluru 2027",
    "organiser": "HCL",
    "type": "Cycling",
    "startDate": "2027-02-07",
    "applyDeadline": "2027-01-24",
    "venue": "Venue to be announced",
    "area": "Bengaluru",
    "venueTBA": true,
    "distances": "50 km road race · 32 km MTB race · 16 km green ride",
    "free": false,
    "price": "₹1,699 for the races · ₹699 for the green ride",
    "applyLink": "https://hclcyclothon.com/bengaluru-race-info/",
    "description": "A cycling race day with amateur road and MTB races and a shorter green ride. Registration opens on 5 December 2026.",
    "tags": [
      "cycling",
      "road-race",
      "MTB"
    ]
  },
  {
    "name": "TCS World 10K Bengaluru 2027",
    "organiser": "Procam International",
    "type": "Run",
    "startDate": "2027-04-25",
    "venue": "Venue to be announced",
    "area": "Bengaluru",
    "venueTBA": true,
    "distances": "10K",
    "applyLink": "https://tcsworld10k.procam.in/",
    "description": "The annual TCS World 10K road race in Bengaluru. Registration details for 2027 have not been released yet.",
    "tags": [
      "10K",
      "road-race",
      "city-run"
    ]
  },
  {
    "name": "The Sunday Stretch: Yoga for Founders & GTM Folks",
    "organiser": "Luma community event",
    "type": "Yoga",
    "startDate": "2026-11-29",
    "time": "7:30 AM – 8:30 AM",
    "venue": "Jeevanam Yoga and Well-being Space",
    "area": "Bengaluru",
    "free": true,
    "applyLink": "https://luma.com/nutijq5u",
    "description": "A relaxed Sunday-morning yoga session followed by conversations with founders and growth folks.",
    "tags": [
      "yoga",
      "community"
    ]
  },
  {
    "name": "MAHETHON 2027 — Open to all",
    "organiser": "MAHE Bengaluru",
    "type": "Marathon",
    "startDate": "2027-01-24",
    "venue": "MAHE Bengaluru Campus",
    "area": "Yelahanka",
    "distances": "3K · 5K · 10K · 10K Forces Run · 21.1K",
    "free": false,
    "price": "21.1K ₹1,199",
    "applyLink": "https://www.mahethon.in/",
    "description": "MAHE's running festival, with a public registration category open to everyone.",
    "tags": [
      "half-marathon",
      "10K",
      "campus"
    ]
  },
  {
    "name": "Namma Power Run 2027",
    "organiser": "Namma Power Run",
    "type": "Run",
    "startDate": "2027-03-14",
    "venue": "NICE Road (Hoskerehalli Toll Junction)",
    "area": "NICE Road",
    "applyLink": "https://nammapowerrun.com/",
    "description": "A city run held in memory of Dr. Puneeth Rajkumar. Registration is open on the official site.",
    "tags": [
      "city-run",
      "community"
    ]
  }
];
