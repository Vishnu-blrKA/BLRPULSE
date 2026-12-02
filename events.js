// ─────────────────────────────────────────────────────────────
// EVENT DATA — edit this file to add / update events.
// Every event below was checked against its official page (14 Nov 2026; branch events 27 Nov 2026).
// Details change: re-check the applyLink before relying on a listing.
//
// Fields:
//   name, organiser, type ("Hackathon" | "Tech Fest" | "Meetup" | "Conference" | "Workshop" | "Expo")
//   branches [] → which engineering branches it suits:
//     "CS & IT" | "Electronics" | "Electrical" | "Mechanical" | "Civil" | "Biotech" | "Aerospace" | "Chemical" | "Medical"
//   company (optional) → shows a "Hosted by" badge
//   startDate, endDate (optional), applyDeadline (optional)  → "YYYY-MM-DD"
//   time (optional), venue, area (e.g. "Koramangala")
//   venueTBA (optional, true) → venue not announced yet; no map link is shown
//   free → true (free), false (paid), or leave it out if the official page doesn't say
//   price (optional), prize (optional), teamSize (optional)
//   applyLink (the official page), description, tags []
// ─────────────────────────────────────────────────────────────
window.EVENTS = [
  {
    "name": "Bengaluru Tech Summit 2026",
    "organiser": "Government of Karnataka",
    "type": "Conference",
    "branches": [
      "CS & IT",
      "Biotech",
      "Electronics"
    ],
    "startDate": "2026-11-17",
    "endDate": "2026-11-19",
    "venue": "Bangalore International Exhibition Centre (BIEC)",
    "area": "Tumkur Road",
    "applyLink": "https://www.bengalurutechsummit.com/",
    "description": "The state's flagship tech summit, themed “AI & Beyond”: conference tracks, an innovation stage and a large technology expo.",
    "tags": [
      "AI",
      "deeptech",
      "startups",
      "expo"
    ]
  },
  {
    "name": "droidcon India 2026",
    "organiser": "droidcon",
    "type": "Conference",
    "branches": [
      "CS & IT"
    ],
    "startDate": "2026-11-20",
    "venue": "Conrad Bengaluru",
    "area": "Ulsoor",
    "free": false,
    "price": "Paid · tickets on the official page",
    "applyLink": "https://india.droidcon.com/",
    "description": "A one-day Android development conference with talks, hands-on coding and networking.",
    "tags": [
      "android",
      "kotlin",
      "mobile"
    ]
  },
  {
    "name": "DevFest 2026 — GDG Cloud Bengaluru",
    "organiser": "GDG Cloud Bengaluru",
    "type": "Tech Fest",
    "branches": [
      "CS & IT"
    ],
    "startDate": "2026-11-21",
    "time": "8:30 AM – 6:00 PM",
    "venue": "Google Ananta, Rio Business Park",
    "area": "Mahadevapura",
    "free": false,
    "price": "Paid · tickets on KonfHub",
    "applyLink": "https://konfhub.com/devfest-blr-2026",
    "description": "A day for cloud practitioners and AI builders on Google Cloud, AI, agent platforms and scalable architectures.",
    "tags": [
      "cloud",
      "AI",
      "google-cloud",
      "community"
    ]
  },
  {
    "name": "Build with Agora — BLR",
    "organiser": "KNOTiC",
    "type": "Hackathon",
    "branches": [
      "CS & IT"
    ],
    "startDate": "2026-11-21",
    "time": "8:30 AM – 5:00 PM",
    "venue": "Venue to be announced",
    "area": "Bengaluru",
    "venueTBA": true,
    "free": true,
    "prize": "$3,000 in cash prizes and gadgets",
    "applyLink": "https://www.commudle.com/communities/knotic/events/build-with-agora-blr",
    "description": "A one-day build event: make something with Agora's real-time voice and video tools, then demo it for prizes.",
    "tags": [
      "voice-AI",
      "real-time",
      "build-day"
    ]
  },
  {
    "name": "WeAreDevelopers Conference India",
    "organiser": "WeAreDevelopers",
    "type": "Conference",
    "branches": [
      "CS & IT"
    ],
    "startDate": "2026-11-25",
    "endDate": "2026-11-26",
    "venue": "Hilton Bengaluru Embassy Manyata Business Park",
    "area": "Manyata Tech Park",
    "free": false,
    "price": "Paid · passes on the official page",
    "applyLink": "https://www.wearedevelopers.com/conference-india",
    "description": "The first India edition of the developer conference: two days on building, shipping and running software in the age of AI.",
    "tags": [
      "AI",
      "software-engineering",
      "developers"
    ]
  },
  {
    "name": "DevFest Bengaluru 2026 — GDG Bangalore",
    "organiser": "GDG Bangalore",
    "type": "Tech Fest",
    "branches": [
      "CS & IT"
    ],
    "startDate": "2026-12-05",
    "time": "9:00 AM – 6:00 PM",
    "venue": "Google Ananta, Rio Business Park",
    "area": "Mahadevapura",
    "applyLink": "https://gdg.community.dev/events/details/google-gdg-bangalore-presents-devfest-bengaluru-2026/",
    "description": "Tech talks, hands-on workshops and creator rooms on AI, Gemini and Android, for students, developers and founders.",
    "tags": [
      "AI",
      "gemini",
      "android",
      "community"
    ]
  },
  {
    "name": "Tech4Bharat 2026 — Grand Finale",
    "organiser": "Karnataka Arya Vysya Mahasabha, with JanAI and RV College of Engineering",
    "type": "Hackathon",
    "branches": [
      "CS & IT"
    ],
    "startDate": "2026-12-27",
    "venue": "Palace Grounds (Bangalore Palace)",
    "area": "Vasanth Nagar",
    "prize": "₹15,00,000 prize pool",
    "applyLink": "https://thegavshackathon.com/",
    "description": "A national student hackathon held at the Global Accelerators Vision Summit (25–27 December). Teams register on the official page.",
    "tags": [
      "students",
      "national",
      "build-for-bharat"
    ]
  },
  {
    "name": "AI Vibecoding Hackathon 2027",
    "organiser": "Endangered Developers Foundation",
    "type": "Hackathon",
    "branches": [
      "CS & IT"
    ],
    "startDate": "2027-02-21",
    "endDate": "2027-02-22",
    "venue": "Venue shared with accepted teams",
    "area": "Bengaluru",
    "venueTBA": true,
    "free": true,
    "prize": "Top prize ₹5,00,000 plus matching AI credits",
    "teamSize": "1–4",
    "applyLink": "https://endangered.dev/hackathon-AI-vibecoding-2027-Bangalore",
    "description": "An overnight in-person hackathon: build one working product with AI tools and demo it live. Applications with an idea get preference.",
    "tags": [
      "AI",
      "vibecoding",
      "overnight"
    ]
  },
  {
    "name": "MLDS 2027 — Machine Learning Developers Summit",
    "organiser": "AIM (Analytics India Magazine)",
    "type": "Conference",
    "branches": [
      "CS & IT"
    ],
    "startDate": "2027-02-25",
    "endDate": "2027-02-26",
    "venue": "NIMHANS Convention Centre",
    "area": "Hosur Road",
    "free": false,
    "price": "From ₹6,000 + GST",
    "applyLink": "https://mlds.analyticsindiamag.com/",
    "description": "The 9th edition of the two-day agentic AI conference for developers and AI builders.",
    "tags": [
      "AI",
      "machine-learning",
      "agents"
    ]
  },
  {
    "name": "Auto EV Bharat 2026",
    "organiser": "Auto EV Bharat",
    "type": "Expo",
    "branches": [
      "Mechanical",
      "Electrical"
    ],
    "startDate": "2026-12-09",
    "endDate": "2026-12-11",
    "venue": "KTPO Convention Centre",
    "area": "Whitefield",
    "free": true,
    "applyLink": "https://www.autoevbharat.com/",
    "description": "A three-day automotive and electric-vehicle technology expo. Visitor registration is free on the official site.",
    "tags": [
      "EV",
      "automotive",
      "mobility"
    ]
  },
  {
    "name": "APBioCon-India 2026 — Asia-Pacific Bioinformatics Conference",
    "organiser": "IBAB (Institute of Bioinformatics and Applied Biotechnology)",
    "type": "Conference",
    "branches": [
      "Biotech",
      "CS & IT"
    ],
    "startDate": "2026-12-21",
    "endDate": "2026-12-22",
    "applyDeadline": "2026-12-15",
    "venue": "IBAB",
    "area": "Electronic City",
    "free": false,
    "price": "Students ₹2,000 · faculty ₹4,000 · industry ₹8,000",
    "applyLink": "https://www.ibab.ac.in/news-and-events/apbiocon-india-2026/",
    "description": "A two-day bioinformatics and computational biology conference. Students can submit abstracts by 3 December for a chance to present.",
    "tags": [
      "bioinformatics",
      "genomics",
      "students"
    ]
  },
  {
    "name": "VLSID 2027 — VLSI Design & Embedded Systems Conference",
    "organiser": "VLSID 2027 conference",
    "type": "Conference",
    "branches": [
      "Electronics"
    ],
    "startDate": "2027-01-02",
    "endDate": "2027-01-06",
    "venue": "Sheraton Grand Bengaluru Whitefield",
    "area": "Whitefield",
    "applyLink": "https://vlsid.org/",
    "description": "The 40th VLSI Design conference: workshops and student tutorials on 2–3 January, then the main conference on 4–6 January.",
    "tags": [
      "VLSI",
      "embedded",
      "semiconductors"
    ]
  },
  {
    "name": "Chipcon India 2027",
    "organiser": "Chipcon India",
    "type": "Expo",
    "branches": [
      "Electronics"
    ],
    "startDate": "2027-01-11",
    "endDate": "2027-01-13",
    "venue": "KTPO (Karnataka Trade Promotion Organisation)",
    "area": "Whitefield",
    "applyLink": "https://chipconindiaexpo.com/",
    "description": "An exhibition and summit on chips, semiconductors and electronics manufacturing. Visitors register on the official site.",
    "tags": [
      "semiconductors",
      "chips",
      "manufacturing"
    ]
  },
  {
    "name": "IMTEX 2027 — Machine Tool & Manufacturing Technology Exhibition",
    "organiser": "IMTMA (Indian Machine Tool Manufacturers' Association)",
    "type": "Expo",
    "branches": [
      "Mechanical"
    ],
    "startDate": "2027-01-21",
    "endDate": "2027-01-27",
    "venue": "Bangalore International Exhibition Centre (BIEC)",
    "area": "Tumkur Road",
    "applyLink": "https://www.imtex.in/imtex2027.php",
    "description": "The largest machine tool and manufacturing technology expo in South and South-East Asia.",
    "tags": [
      "manufacturing",
      "machine-tools",
      "CNC"
    ]
  },
  {
    "name": "Aero India 2027",
    "organiser": "Ministry of Defence, Government of India",
    "type": "Expo",
    "branches": [
      "Aerospace",
      "Mechanical",
      "Electronics"
    ],
    "startDate": "2027-02-08",
    "endDate": "2027-02-12",
    "venue": "Air Force Station Yelahanka",
    "area": "Yelahanka",
    "applyLink": "https://aeroindia.gov.in/",
    "description": "The 16th edition of Asia's premier aerospace and defence exhibition. Visitors register on the official site.",
    "tags": [
      "aerospace",
      "defence",
      "air-show"
    ]
  },
  {
    "name": "NCC 2027 — National Conference on Communications",
    "organiser": "IISc, IIT Goa, IIT Palakkad and IIIT Bangalore",
    "type": "Conference",
    "branches": [
      "Electronics"
    ],
    "startDate": "2027-02-17",
    "endDate": "2027-02-20",
    "venue": "Indian Institute of Science (IISc)",
    "area": "Malleshwaram",
    "applyLink": "https://ece.iisc.ac.in/~ncc2027/index.html",
    "description": "The 33rd edition of India's premier annual conference on communications, organised by the IITs and IISc.",
    "tags": [
      "communications",
      "signal-processing",
      "research"
    ]
  },
  {
    "name": "Auto AI Expo 2027",
    "organiser": "Auto AI Expo",
    "type": "Expo",
    "branches": [
      "Mechanical",
      "CS & IT"
    ],
    "startDate": "2027-02-25",
    "endDate": "2027-02-26",
    "venue": "Radisson Blu Hotel",
    "area": "Bengaluru",
    "free": false,
    "price": "Paid · delegate passes on the official page",
    "applyLink": "https://autoaiexpo.com/",
    "description": "A two-day expo on AI in the automotive industry and mobility.",
    "tags": [
      "automotive",
      "AI",
      "mobility"
    ]
  },
  {
    "name": "Open Lakehouse & AI",
    "organiser": "Future of Data: Bangalore",
    "type": "Meetup",
    "branches": [
      "CS & IT"
    ],
    "startDate": "2026-11-28",
    "time": "9:30 AM – 1:30 PM",
    "venue": "Cloudera, Summit, 80 Feet Road",
    "area": "Koramangala",
    "applyLink": "https://www.meetup.com/futureofdata-bangalore/events/317087004/",
    "description": "A morning of talks on open lakehouse architecture and AI.",
    "tags": [
      "data",
      "lakehouse",
      "AI"
    ]
  },
  {
    "name": "Java November Meetup: JVM internals and smarter QA",
    "organiser": "Bangalore Java User Group",
    "type": "Meetup",
    "branches": [
      "CS & IT"
    ],
    "startDate": "2026-11-28",
    "time": "11:00 AM – 2:00 PM",
    "venue": "Venue on the Meetup page",
    "area": "Bengaluru",
    "venueTBA": true,
    "applyLink": "https://www.meetup.com/bangalorejug/events/317323811/",
    "description": "Talks on JVM internals and smarter testing from the Bangalore Java community.",
    "tags": [
      "java",
      "JVM",
      "testing"
    ]
  },
  {
    "name": "Computer Conversations Buildathon",
    "organiser": "DevRev",
    "type": "Hackathon",
    "branches": [
      "CS & IT"
    ],
    "startDate": "2026-12-01",
    "time": "12:30 PM – 4:30 PM",
    "venue": "Venue shared after registering",
    "area": "Bengaluru",
    "venueTBA": true,
    "free": true,
    "applyLink": "https://luma.com/devrev-uuot",
    "description": "An afternoon buildathon for founders, operators and builders: bring a task you keep doing from scratch and build a fix.",
    "tags": [
      "buildathon",
      "AI",
      "automation"
    ]
  },
  {
    "name": "wHACKiest 2026",
    "organiser": "CodeRIT, Ramaiah Institute of Technology",
    "type": "Hackathon",
    "branches": [
      "CS & IT"
    ],
    "startDate": "2026-12-01",
    "endDate": "2026-12-02",
    "venue": "Ramaiah Institute of Technology",
    "area": "Mathikere",
    "prize": "₹1,50,000 prize pool",
    "applyLink": "https://whackiest-2026.vercel.app/",
    "description": "A 24-hour national hackathon that kicks off at midnight on 1 December.",
    "tags": [
      "24-hour",
      "national",
      "students"
    ]
  },
  {
    "name": "Turing in Bengaluru: India at the AI Frontier",
    "organiser": "Turing Frontier Fellows",
    "type": "Meetup",
    "branches": [
      "CS & IT"
    ],
    "startDate": "2026-12-02",
    "time": "5:30 PM – 8:30 PM",
    "venue": "The Humming Tree",
    "area": "Indiranagar",
    "free": true,
    "applyLink": "https://luma.com/bkkfqqer",
    "description": "An evening of firesides on venture and AI leadership.",
    "tags": [
      "AI",
      "startups",
      "fireside"
    ]
  },
  {
    "name": "The Zero-Trust Enclave: Securing Clusters, Workloads and Citizen Data",
    "organiser": "Confidential Computing Bangalore Community",
    "type": "Meetup",
    "branches": [
      "CS & IT"
    ],
    "startDate": "2026-12-05",
    "time": "9:00 AM – 1:35 PM",
    "venue": "Red Hat India, East Tower, Bagmane Constellation Tech Park",
    "area": "Outer Ring Road",
    "applyLink": "https://www.meetup.com/confidential-computing-bangalore-community/events/317101247/",
    "description": "Talks on confidential computing and zero-trust security for clusters and workloads.",
    "tags": [
      "security",
      "cloud",
      "kubernetes"
    ]
  },
  {
    "name": "AI Security: Strategy and Implementation",
    "organiser": "AI Meetups by Deep Tech Stars",
    "type": "Meetup",
    "branches": [
      "CS & IT"
    ],
    "startDate": "2026-12-05",
    "time": "10:00 AM – 1:00 PM",
    "venue": "Nokia, E2, Manyata Tech Park",
    "area": "Manyata Tech Park",
    "applyLink": "https://www.meetup.com/deeptechstars/events/317408161/",
    "description": "A meetup on securing AI systems, from strategy to implementation.",
    "tags": [
      "AI",
      "security"
    ]
  },
  {
    "name": "Building AI Agents on Production-Ready Data",
    "organiser": "Data and AI Forum",
    "type": "Meetup",
    "branches": [
      "CS & IT"
    ],
    "startDate": "2026-12-05",
    "time": "11:00 AM – 2:00 PM",
    "venue": "43 Workspace, 9th Main Road, HRBR Layout",
    "area": "Kalyan Nagar",
    "applyLink": "https://www.meetup.com/data-ai-forum/events/317450486/",
    "description": "Talks on building AI agents on top of reliable, production-grade data.",
    "tags": [
      "AI",
      "agents",
      "data"
    ]
  },
  {
    "name": "Lakehouse Build Workshop",
    "organiser": "OLake",
    "type": "Workshop",
    "branches": [
      "CS & IT"
    ],
    "startDate": "2026-12-05",
    "time": "3:00 PM – 5:00 PM",
    "venue": "OLake (address shared after registering)",
    "area": "Bengaluru",
    "venueTBA": true,
    "free": true,
    "applyLink": "https://luma.com/olake-s4bn",
    "description": "One afternoon, one laptop: build a working lakehouse from a database to open tables to queries.",
    "tags": [
      "data",
      "hands-on",
      "lakehouse"
    ]
  },
  {
    "name": "Quarterly LSPE Meetup",
    "organiser": "Large Scale Production Engineering – India Forum",
    "type": "Meetup",
    "branches": [
      "CS & IT"
    ],
    "startDate": "2026-12-12",
    "time": "10:45 AM – 4:15 PM",
    "venue": "Yahoo, Torrey Pines, EGL Business Park",
    "area": "Domlur",
    "applyLink": "https://www.meetup.com/lspe-in/events/313629005/",
    "description": "The quarterly meetup on running software at scale: SRE, reliability and production engineering.",
    "tags": [
      "SRE",
      "reliability",
      "devops"
    ]
  },
  {
    "name": "BangPypers × DataArt Meetup",
    "organiser": "BangPypers – Bangalore Python Users Group",
    "type": "Meetup",
    "branches": [
      "CS & IT"
    ],
    "startDate": "2026-12-12",
    "time": "10:30 AM – 2:30 PM",
    "venue": "DataArt, Prestige Cube, Hosur Road",
    "area": "Koramangala",
    "applyLink": "https://www.meetup.com/bangpypers/events/312819341/",
    "description": "The monthly meetup of Bangalore's Python user group.",
    "tags": [
      "python",
      "community"
    ]
  },
  {
    "name": "27th Dot Net Bangalore Meetup",
    "organiser": "DotNet Bangalore",
    "type": "Meetup",
    "branches": [
      "CS & IT"
    ],
    "startDate": "2026-12-12",
    "time": "10:30 AM – 4:00 PM",
    "venue": "emagine Expertise, 2A West Tower, Embassy Tech Village",
    "area": "Outer Ring Road",
    "applyLink": "https://www.meetup.com/dotnetblr/events/317286669/",
    "description": "Talks on .NET, Azure and Microsoft technologies.",
    "tags": [
      ".NET",
      "azure"
    ]
  },
  {
    "name": "Beyond Vibe Checks: Evaluating LLM Apps, RAG and Agents",
    "organiser": "DevDay – Bangalore",
    "type": "Workshop",
    "branches": [
      "CS & IT"
    ],
    "startDate": "2026-12-12",
    "time": "9:30 AM – 4:00 PM",
    "venue": "Sahaj Software, Sulochana Building, 1st Cross Road",
    "area": "Koramangala",
    "applyLink": "https://www.meetup.com/devday_bangalore/events/317510480/",
    "description": "A hands-on workshop on testing and evaluating LLM apps, RAG pipelines and agents.",
    "tags": [
      "LLM",
      "evals",
      "hands-on"
    ]
  },
  {
    "name": "Azure SQL Bangalore User Group — December 2026",
    "organiser": "Azure SQL Bangalore User Group",
    "type": "Meetup",
    "branches": [
      "CS & IT"
    ],
    "startDate": "2026-12-19",
    "time": "9:00 AM – 4:00 PM",
    "venue": "Prestige Ferns Galaxy, Bellandur Gate Road",
    "area": "Bellandur",
    "applyLink": "https://www.meetup.com/azure-sql-bangalore-user-group-meetup/events/317510607/",
    "description": "The user group's December meetup on Azure SQL and data platforms.",
    "tags": [
      "SQL",
      "azure",
      "databases"
    ]
  },
  {
    "name": "Software Architects Meetup",
    "organiser": "Software Architects Bangalore",
    "type": "Meetup",
    "branches": [
      "CS & IT"
    ],
    "startDate": "2026-12-19",
    "time": "10:00 AM – 4:00 PM",
    "venue": "DevOn Software, 2A Embassy Tech Village",
    "area": "Outer Ring Road",
    "applyLink": "https://www.meetup.com/softwarearchitectsbangalore/events/317478246/",
    "description": "An in-person meetup for architects, AI and data engineers, and engineering leaders.",
    "tags": [
      "architecture",
      "AI",
      "platform"
    ]
  },
  {
    "name": "Platform Engineering & AI Infrastructure",
    "organiser": "Platform Engineering & Resilience Engineering Meetup",
    "type": "Meetup",
    "branches": [
      "CS & IT"
    ],
    "startDate": "2026-12-19",
    "time": "10:00 AM – 1:00 PM",
    "venue": "Venue on the Meetup page",
    "area": "Bengaluru",
    "venueTBA": true,
    "applyLink": "https://www.meetup.com/platform-resilience-engineering-meetup-group/events/317302507/",
    "description": "The group's last meetup of 2026, on platform engineering and AI infrastructure.",
    "tags": [
      "platform",
      "devops",
      "AI"
    ]
  },
  {
    "name": "KSUG.AI India #13 Meetup",
    "organiser": "KSUG.AI India",
    "type": "Meetup",
    "branches": [
      "CS & IT"
    ],
    "startDate": "2026-12-19",
    "time": "9:00 AM – 2:00 PM",
    "venue": "HPE (address on the Meetup page), also online",
    "area": "Bengaluru",
    "venueTBA": true,
    "applyLink": "https://www.meetup.com/ksug-in/events/316324557/",
    "description": "A hybrid community meetup hosted at HPE.",
    "tags": [
      "AI",
      "kubernetes",
      "community"
    ]
  },
  {
    "name": "Inceptrix 3.0",
    "organiser": "Faculty of Engineering & Technology, JAIN (Deemed-to-be University)",
    "type": "Hackathon",
    "branches": [
      "CS & IT"
    ],
    "startDate": "2027-02-19",
    "endDate": "2027-02-20",
    "applyDeadline": "2026-12-24",
    "venue": "JAIN (Deemed-to-be University)",
    "area": "Bengaluru",
    "free": false,
    "price": "Final round registration on Unstop",
    "prize": "₹2,50,000 prize pool",
    "teamSize": "4–5",
    "applyLink": "https://unstop.com/hackathons/incpetrix-30-faculty-of-engineering-and-technology-jain-deemed-to-be-university-1794479",
    "description": "A multi-round hackathon: submissions close 24 December, then an on-ground final on 19–20 February.",
    "tags": [
      "students",
      "multi-round"
    ]
  },
  {
    "name": "CSICON 2026 — 78th Annual Conference of the Cardiological Society of India",
    "organiser": "Cardiological Society of India (CSI)",
    "type": "Conference",
    "branches": [
      "Medical"
    ],
    "startDate": "2026-12-03",
    "endDate": "2026-12-06",
    "venue": "Gate No. 4, Palace Grounds",
    "area": "Palace Grounds",
    "applyLink": "https://events.docthub.com/csicon-2026-E2131",
    "description": "India's national cardiology conference, held in Bengaluru this year.",
    "tags": [
      "cardiology",
      "CME",
      "doctors"
    ]
  },
  {
    "name": "Bengaluru Health Summit 2027 — AI Revolution in Healthcare",
    "organiser": "Bengaluru Health Summit",
    "type": "Conference",
    "branches": [
      "Medical",
      "CS & IT"
    ],
    "startDate": "2027-01-08",
    "endDate": "2027-01-09",
    "venue": "Bangalore International Exhibition Centre (BIEC)",
    "area": "Tumkur Road",
    "free": false,
    "price": "Delegate passes from ₹4,999 (doctors, students, researchers)",
    "applyLink": "https://bengaluruhealthsummit.in/",
    "description": "A two-day summit on AI and innovation in healthcare, for clinicians, students, researchers and founders.",
    "tags": [
      "healthtech",
      "AI",
      "healthcare"
    ]
  },
  {
    "name": "SHARC 2027",
    "organiser": "Karnataka Arthroscopy Society",
    "type": "Conference",
    "branches": [
      "Medical"
    ],
    "startDate": "2027-01-09",
    "endDate": "2027-01-10",
    "venue": "The Fern Residency",
    "area": "Yeshwanthpur",
    "applyLink": "https://events.docthub.com/sharc-2027-E2064",
    "description": "A two-day arthroscopy and sports-surgery meeting for orthopaedic surgeons.",
    "tags": [
      "orthopaedics",
      "arthroscopy",
      "surgery"
    ]
  },
  {
    "name": "ISAR 2027 — Indian Society for Assisted Reproduction",
    "organiser": "Indian Society for Assisted Reproduction (ISAR)",
    "type": "Conference",
    "branches": [
      "Medical"
    ],
    "startDate": "2027-02-05",
    "endDate": "2027-02-07",
    "venue": "Sheraton Grand Bengaluru Whitefield Hotel & Convention Center",
    "area": "Whitefield",
    "applyLink": "https://events.docthub.com/isar-2027-E2149",
    "description": "The national conference on assisted reproduction and fertility medicine.",
    "tags": [
      "IVF",
      "fertility",
      "gynaecology"
    ]
  },
  {
    "name": "WorldCon'27 — International Conference on Coloproctology",
    "organiser": "International Society of Colo-Proctology (ISCP)",
    "type": "Conference",
    "branches": [
      "Medical"
    ],
    "startDate": "2027-03-18",
    "endDate": "2027-03-21",
    "venue": "NIMHANS Convention Centre",
    "area": "Hosur Road",
    "free": false,
    "price": "Early-bird rates until 30 Nov 2026",
    "applyLink": "https://worldconbengaluru.com/",
    "description": "A four-day international colorectal surgery and coloproctology conference.",
    "tags": [
      "surgery",
      "colorectal",
      "CME"
    ]
  },
  {
    "name": "HAI Conclave 2027 — AI in Healthcare",
    "organiser": "HAI Conclave",
    "type": "Conference",
    "branches": [
      "Medical",
      "CS & IT"
    ],
    "startDate": "2027-07-10",
    "endDate": "2027-07-11",
    "venue": "JW Marriott Hotel Bengaluru",
    "area": "Vittal Mallya Road",
    "applyLink": "https://haiconclave.com/",
    "description": "A two-day conference on artificial intelligence in healthcare.",
    "tags": [
      "AI",
      "healthtech",
      "conference"
    ]
  }
];
