// All jokes and copy for Corporate Wrapped 2026 (English).
//
// This is the file to edit when adding jokes. See README.md → "Adding a joke".
//
// Stat fields:
//   id        unique and stable. Changing it changes every shared link that shows it.
//   topic     a wrap shows at most MAX_PER_TOPIC stats from one topic
//   tags      what the /custom/ survey answers act on. Primary tag first: the first
//             tag with a band decides which third of the range is used.
//             meetings, video, office, commute, manager, ai, spreadsheets, slides,
//             tool, travel, printing, coffee, email, general (= unaffected)
//   weight    optional, default 1. Higher shows up more often.
//   screen    optional: 'deck' (default) or 'spreadsheet' (needs `formula`)
//   lead      text above the big number
//   label     text below it: a string, or [singular, plural]
//   short     the stat's line on the summary card, after the number
//   min, max  per person per year
//   format    optional: 'int' (default) or 'percent' (one decimal)
//   x         optional second number for {x}: { min, max } or { fractionOf: [lo, hi] }.
//             Always clamped to 1..n.
//   scroll    optional: n is pages; adds {km} and {comparison}
//   citation  optional footnote { label, href }
//   quips     one is picked per wrap. A string template or a function (n, ctx) => string.
//
// Template placeholders: {n} {x} {hours} {days} {rest} {tool} {km} {comparison}
// Plurals: {x:time|times} → "1 time" / "5 times".
// Function quips get ctx = { n, x, tool, fmt, fmt1, plural, count, int, pick }.
//
// "research:" comments record where each range comes from. They aren't shown on
// the page, so random numbers are never presented as a real survey's findings.

// Content versions keep shared links stable: a link replays the pool it was made with.
// Items added later carry `since: <version>`; links without `&v=` are version 1.
export const CONTENT_VERSION = 3;

export const STATS_PER_WRAP = 7;
export const MAX_PER_TOPIC = 2;

export const stats = [
  // ── Calls (the user's original jokes, weighted up) ──────────────────────────
  {
    id: 'meeting-minutes',
    topic: 'calls',
    tags: ['meetings', 'video'],
    weight: 2,
    lead: 'You spent',
    label: 'minutes in meetings',
    short: 'minutes in meetings',
    badge: 'of meeting attendees on Earth',
    min: 8000,
    max: 61000,
    // research: 3–22 h/week (Doodle 2019; Rogelberg: 13.7 h non-managers, 22.2 h managers),
    // 62 meetings/month, half considered wasted (Atlassian). 3–22 h × 46 weeks × 60.
    quips: [
      "That's {hours} hours. The agenda covered about twelve.",
      "That's {days} full days, and the action item was 'schedule a follow-up'.",
      'People rate about half of all meetings as wasted. Not yours, of course.',
      "You could have learned a language. You learned everyone's 'hard stop' instead.",
    ],
  },
  {
    id: 'mute-minutes',
    topic: 'calls',
    tags: ['meetings', 'video'],
    subject: 'mute',
    weight: 2,
    lead: 'You talked for',
    label: 'minutes while accidentally on mute',
    short: 'minutes talking on mute',
    badge: 'of people talking on mute',
    min: 5,
    max: 200,
    // research: 29% have talked without realising they were muted (Preply SG 2025);
    // 71% said "You're on mute" in the past year (Zoom 2021).
    // 180–700 calls × 5–20% with a mishap × 0.5–1.5 min. Estimate.
    quips: [
      'Your best points of the year, heard only by a houseplant.',
      "Flawless arguments. The minutes say 'no objections'.",
      "Somebody said 'you're on mute'. It was the highlight of their day.",
    ],
  },
  {
    id: 'hear-me',
    topic: 'calls',
    tags: ['meetings', 'video'],
    weight: 2,
    lead: 'You asked “Can you hear me?”',
    label: ['time', 'times'],
    short: 'times you asked “Can you hear me?”',
    badge: 'of “Can you hear me?” askers worldwide',
    min: 75,
    max: 900,
    x: { fractionOf: [0.05, 0.3] },
    // research: ~10 video meetings/week (450k-worker study via Inc.); 73% had an A/V problem
    // in the past week (Lightyear 2025); 6.5 min lost per meeting (Owl Labs).
    // 184–690 calls × 0.4–1.3 asks per call. Estimate.
    quips: [
      "They could. They were hoping you'd go first.",
      '{x:time|times} the answer was silence, which is also an answer.',
      "The answer was always yes. The follow-up was always 'you're breaking up'.",
    ],
  },
  {
    id: 'see-screen',
    topic: 'calls',
    tags: ['meetings', 'video'],
    weight: 2,
    lead: 'You asked “Can you see my screen?”',
    label: ['time', 'times'],
    short: 'times you asked “Can you see my screen?”',
    badge: 'of “Can you see my screen?” askers',
    min: 15,
    max: 200,
    x: { fractionOf: [0.1, 0.4] },
    // research: 46.5% of meetings use screen sharing (Zoom 2022 data via IT Brief).
    // 184–690 calls × 46.5% × presenting in 15–40% × 1–1.5 asks. Estimate.
    quips: [
      'They could. Including the other tab.',
      '{x:time|times} it was the wrong monitor. Nice calendar, though.',
      'Everyone saw your desktop. Everyone has opinions about your desktop.',
    ],
  },

  // ── Punctuality ─────────────────────────────────────────────────────────────
  {
    id: 'on-time',
    topic: 'punctuality',
    tags: ['general'],
    lead: 'You were on time for',
    label: 'of your meetings',
    short: 'of meetings on time',
    min: 85,
    max: 98,
    format: 'percent',
    // research: 64% of meetings have at least one latecomer, 31% start late, average
    // latecomer is 3m42s late (Read.ai via Gigazine); people self-report being late 5% of
    // the time (Rogelberg 2013). With ~7 attendees → each person late 7–14%.
    quips: [
      { text: "The other {rest}% you were 'just grabbing a coffee'.", tags: ['coffee'] },
      'The other {rest}%, the previous meeting ran over. It always does.',
      "On time, followed by seven minutes of 'let's give people a moment'.",
    ],
  },

  // ── Email ───────────────────────────────────────────────────────────────────
  {
    id: 'per-my-last-email',
    topic: 'email',
    tags: ['email'],
    lead: 'You typed “per my last email”',
    label: ['time', 'times'],
    short: 'times you typed “per my last email”',
    badge: 'of passive-aggressive emailers',
    min: 5,
    max: 120,
    // research: "per my last email" is the #1 passive-aggressive phrase; 44% admit sending
    // passive-aggressive messages (Preply 2023). 4,500–13,500 emails sent × 0.1–1%. Estimate.
    quips: [
      "Translation: 'I already told you.' Everyone knew.",
      "It's the most passive-aggressive phrase at work. You knew that. You chose it anyway.",
      'Each time, you attached the last email. In bold.',
    ],
  },
  {
    id: 'reply-all',
    topic: 'email',
    tags: ['email'],
    subject: 'reply-all',
    lead: 'You hit reply-all',
    label: ['time', 'times'],
    short: 'reply-alls',
    badge: 'of reply-all enthusiasts',
    min: 200,
    max: 1700,
    x: { min: 1, max: 5 },
    // research: 53% of company emails go to 2+ recipients (Microsoft Research 2017); 34% of
    // internal email is unnecessary (Gartner); 43% admit an accidental reply-all (GetResponse).
    // 3,400–9,000 sent × ~half replies × 53% × 25–60%. Estimate.
    quips: [
      '{x} of them by accident. Four hundred people now know your lunch order.',
      "'Please remove me from this list,' you told the list.",
      "Four hundred people now know you're 'fine with either date'.",
    ],
  },

  // ── Slides ──────────────────────────────────────────────────────────────────
  {
    id: 'slides-built',
    topic: 'slides',
    tags: ['slides'],
    subject: 'deck',
    lead: 'You built',
    label: 'slides',
    short: 'slides built',
    badge: 'of slide builders',
    min: 100,
    max: 2000,
    x: { fractionOf: [0.2, 0.6] },
    // research: 15 slides/week, ~20 slides per deck; employees receive ~7 decks/week, mostly
    // by email (Gruwez & Vanseer 2014). 2–40 slides/week × 46. Presented share is an estimate.
    quips: [
      '{x} of them were ever presented.',
      'The file is called final_v7_really_final.',
      'The best one was a backup slide nobody asked about.',
    ],
  },
  {
    id: 'next-slide',
    topic: 'slides',
    tags: ['slides', 'meetings'],
    subject: 'deck',
    lead: 'You said “Next slide, please”',
    label: ['time', 'times'],
    short: 'times you said “Next slide, please”',
    min: 20,
    max: 500,
    x: { fractionOf: [0.05, 0.2] },
    // research: 59% attend meetings a few times a week (Barco 2016); ~20 slides per deck.
    // 5–40 decks someone else drives × 4–12 asks. Estimate.
    quips: [
      'The person clicking was always one slide behind.',
      '{x:time|times} it jumped two ahead. You went back together, as a team.',
      "Someone always said 'sorry, can you go back one?'",
    ],
  },

  // ── Spreadsheets (drawn as a spreadsheet) ───────────────────────────────────
  {
    id: 'vlookup-na',
    topic: 'spreadsheets',
    tags: ['spreadsheets'],
    subject: 'spreadsheet',
    screen: 'spreadsheet',
    formula: '=VLOOKUP(year, life, 2, FALSE)',
    lead: 'Your lookups returned',
    label: '#N/A errors',
    short: '#N/A errors',
    badge: 'of #N/A collectors',
    min: 50,
    max: 2500,
    x: { fractionOf: [0.1, 0.4] },
    // research: 7.7 h/week in spreadsheets (Empower 2025); power users 26–28 h (IDC/Alteryx);
    // 3.9% cell error rate, errors in 94% of audited spreadsheets (Panko).
    // 1–28 h/week × 46 × 1–2 errors per hour. Estimate.
    quips: [
      'The value was there. It had a trailing space.',
      'You fixed {x} by typing the number in by hand. We saw nothing.',
      'Errors turn up in almost every audited spreadsheet. Yours were early adopters.',
    ],
  },
  {
    id: 'merged-cells',
    topic: 'spreadsheets',
    tags: ['spreadsheets'],
    subject: 'spreadsheet',
    screen: 'spreadsheet',
    formula: '=MERGE(A1:F1, "regret")',
    lead: 'You merged cells',
    label: ['time', 'times'],
    short: 'merged cells',
    min: 20,
    max: 500,
    x: { fractionOf: [0.1, 0.5] },
    // research: 7.7 h/week in spreadsheets (Empower 2025). 0.5–10 merges/week × 46. Estimate.
    quips: [
      'Sorting has never forgiven you.',
      'It looked lovely until someone filtered.',
      '{x:time|times} you unmerged them again before anyone noticed.',
    ],
  },

  // ── Internal tools ──────────────────────────────────────────────────────────
  {
    id: 'tool-wait',
    topic: 'tools',
    tags: ['tool'],
    lead: 'You waited',
    label: 'minutes for {tool} to load',
    short: 'minutes waiting for {tool}',
    min: 2000,
    max: 10800,
    // research: UK workers lose ~40 min/day to slow tech (Sharp 2017); ~48 min/day (Oxford
    // Economics); ~50 h/year (Nexthink 2020). 9–48 min/day × 225 days.
    quips: [
      "That's {hours} hours watching a spinner. Basically meditation.",
      '{tool} thanks you for your patience. It has none.',
      'It loaded in under a minute once. Nobody believes you.',
    ],
  },
  {
    id: 'password-resets',
    topic: 'tools',
    tags: ['tool'],
    lead: 'You reset your {tool} password',
    label: ['time', 'times'],
    short: '{tool} password resets',
    min: 1,
    max: 12,
    // research: ~2 resets + ~4 lockouts per user per year (Specops); 5/year assumed in
    // helpdesk cost models (Avatier).
    quips: [
      "The new one is the old one plus an exclamation mark. We won't tell.",
      "It can't match your last 24 passwords. You remember three.",
      'Each reset came with a 30-minute lockout and a deep breath.',
    ],
  },

  // ── Desk mishaps ────────────────────────────────────────────────────────────
  {
    id: 'coffee-spilled',
    topic: 'mishaps',
    tags: ['coffee'],
    subject: 'coffee',
    lead: 'You spilled',
    label: 'ml of coffee and tea at your desk',
    short: 'ml of coffee spilled',
    badge: 'of desk-based coffee spillers',
    min: 25,
    max: 800,
    // research: 33% have spilled a drink on a laptop (Secure Data Recovery); most drink 2–3
    // cups a day. Light: a few drips. Heavy: drips plus two knocked-over mugs. Estimate.
    quips: [
      'The keyboard took most of it. F4 still sticks.',
      "A third of people have spilled a drink on a laptop. You're overachieving.",
      'Your notebook absorbed the rest and is now a coaster.',
    ],
  },
  {
    id: 'forgot-charger',
    topic: 'mishaps',
    tags: ['commute'],
    subject: 'charger',
    lead: 'You forgot your charger',
    label: ['time', 'times'],
    short: 'forgotten chargers',
    min: 1,
    max: 12,
    // research: fewer than 1 in 10 work laptops last 9+ hours (Omnicharge).
    // 92–138 laptop commutes × 1–10% forget rate. Estimate.
    quips: [
      'You presented on 4% battery and adrenaline.',
      'You borrowed one. It lives with you now.',
      'You know every socket in the building by heart.',
    ],
  },
  {
    id: 'adapter-ask',
    topic: 'mishaps',
    tags: ['office', 'meetings'],
    subject: 'adapter',
    lead: 'You asked around for a USB-C to HDMI adapter',
    label: ['time', 'times'],
    short: 'adapter hunts',
    badge: 'of USB-C adapter seekers',
    min: 2,
    max: 25,
    x: { fractionOf: [0.2, 0.6] },
    // research: meetings start ~6 min late, 16% blamed on adaptors (Barco 2016); ~6 min setup
    // per hybrid meeting (Owl Labs 2025). 46–138 room connections × 5–20%. Estimate.
    quips: [
      "It was DisplayPort. It's always the other one.",
      '{x:time|times} it was in the meeting-room drawer. Nobody checks the drawer.',
      'You now own four. None of them is here.',
    ],
  },

  // ── Scrolling ───────────────────────────────────────────────────────────────
  {
    id: 'scroll-pages',
    topic: 'scrolling',
    tags: ['general'],
    scroll: true,
    lead: 'You scrolled through',
    label: 'pages of emails, decks and spreadsheets',
    short: 'pages scrolled',
    min: 5000,
    max: 150000,
    // research: the "300 feet a day" scroll claim traces to one Facebook exec, not a study
    // (Arab News); Brits scroll ~8.3 km/year on phones (Tesco Mobile 2016).
    // Light 22 pages/day to heavy ~600/day × 225. Pages × 0.297 m (A4 height). Estimate.
    quips: [
      "On A4 that's {km} km, or {comparison}. The thing you wanted was on page 2.",
      "On A4 that's {km} km, or {comparison}. Mostly email signatures.",
      "On A4 that's {km} km, or {comparison}. Please consider the environment before printing this.",
    ],
  },

  // ── AI ──────────────────────────────────────────────────────────────────────
  {
    id: 'ai-professional',
    topic: 'ai',
    tags: ['ai'],
    lead: 'You asked an AI to “make this sound more professional”',
    label: ['time', 'times'],
    short: 'times you asked AI to sound more professional',
    min: 100,
    max: 1500,
    x: { fractionOf: [0.05, 0.2] },
    // research: writing is ~40% of work-related chatbot messages, two-thirds editing the
    // user's own text (OpenAI/NBER); 33% use AI for work writing several times a day
    // (Preply 2026). 0.5–7 a day × 225. Estimate.
    quips: [
      "It turned 'no' into four paragraphs. Their AI summarised it back to 'no'.",
      "'I hope this finds you well.' It never once found anyone well.",
      'You changed {x} back because they no longer sounded like you.',
    ],
  },
  {
    id: 'ai-emails',
    topic: 'ai',
    tags: ['ai'],
    lead: 'AI wrote',
    label: 'of your emails',
    short: 'of your emails written by AI',
    min: 5,
    max: 70,
    format: 'percent',
    // research: ~25% use AI daily for emails (ZeroBounce 2025); 70% of young aspiring
    // leaders have used AI to draft an email (Google/Harris). Estimate.
    quips: [
      'So did theirs. Your inbox is two chatbots being polite to each other.',
      "The other {rest}% were 'Thanks!' You typed those yourself.",
      'Nobody has read an email to the end since March.',
    ],
  },
  {
    id: 'ai-polite',
    topic: 'ai',
    tags: ['ai'],
    subject: 'chatbot',
    lead: 'You said “please” and “thank you” to a chatbot',
    label: ['time', 'times'],
    short: 'pleases and thank-yous to a chatbot',
    badge: 'of people who are polite to chatbots',
    min: 70,
    max: 3000,
    // research: 86% of office workers are polite to AI at least sometimes, 27% every time
    // (TripleTen/Talker 2026); 26% never (YouGov). 3–15 prompts/day × 225 × 10–90%. Estimate.
    quips: [
      "When the robots take over, you're on the nice list.",
      { text: 'More than you said to the printer. That may explain the printer.', tags: ['printing'] },
      "Almost one in five polite people say it's in case of an uprising. Smart.",
    ],
  },
  {
    id: 'ai-prompting',
    topic: 'ai',
    tags: ['ai'],
    lead: 'You spent',
    label: 'minutes prompting an AI to do 5-minute tasks',
    short: 'minutes prompting for 5-minute tasks',
    min: 400,
    max: 2700,
    // research: 27% say writing the prompt took longer than the task; re-prompters lose
    // ~16 h/year (Hostinger 2026); nearly half of AI time goes on fixing output (BambooHR).
    // 1–4 failed tasks/week × 10–15 min × 45. Data-anchored estimate.
    quips: [
      (n, c) => `In that time you could have done ${c.fmt(n / 5)} of them by hand.`,
      "The fourth prompt was just 'no'.",
      'People using AI felt 20% faster. One study clocked them 19% slower. You felt great.',
    ],
  },
  {
    id: 'ai-wrong',
    topic: 'ai',
    tags: ['ai'],
    subject: 'chatbot',
    lead: 'You told an AI “no, that’s wrong”',
    label: ['time', 'times'],
    short: 'times you told an AI “no, that’s wrong”',
    badge: 'of people arguing with chatbots',
    min: 70,
    max: 1000,
    x: { fractionOf: [0.02, 0.1] },
    // research: 45% of AI answers had a significant issue (EBU/BBC 2025, news questions);
    // only 17% never revise AI output (Rev). 675–4,500 prompts × 10–22%. Estimate.
    quips: [
      'It apologised every time. Then did it again.',
      "'You're absolutely right!' it said, wrongly.",
      '{x:time|times} it was right and you were wrong. It apologised anyway.',
    ],
  },
  {
    id: 'ai-notetaker',
    topic: 'ai',
    tags: ['ai', 'meetings'],
    lead: 'Your AI notetaker went to',
    label: 'meetings instead of you',
    short: 'meetings attended by your notetaker',
    min: 3,
    max: 60,
    x: { fractionOf: [0.3, 0.9] },
    // research: ~30% of workers skip meetings and rely on AI notes, 43% of Gen Z (Software
    // Finder via Fortune). ~450 meetings × 1–13%. Estimate.
    quips: ['It understood more than you did in {x} of them.'],
  },
  {
    id: 'ai-fake-sources',
    topic: 'ai',
    tags: ['ai'],
    lead: 'Your AI made up',
    label: 'sources',
    short: 'made-up sources',
    min: 2,
    max: 60,
    x: { fractionOf: [0.1, 0.5] },
    // research: 18% of GPT-4 and 55% of GPT-3.5 citations fabricated (Walters & Wilder, Sci
    // Rep 2023); 5.4% in a later test (arXiv 2406.14765). 10–100 source requests × 3–4
    // references × 5–15%. Estimate.
    // The citation below is fake on purpose and links to a page that doesn't exist (404).
    citation: {
      label: '[1] Global Synergy Outlook 2026, Hallucinate & Partners, p. 47',
      href: '/sources/global-synergy-outlook-2026-final-v7.pdf',
    },
    quips: ['Your manager cited {x} of them in the board deck.'],
  },
  {
    id: 'ai-pilots',
    topic: 'ai',
    tags: ['ai', 'manager'],
    lead: 'Your team launched',
    label: ['AI pilot project', 'AI pilot projects'],
    short: 'AI pilot projects',
    min: 1,
    max: 8,
    // research: 95% of genAI pilots show no P&L impact (MIT NANDA 2025); 4 of 33 proofs of
    // concept reach production (IDC/Lenovo); 46% scrapped (S&P Global).
    quips: [
      'None made it past the pilot.',
      (n) =>
        n === 1
          ? 'It had a logo, a steering committee and no users.'
          : `All ${n} had a logo and a steering committee.`,
      (n) =>
        n === 1
          ? "It ended with a deck called 'Learnings'."
          : "Each one ended with a deck called 'Learnings'.",
    ],
  },
  {
    id: 'ai-certainly',
    topic: 'ai',
    tags: ['ai'],
    lead: 'You sent AI text that still began “Certainly! Here’s a draft”',
    label: ['time', 'times'],
    short: 'AI drafts sent with “Certainly!” still in',
    min: 2,
    max: 30,
    // research: 40% received AI 'workslop' in the past month; 18% admit sending it (Stanford/BetterUp 2025). 90–460 AI drafts × 2–7%. Estimate.
    quips: [
      "Nobody noticed. Their replies began 'Great question!'",
      'Your manager noticed once, and asked an AI to summarise it.',
    ],
  },
  {
    id: 'ai-summaries',
    topic: 'ai',
    tags: ['meetings', 'ai'],
    lead: 'AI summarised',
    label: 'meetings you were actually in',
    short: 'AI summaries of meetings you attended',
    min: 45,
    max: 400,
    x: { fractionOf: [0.05, 0.3] },
    // research: A third of US workers have had an AI notetaker in their meetings (2026 survey via Stacker). 10–20 meetings/week × 46 × 10–45%. Estimate.
    quips: [
      'You read {x} of the summaries. They were too long too.',
      "Each one ended with 'next steps: align'.",
    ],
  },

  // ── More office life (from the comedy pass; ranges pending research) ────────
  {
    id: 'printer-jams',
    topic: 'printing',
    tags: ['printing'],
    subject: 'printer',
    lead: 'The printer jammed on you',
    label: ['time', 'times'],
    short: 'printer jams',
    badge: 'of printer victims',
    min: 4,
    max: 40,
    x: { fractionOf: [0.1, 0.4] },
    // research: Only 18% say printing always works first try (Standley Systems). 1–4 print days/week × 46 × 10–20% failing. Estimate.
    quips: [
      'It could tell you were in a hurry.',
      '{x:time|times} it was the one page you needed.',
      'Is the printer working for anyone? No. No, it is not.',
    ],
  },
  {
    id: 'double-booked',
    topic: 'calendar',
    tags: ['meetings', 'manager'],
    subject: 'calendar',
    lead: 'You were double-booked',
    label: ['time', 'times'],
    short: 'double bookings',
    min: 45,
    max: 230,
    x: { fractionOf: [0.1, 0.3] },
    // research: 17.1 meetings/week, 4.2 rescheduled; 82.5% blame a clashing meeting (Reclaim.ai 2024). 1–5 clashes/week × 46. Estimate.
    quips: [
      'You picked the one with fewer slides.',
      '{x:time|times} you joined both and followed neither.',
    ],
  },
  {
    id: 'invites-unread',
    topic: 'calendar',
    tags: ['meetings', 'manager'],
    subject: 'calendar',
    lead: 'You accepted',
    label: 'invites without reading them',
    short: 'invites accepted unread',
    min: 100,
    max: 700,
    x: { fractionOf: [0.3, 0.7] },
    // research: People accept 83% of invites and want to decline 31% (Rogelberg/Otter.ai 2022). 5–20 invites/week × 0.83 × 50–90% unread × 46. Estimate.
    quips: [
      "{x} had no agenda. One was a colleague's dentist appointment.",
      'You found out what they were about in the meeting. So did the organiser.',
    ],
  },
  {
    id: 'desk-laps',
    topic: 'hotdesk',
    tags: ['office'],
    lead: 'You walked',
    label: 'laps of the office looking for a free desk',
    short: 'laps hunting for a desk',
    min: 20,
    max: 250,
    x: { fractionOf: [0.05, 0.2] },
    // research: 18 min/day spent finding a desk; 21% take over 30 min (HotDeskPlus 2019). 1–4 office days/week × 46 × 0.5–1.5 laps. Estimate.
    quips: [
      'The booking tool said plenty were free. The booking tool has never been to the office.',
      '{x:time|times} you ended up in the phone booth.',
    ],
  },
  {
    id: 'status-green',
    topic: 'chat',
    tags: ['chat'],
    lead: 'Your status dot was green for',
    label: 'of the working day',
    short: 'of the day with a green dot',
    min: 55,
    max: 97,
    format: 'percent',
    // research: 63% keep their status active even when not working (Slack 2023); calendar meetings show you as busy (~18 h/week). Estimate.
    quips: [
      { text: 'The other {rest}% you made coffee and felt guilty.', tags: ['coffee'] },
      'Nobody knows what you did. But the dot was green.',
    ],
  },
  {
    id: 'quick-question',
    topic: 'chat',
    tags: ['chat'],
    subject: 'quick-question',
    lead: 'You typed “quick question?”',
    label: ['time', 'times'],
    short: 'times you typed “quick question?”',
    badge: 'of “quick question” askers',
    min: 70,
    max: 550,
    x: { fractionOf: [0.01, 0.08] },
    // research: 153 chat messages received per weekday (Microsoft Work Trend Index 2025). 0.3–2.4/day × 225. Estimate.
    quips: ['It was quick {x:time|times}.', "Then came four minutes of 'is typing…'."],
  },
  {
    id: 'fridge-days',
    topic: 'kitchen',
    tags: ['office'],
    subject: 'fridge',
    lead: 'Your lunch lived in the office fridge for',
    label: 'days',
    short: 'days your lunch lived in the fridge',
    min: 4,
    max: 90,
    // research: The office fridge was last cleaned 93 days ago on average (Go-Assist 2017). Weekly purge to one cleaning gap. Data-anchored.
    quips: [
      'Someone labelled it. Nobody moved it.',
      'It has outlasted one reorg.',
      'It is now a culture, in both senses.',
    ],
  },
  {
    id: 'ooo-replies',
    topic: 'ooo',
    tags: ['email'],
    subject: 'ooo',
    lead: 'You received',
    label: 'out-of-office replies',
    short: 'out-of-office replies',
    min: 40,
    max: 400,
    x: { fractionOf: [0.1, 0.4] },
    // research: 2.7% of sent emails get an out-of-office reply, more in holiday weeks (ZoomInfo 2023). 10–40 sent/day × 225 × 2–4%. Estimate.
    quips: [
      "{x} of them arrived one second after your 'urgent' email.",
      'In August they were mostly replying to each other.',
    ],
  },
  {
    id: 'new-managers',
    topic: 'reorg',
    tags: ['manager'],
    lead: 'You got',
    label: ['new manager without changing desks', 'new managers without changing desks'],
    short: 'new managers',
    min: 1,
    max: 3,
    // research: 7 in 10 workers had disruptive change in the past year (Gallup); 38% say their org cut managers (Korn Ferry 2026). Estimate.
    quips: [
      'Same job, same desk, {n:new org chart|new org charts}.',
      'Each one asked you to walk them through what you do.',
    ],
  },
  {
    id: 'okrs',
    topic: 'kpi',
    tags: ['manager'],
    lead: 'You wrote',
    label: 'OKRs',
    short: 'OKRs written',
    min: 3,
    max: 20,
    x: { fractionOf: [0.1, 0.5] },
    // research: Guidance: at most 3–5 OKRs per team per quarter (Perdoo). 3 annual goals up to 5 × 4 quarters. Estimate.
    quips: [
      '{x:was|were} measurable. None were opened after February.',
      "One of them was 'align on OKRs'.",
    ],
  },
  {
    id: 'low-hanging-fruit',
    topic: 'buzzwords',
    tags: ['meetings'],
    lead: 'You heard “low-hanging fruit”',
    label: ['time', 'times'],
    short: 'times you heard “low-hanging fruit”',
    badge: 'of low-hanging-fruit spotters',
    min: 45,
    max: 450,
    // research: 2 in 5 hear corporate jargon at least daily; 'low-hanging fruit' is in the most-hated top 10 (Preply 2022). 0.2–2/day × 225. Estimate.
    quips: ['Nobody has picked any of it yet.', 'It has been hanging there since Q1.'],
  },
  {
    id: 'badge-fails',
    topic: 'access',
    tags: ['office'],
    lead: 'Your badge failed at the door',
    label: ['time', 'times'],
    short: 'badge fails',
    min: 6,
    max: 60,
    x: { fractionOf: [0.3, 0.8] },
    // research: 44% lose or forget a badge, fob or PIN at least monthly (Openpath 2019). Forgotten badges plus failed reads. Estimate.
    quips: [
      '{x:time|times} you followed a colleague in with a confident nod.',
      'It works perfectly at the car park. Only there.',
    ],
  },
  {
    id: 'it-tickets',
    topic: 'it',
    tags: ['general'],
    subject: 'ticket',
    lead: 'You opened',
    label: 'IT tickets',
    short: 'IT tickets',
    min: 2,
    max: 16,
    x: { fractionOf: [0.2, 0.5] },
    // research: 0.38 desktop-support tickets per user per month, range 0.17–0.67 (MetricNet 2023); 0.54–1.38 per seat (HDI 2018). Data.
    quips: [
      "{x:was|were} closed with 'Have you tried restarting?' It worked. You're still annoyed.",
      "One is still 'in progress'. It has seniority now.",
    ],
  },
  {
    id: 'expense-minutes',
    topic: 'expenses',
    tags: ['travel'],
    lead: 'You spent',
    label: 'minutes on travel expense reports',
    short: 'minutes on expense reports',
    min: 60,
    max: 1000,
    // research: ~20 min per expense report, 19% need an 18-minute fix (GBTA). 3–24 reports × 20–40 min. Data-anchored.
    quips: [
      "That's {hours:hour|hours} to get back the price of a train sandwich.",
      'The receipt was in the other jacket.',
    ],
  },
  {
    id: 'rto-calls',
    topic: 'rto',
    tags: ['commute', 'video'],
    lead: 'You commuted to the office',
    label: 'times to sit on video calls with people at home',
    short: 'commutes to sit on video calls',
    min: 40,
    max: 180,
    x: { fractionOf: [0.2, 0.6] },
    // research: The average US firm requires 2.87 office days a week (Flex Index Q3 2025). 1–4 days/week × 46. Estimate.
    quips: [
      'You took the call from the kitchen. The office kitchen.',
      '{x:time|times} you were the only one from your team there.',
    ],
  },
  {
    id: 'training-slides',
    topic: 'training',
    tags: ['general'],
    lead: 'You clicked “Next” through',
    label: 'slides of mandatory training',
    short: 'mandatory training slides',
    min: 120,
    max: 1200,
    // research: 2 h 20 min of compliance training a year on average, 15 h in finance (LRN 2019; ATD). 2–15 h × 60–80 slides/h. Estimate.
    quips: [
      'You passed the phishing quiz. Then clicked the test phishing email.',
      'Your score: 100%. Your recall: the colour of the Next button.',
    ],
  },
  {
    id: 'cameras-on',
    topic: 'camera',
    tags: ['video', 'meetings'],
    lead: 'You heard “cameras on, please”',
    label: ['time', 'times'],
    short: 'times you heard “cameras on, please”',
    min: 20,
    max: 180,
    x: { fractionOf: [0.2, 0.6] },
    // research: 92% of executives see no long-term future for camera-off staff (Vyopta). 0.5–4 requests/week × 46. Estimate.
    quips: [
      'You complied {x:time|times}. Your ceiling looked great.',
      "For the rest, your camera was 'acting up'.",
    ],
  },

  // ── From the office-banter research (ranges: see research notes) ──────────
  {
    id: 'meeting-padding',
    topic: 'calendar',
    tags: ['meetings', 'manager'],
    subject: 'calendar',
    lead: 'You booked 30-minute meetings for 10 minutes of content',
    label: ['time', 'times'],
    short: 'padded meetings',
    min: 25,
    max: 300,
    x: { fractionOf: [0.1, 0.4] },
    // research: 17 meetings/week (Otter/Rogelberg; Reclaim 2024); 30 min is the most common booked length (Doodle 2020); 80% say most meetings could be done in half the time (Atlassian). 5/wk×35%×⅓×46 → 20/wk×50%×⅔×46. Estimate.
    quips: ['The other 20 minutes went on finding the content.', '{x} of them still ran over.'],
  },
  {
    id: 'finds-you-well',
    topic: 'email',
    tags: ['email'],
    lead: 'You wrote “I hope this email finds you well”',
    label: ['time', 'times'],
    short: 'times you hoped an email found someone well',
    badge: 'of people hoping emails find others well',
    min: 25,
    max: 600,
    x: { fractionOf: [0.3, 0.8] },
    // research: 'Hope…' openers appear in 0.29% of 1M emails (ZeroBounce 2025); ~40 emails sent/day (cloudHQ). 9,000 sent × 0.29% → a heavy writer's 3/day × 225. Estimate.
    quips: ['It found {x:person|people} well. The rest it just found.', 'Nobody has ever replied with how they actually are.'],
  },
  {
    id: 'accidentally-important',
    topic: 'tools',
    tags: ['tool'],
    lead: 'You accidentally became the {tool} expert for',
    label: ['colleague', 'colleagues'],
    short: 'colleagues relying on your {tool} skills',
    min: 1,
    max: 40,
    // research: 66% have given colleagues tech support, ~32 min/week (StandOut CV 2025); 32% are 'involuntary IT managers' at ~4.5 h/week (Ninja). 1–2 teammates → a whole department. Estimate.
    quips: ['There is no way back. You know where the settings are.', 'You learned one shortcut in March. That was enough.'],
  },
  {
    id: 'thrilled-to-announce',
    topic: 'linkedin',
    tags: ['general'],
    lead: 'You posted “Thrilled to announce”',
    label: ['time', 'times'],
    short: ['“Thrilled to announce” post', '“Thrilled to announce” posts'],
    min: 1,
    max: 20,
    x: { fractionOf: [0.3, 0.8] },
    // research: About 1% of LinkedIn members post weekly (Leadfeeder); new-job posts get +651% engagement (Drumbeat via MarketingProfs). One new-job post → a weekly poster, ⅓ announcements. Estimate.
    quips: ["{x:of them was|of them were} about other people's news.", "Each one ended with 'More to come!' Nothing came."],
  },
  {
    id: 'keep-it-brief',
    topic: 'buzzwords',
    tags: ['meetings'],
    lead: "You said “I'll keep it brief”",
    label: ['time', 'times'],
    short: 'times you promised to keep it brief',
    badge: 'of people who did not keep it brief',
    min: 10,
    max: 180,
    x: { fractionOf: [0.01, 0.06] },
    // research: 44% present weekly or more (Decktopus). ~23 updates × 50% → 4/week × 46. Estimate.
    quips: ['Average length afterwards: 14 minutes.', '{x:time|times} it was brief. Statistically, a miracle.'],
  },
  {
    id: 'focus-moved',
    topic: 'calendar',
    tags: ['meetings', 'manager'],
    subject: 'calendar',
    lead: 'You moved your “Focus time” block',
    label: ['time', 'times'],
    short: '“Focus time” blocks moved',
    min: 10,
    max: 150,
    // research: 35% block focus time (Owl Labs via Korn Ferry); 4.2 meetings rescheduled/week (Reclaim); 1 in 10 meetings booked last-minute (Microsoft WTI 2025). 0.25/wk → 3/wk × 46. Estimate.
    quips: ['To make room for a meeting about focus.', 'It now lives on Saturday mornings.'],
  },
  {
    id: 'sorry-late-reply',
    topic: 'email',
    tags: ['email'],
    lead: 'You wrote “Sorry for the late reply”',
    label: ['time', 'times'],
    short: '“Sorry for the late reply” emails',
    min: 20,
    max: 450,
    x: { fractionOf: [0.2, 0.5] },
    // research: Late-reply apologies in ~0.19% of 1.65M emails (ZeroBounce); ~90% of replies come within a day or two (Yahoo, 16B emails). Estimate.
    quips: ['Average delay: 11 minutes.', '{x:time|times} the reply was just “Sounds good!”'],
  },
  {
    id: 'nodded',
    topic: 'calls',
    tags: ['meetings', 'video'],
    lead: 'You nodded thoughtfully at',
    label: ["thing you didn't hear", "things you didn't hear"],
    short: 'thoughtful nods at nothing',
    badge: 'of professional nodders',
    min: 50,
    max: 1500,
    scale: 'log',
    x: { fractionOf: [0.05, 0.2] },
    // research: 71% multitask in meetings (Miro 2024); 85% on video calls, 44% very often (Polly via TechRepublic). 5 meetings×25%×46 → 20×80%×2×46. Estimate, log-scale.
    quips: ['Camera on, mind elsewhere.', '{x:of them was a question|of them were questions}.'],
  },
  {
    id: 'unread-emails',
    topic: 'inbox',
    tags: ['email'],
    lead: 'You ended the year with',
    label: 'unread emails',
    short: 'unread emails on 31 December',
    min: 5,
    max: 8000,
    scale: 'log',
    x: { fractionOf: [0.01, 0.05] },
    // research: Mean 500 unread but median 5, 22% at zero, 6% over 1,000 (YouGov 2015); US average 199 (Workfront 2017). Data (dated), log-scale.
    quips: [
      'Inbox zero happened once, on 2 January, for 40 minutes.',
      "{x:of them is|of them are} marked 'urgent'. They stopped being urgent in March.",
    ],
  },
  {
    id: 'ai-summary-short',
    topic: 'ai',
    tags: ['ai', 'email'],
    lead: 'You asked an AI to summarise a three-line email',
    label: ['time', 'times'],
    short: 'AI summaries of three-line emails',
    min: 5,
    max: 200,
    // research: 22% use AI to read email (Fyxer/OnePoll 2026); 12% use AI daily (Gallup 2025). A few tries → 1/day × 225. Estimate.
    quips: ['The summary was four lines.', "It added a 'Key takeaways' section."],
  },
  {
    id: 'reinvent-wheel',
    topic: 'buzzwords',
    tags: ['meetings'],
    lead: "You heard “let's not reinvent the wheel”",
    label: ['time', 'times'],
    short: "times you heard “let's not reinvent the wheel”",
    min: 5,
    max: 120,
    x: { fractionOf: [0.1, 0.5] },
    // research: 2 in 5 hear buzzwords daily; the phrase ranks #9 most annoying (Preply via NPR 2023). A few a quarter → 2.5/week × 46. Estimate.
    quips: ['{x:wheel was|wheels were} reinvented anyway.', 'The wheel is on version 3 now. It is square.'],
  },
  {
    id: 'typing-vanished',
    topic: 'chat',
    tags: ['chat'],
    lead: 'The “is typing…” bubble appeared and vanished',
    label: ['time', 'times'],
    short: 'vanished “is typing…” bubbles',
    min: 30,
    max: 800,
    scale: 'log',
    x: { fractionOf: [0.2, 0.6] },
    // research: 153 chat messages per weekday (Microsoft WTI 2025); a third of started Facebook posts were never posted (Das & Kramer 2013). 20 incoming/day × 0.7% → 120 × 3%, × 225. Estimate, log-scale.
    quips: ['Whatever it was, it was a lot.', "{x:time|times} the message finally arrived. It said 'ok'."],
  },

  // ── Round 3: jokes for the inbox, co-star, team and tenure questions ───────
  {
    id: 'pinged',
    since: 2,
    topic: 'notifications',
    tags: ['chat', 'email'],
    lead: 'You got pinged',
    label: ['time', 'times'],
    short: 'times you got pinged',
    min: 20000,
    max: 90000,
    // research: 275 interruptions a day, one every 2 minutes in core hours; 117 emails and 153 chat messages
    // received a day (Microsoft Work Trend Index 2025). 275 × ~230 workdays ≈ 63,000; spread estimated.
    quips: ['That is one every two minutes. You finished this sentence between two of them.', 'Your notification sound now plays in your dreams.'],
  },
  {
    id: 'window-switches',
    since: 2,
    topic: 'notifications',
    tags: ['chat'],
    lead: 'You switched windows',
    label: ['time', 'times'],
    short: 'times you switched windows',
    min: 150000,
    max: 400000,
    // research: ~1,200 app and window toggles a day (HBR 2022; seen in a search snippet). × ~230 workdays ≈ 276,000; spread estimated.
    quips: ['Mostly to check whether the other window had changed.', 'Neither window was the one you needed.'],
  },
  {
    id: 'just-seeing-this',
    since: 2,
    topic: 'chat',
    tags: ['chat'],
    lead: 'You typed “sorry, just seeing this”',
    label: ['time', 'times'],
    short: 'times you typed “sorry, just seeing this”',
    min: 40,
    max: 300,
    // research: estimate (no direct data).
    quips: ['You had seen it.', 'You had seen it twice. Once on your phone, in the queue for coffee.'],
  },
  {
    id: 'pet-cameo',
    since: 2,
    topic: 'home',
    tags: ['home', 'pets', 'video'],
    lead: 'Your pet joined',
    label: ['call uninvited', 'calls uninvited'],
    short: 'uninvited pet cameos',
    min: 20,
    max: 150,
    // research: pets caused 47% of video-call disruptions among 500 remote workers (FinanceBuzz 2020);
    // 53% of US households own a dog, 39% a cat (APPA 2025, search snippet). Count estimated.
    quips: ['It contributed more than two of the attendees.', 'It got more reactions than your slides.'],
  },
  {
    id: 'doorbell',
    since: 2,
    topic: 'home',
    tags: ['home', 'video'],
    lead: 'The doorbell rang during',
    label: ['call', 'calls'],
    short: 'doorbell interruptions',
    min: 10,
    max: 90,
    // research: deliveries caused 39% of video-call disruptions (FinanceBuzz 2020). Count estimated.
    quips: ['Always while you were presenting.', "The parcel was for your neighbour."],
  },
  {
    id: 'small-colleague',
    since: 2,
    topic: 'home',
    tags: ['home', 'kids', 'video'],
    lead: 'A small colleague interrupted',
    label: ['meeting', 'meetings'],
    short: 'interruptions by a small colleague',
    min: 15,
    max: 200,
    // research: children caused 21% of video-call disruptions (FinanceBuzz 2020). Count estimated.
    quips: ['Their agenda was snacks. It was the clearest agenda all year.', 'They asked the question everyone else was thinking.'],
  },
  {
    id: 'timezone-maths',
    since: 2,
    topic: 'timezones',
    tags: ['timezones'],
    lead: 'You did time-zone maths',
    label: ['time', 'times'],
    short: 'rounds of time-zone maths',
    min: 100,
    max: 900,
    x: { fractionOf: [0.05, 0.2] },
    // research: 30% of meetings span multiple time zones, up 8 points since 2021 (Microsoft Work Trend Index 2025). Count estimated.
    quips: ['You were off by an hour {x:time|times}.', "'Is that your time or my time?' Neither, it turned out."],
  },
  {
    id: 'odd-hours-calls',
    since: 2,
    topic: 'timezones',
    tags: ['timezones', 'video'],
    lead: 'You joined',
    label: ['call before breakfast or after dinner', 'calls before breakfast or after dinner'],
    short: 'calls at odd hours',
    min: 10,
    max: 120,
    // research: meetings after 8 p.m. up 16% year on year (Microsoft Work Trend Index 2025). Count estimated.
    quips: ["'Good morning, good evening, wherever you are.' You, every time.", 'Your camera has seen you in pyjamas. It will never tell.'],
  },
  {
    id: 'where-do-i-find',
    since: 2,
    topic: 'tenure',
    tags: ['newbie'],
    lead: 'You asked “where do I find…”',
    label: ['time', 'times'],
    short: 'times you asked “where do I find…”',
    min: 60,
    max: 500,
    // research: 20.6% of US workers have a year or less with their employer (BLS, Jan 2026). Count estimated.
    quips: ['The answer was a link to a page last edited in 2019.', "Everyone said 'good question'. Nobody knew."],
  },
  {
    id: 'we-tried-that',
    since: 2,
    topic: 'tenure',
    tags: ['veteran'],
    lead: 'You said “we tried that in…”',
    label: ['time', 'times'],
    short: 'times you said “we tried that in…”',
    min: 20,
    max: 150,
    x: { fractionOf: [0.4, 0.9] },
    // research: median tenure 4.1 years; about 30% of workers aged 25+ have 10+ years with their employer (BLS, Jan 2026). Count estimated.
    quips: ['You were right {x:time|times}.', 'Nobody remembers 2019 like you do.'],
  },

  // ── Version 3: one more joke for each thin survey answer (Fable research) ──
  {
    id: 'hotel-nights',
    since: 3,
    topic: 'hotel',
    tags: ['travel'],
    lead: 'You slept',
    label: ['night in a hotel', 'nights in hotels that all looked the same'],
    short: 'hotel nights',
    min: 4,
    max: 88,
    // research: the top 10% of business travellers average 88 nights away a year (Expensify citing
    // FinancesOnline; seen). Light travellers a few trips × 1–2 nights. Estimate for the low end.
    quips: ['You tried every switch. The lamp by the bed remains a mystery.', 'The ironing board fell out of the wardrobe every time.'],
  },
  {
    id: 'printer-walks',
    since: 3,
    topic: 'printer-trips',
    tags: ['printing', 'office'],
    subject: 'printer',
    lead: 'You walked to the printer and found nothing there',
    label: ['time', 'times'],
    short: 'empty-handed printer trips',
    min: 5,
    max: 60,
    x: { fractionOf: [0.2, 0.5] },
    // research: printer downtime ~8.5 min/day and a ~9 m walk to the printer (Epson EMEA; search snippet only).
    // Count is an estimate, kept modest.
    quips: ['It went to the printer on the third floor. It always does.', '{x:time|times} it printed an hour later, on the wrong floor.'],
  },
  {
    id: 'cold-cups',
    since: 3,
    topic: 'coffee',
    tags: ['coffee', 'meetings'],
    subject: 'coffee',
    lead: 'You came back from a call to a cold cup',
    label: ['time', 'times'],
    short: 'cups gone cold',
    min: 45,
    max: 450,
    x: { fractionOf: [0.2, 0.6] },
    // research: nearly half of US workers drink 3+ cups a day (Staples; search snippet).
    // 2–4 cups × 225 days × 10–50% gone cold. Estimate.
    quips: ['You drank {x} of them anyway.', 'The microwave knows your face.'],
  },
  {
    id: 'unmute-bark',
    since: 3,
    topic: 'noise',
    tags: ['pets', 'home', 'video'],
    lead: 'Your pet spoke up the moment you unmuted',
    label: ['time', 'times'],
    short: 'perfectly timed pet noises',
    min: 15,
    max: 150,
    // research: 58% of pet owners were interrupted by a pet while working from home (Lombardo Homes 2020; seen,
    // secondary). No count data exists; estimate kept modest.
    quips: ['Three hours of silence first. It was waiting.', 'The delivery van was two streets away. It knew.'],
  },
  {
    id: 'mute-mediation',
    since: 3,
    topic: 'mediation',
    tags: ['kids', 'home', 'video'],
    lead: 'You muted yourself to settle a dispute',
    label: ['time', 'times'],
    short: 'disputes settled on mute',
    min: 20,
    max: 300,
    x: { fractionOf: [0.3, 0.7] },
    // research: children interrupted 25 of a parent's work meetings a week (OnePoll for Sittercity, 2,000 US parents,
    // Oct 2020; seen). Pandemic-era, so the range sits well below it. Estimate.
    quips: ['Both parties accepted the ruling {x:time|times}.', 'It was about the blue cup. It is always the blue cup.'],
  },
  {
    id: 'acronym-lookups',
    since: 3,
    topic: 'jargon',
    tags: ['newbie'],
    lead: 'You secretly looked up',
    label: ['acronym', 'acronyms'],
    short: 'acronyms looked up in secret',
    min: 30,
    max: 400,
    // research: 45% have pretended to understand an acronym instead of asking (Adobe Acrobat survey, 1,000+ Americans,
    // 2024; seen). Count is an estimate.
    quips: ['Three of them mean different things on different floors.', 'Nearly half of people just pretend to know. You checked.'],
  },
  {
    id: 'old-names',
    since: 3,
    topic: 'naming',
    tags: ['veteran'],
    lead: 'You called something by its old name',
    label: ['time', 'times'],
    short: 'old names used',
    min: 30,
    max: 400,
    // research: 42% of institutional knowledge is unique to the individual (Panopto 2018, n=1,000, via HR Dive; seen).
    // Count is an estimate.
    quips: ['It was renamed twice. You are two names behind and at peace.', 'The new people nodded and looked it up later.'],
  },
  {
    id: 'lunch-left',
    since: 3,
    topic: 'lunch',
    tags: ['commute', 'office'],
    lead: 'You left your packed lunch at home',
    label: ['time', 'times'],
    short: 'lunches left at home',
    min: 3,
    max: 40,
    // research: no data found; estimate kept modest.
    quips: ['It was on the counter. It watched you leave.', 'You bought the same sandwich each time and called it variety.'],
  },
  {
    id: 'file-locked',
    since: 3,
    topic: 'spreadsheets',
    tags: ['spreadsheets'],
    subject: 'spreadsheet',
    screen: 'spreadsheet',
    formula: '=WHO(HAS(file, "open"))',
    lead: 'The file was locked for editing',
    label: ['time', 'times'],
    short: 'locked files',
    min: 20,
    max: 300,
    x: { fractionOf: [0.1, 0.4] },
    // research: no data found on locked files; estimate.
    quips: ['It was you, on the other laptop.', '{x:time|times} it was a colleague on holiday.'],
  },
  {
    id: 'stale-slide',
    since: 3,
    topic: 'slides',
    tags: ['slides'],
    subject: 'deck',
    lead: "You presented a slide with last year's date on it",
    label: ['time', 'times'],
    short: 'outdated slides presented',
    min: 2,
    max: 30,
    x: { fractionOf: [0.2, 0.6] },
    // research: every second person has reused outdated content; 84% regularly rebuild near-identical decks
    // (empower/Kantar 2025, ~1,000 US office workers; seen). Count is an estimate.
    quips: ['Somebody noticed {x:time|times}. Everybody noticed the old logo.', 'Half of all people have done it. The other half did not check.'],
  },
  {
    id: 'whose-eod',
    since: 3,
    topic: 'deadlines',
    tags: ['timezones'],
    lead: 'You asked “whose end of day?”',
    label: ['time', 'times'],
    short: 'times you asked “whose end of day?”',
    min: 20,
    max: 200,
    // research: 30% of meetings span multiple time zones (Microsoft Work Trend Index 2025). Count is an estimate.
    quips: ['Theirs. It is always theirs.', 'You delivered at your end of day. It was their lunch.'],
  },
  {
    id: 'laundry-loads',
    since: 3,
    topic: 'chores',
    tags: ['home'],
    lead: 'You ran',
    label: ['load of laundry between calls', 'loads of laundry between calls'],
    short: 'loads of laundry between calls',
    min: 20,
    max: 150,
    x: { fractionOf: [0.1, 0.3] },
    // research: nearly half of remote workers do chores or multitask on calls (SurveyMonkey, n=3,117; search snippet).
    // Estimate.
    quips: ['The spin cycle joined {x} of the calls.', 'It is still in the machine. It has been since the 2 p.m.'],
  },
];

// ── Wrapped-style slides ─────────────────────────────────────────────────────
// Each wrap shows WRAPPED_SLIDES_PER_WRAP of the six formats, picked at random.
// Items with tags follow the /custom/ survey like jokes do: excluded tags drop
// them, favoured tags make them three times as likely.

export const WRAPPED_SLIDES_PER_WRAP = 3;

export const wrappedFormats = {
  // "You're in the top 0.4%" + the `badge` line of one of the wrap's stats.
  topPercent: { min: 0.1, max: 4.9 },

  // "Your top work genres": three of these.
  genres: [
    { name: 'Calendar Tetris', tags: ['meetings'], subject: 'calendar' },
    { name: 'Passive-aggressive email', tags: ['email'] },
    { name: 'Spreadsheet noir', tags: ['spreadsheets'], subject: 'spreadsheet' },
    { name: 'Reply-all drama', tags: ['email'], subject: 'reply-all' },
    { name: 'Lo-fi beats to ignore notifications to' },
    { name: 'Deck-core', tags: ['slides'], subject: 'deck' },
    { name: 'Hybrid limbo', tags: ['commute'] },
    { name: 'Prompt engineering (amateur)', tags: ['ai'] },
    { name: 'Hot-desk shuffle', tags: ['office'] },
    { name: 'Camera-off ambient', tags: ['video'] },
    { name: 'Post-lunch slump wave' },
    { name: 'Hold music for the IT hotline', tags: ['tool'], subject: 'ticket' },
    { name: 'Expense-report blues', tags: ['travel'] },
    { name: 'Circle-back classics' },
    { name: 'Notification jazz', tags: ['chat'], since: 2 },
    { name: 'Timezone trance', tags: ['timezones'], since: 2 },
    { name: 'Doorbell disco', tags: ['home'], since: 2 },
  ],

  // "Your top collaborator". {coworker} is a participant from the call; n and x are drawn per wrap.
  collaborators: [
    { name: 'Notetaker (AI)', text: 'You messaged it more than any human. It replied to all of them, at length.', tags: ['ai'] },
    { name: '{coworker}', text: '{coworker} got {n} of your messages. {x} started with “quick question”.', n: [300, 2400], x: [0.2, 0.6] },
    { name: 'You', text: 'Mostly in a recurring meeting with yourself called “Focus time”. You kept cancelling.' },
    { name: 'The office printer', text: 'You visited it {n} times. It worked {x:time|times}.', n: [40, 300], x: [0.3, 0.7], tags: ['printing'] },
    { name: 'The coffee machine', text: 'You met {n} times. It was the most productive relationship of your year.', n: [200, 900], tags: ['coffee'] },
  ],

  // "Your work age".
  workAge: {
    min: 44,
    max: 71,
    quips: [
      "You're not, but your 'per my last email' count is.",
      "Mostly because of how you say 'in this economy'.",
      "You said 'back in my day' about a tool from 2019.",
      'Your knees made a noise getting up after the 4 p.m. meeting.',
    ],
  },

  // "Your meeting aura": two of these.
  auraColours: [
    { name: 'Muted Grey', hex: '#8A8F98', meaning: 'your best points were made on mute', tags: ['video'] },
    { name: 'Calendar Red', hex: '#D93A2B', meaning: 'double-booked and somehow thriving', tags: ['meetings'] },
    { name: 'Highlighter Yellow', hex: '#F4EF3E', meaning: 'everything was a priority, so nothing was' },
    { name: 'Spreadsheet Green', hex: '#22B566', meaning: 'you think in cells', tags: ['spreadsheets'] },
    { name: 'Synergy Blue', hex: '#2F3BFF', meaning: "you said 'let's align' and meant it" },
    { name: 'Sticky-Note Pink', hex: '#FF9DC4', meaning: 'your monitor is 40% sticky notes' },
    { name: 'Lukewarm Coffee Beige', hex: '#C8A97E', meaning: 'you never once finished a hot drink', tags: ['coffee'] },
    { name: 'Waiting-Room Teal', hex: '#2BB3A6', meaning: 'you spent a lot of the year waiting to be let in', tags: ['video'] },
  ],

  // "Your most-replayed meeting". {c} = times cancelled, {r} = times rescheduled.
  onRepeat: {
    meetings: [
      'Weekly sync',
      'Quick catch-up',
      'Stand-up (sit-down edition)',
      'Alignment on the alignment',
      'Pipeline review',
      'Office hours (nobody came)',
    ],
    quips: [
      'Cancelled {c} times, rescheduled {r} times. You attended every single one anyway.',
      "{c} cancellations, {r} reschedules. It's the longest-running show in the company.",
      'Nobody knows who owns it. Nobody dares to cancel it for good.',
    ],
  },
};

// Pool for "Your top 5 phrases of 2026".
export const phrases = [
  "Let's circle back",
  { text: 'Does anyone have a USB-C adapter?', tags: ['office'], subject: 'adapter' },
  { text: 'Has anyone seen my charger?', tags: ['commute'], subject: 'charger' },
  { text: "I'll send the deck after", tags: ['slides'], subject: 'deck' },
  { text: 'Sorry, you were on mute', subject: 'mute' },
  { text: 'Let me just ask the AI', tags: ['ai'] },
  { text: 'Is this AI-generated?', tags: ['ai'] },
  { text: 'Can we put AI on this?', tags: ['ai'] },
  "Let's take this offline",
  'I have a hard stop',
  'Sorry, go ahead. No, you go.',
  'Is that an old hand?',
  'Can you put that in the chat?',
  { text: 'Have you opened a ticket?', subject: 'ticket' },
  { text: 'Whose mug is this?', tags: ['office'] },
  { text: 'Is the printer working for anyone?', tags: ['printing'], subject: 'printer' },
  { text: 'Who has the room after us?', tags: ['office'] },
  { text: "Let's ask the chatbot, then check it", tags: ['ai'] },
];

export const personas = [
  { name: 'The Adapter Hoarder', description: 'Three USB-C adapters in your bag. None of them the right one.', tags: ['office'], subject: 'adapter' },
  { name: 'The VLOOKUP Whisperer', description: 'Spreadsheets fear you. #N/A fears you more.', tags: ['spreadsheets'], subject: 'spreadsheet' },
  { name: 'The Coffee Casualty', description: 'Your keyboard has had more coffee than you have.', tags: ['coffee'], subject: 'coffee' },
  { name: 'The Deck Architect', description: 'You think in slides. Your shopping list has a title slide.', tags: ['slides'], subject: 'deck' },
  { name: 'The Reply-All Renegade', description: "Your emails reach everyone. Especially the ones they shouldn't.", tags: ['email'], subject: 'reply-all' },
  { name: 'The Prompt Whisperer', description: 'You can get anything out of an AI. Except a straight answer.', tags: ['ai'] },
  { name: 'The Human in the Loop', description: "The AI does the work. You're the loop.", tags: ['ai'] },
  { name: 'The Calendar Tetris Champion', description: 'Fits nine meetings into eight hours and still gets double-booked.', tags: ['meetings'], subject: 'calendar' },
  { name: 'The Hot-Desk Nomad', description: 'No desk, three favourite sockets, and a rucksack that is technically an office.', tags: ['office'] },
  { name: 'The Ticket Whisperer', description: 'Knows the exact words that make IT answer the same day.', tags: ['tool'], subject: 'ticket' },
  { name: 'The Out-of-Office Poet', description: 'Limited access to email. Unlimited access to a sun lounger.', tags: ['email'], subject: 'ooo' },
  { name: 'The Fridge Archaeologist', description: "Knows what's at the back of the fridge, and since when.", tags: ['office'], subject: 'fridge' },
  { name: 'The AI Supervisor', description: "You don't do the work. You check the work the AI did. Management at last.", tags: ['ai', 'manager'] },
  { name: 'The Time-Zone Juggler', description: 'You know what time it is in four cities, and none of them is yours.', tags: ['timezones'], since: 2 },
  { name: 'The Pet Co-Host', description: 'Your cat has more camera time than your manager.', tags: ['pets'], since: 2 },
  { name: 'The Institutional Memory', description: 'You remember why every workaround exists. Nobody asks.', tags: ['veteran'], since: 2 },
  { name: 'The Eager Newcomer', description: "You still read the onboarding docs. Someone should tell you they're out of date.", tags: ['newbie'], since: 2 },
  { name: 'The Gate-Change Sprinter', description: 'You know your seat, your platform and the only working socket in the terminal.', tags: ['travel'], since: 3 },
  { name: 'The Tray 2 Specialist', description: 'You know which drawer to open, which to slam, and when to walk away.', tags: ['printing'], subject: 'printer', since: 3 },
  { name: 'The Snack Negotiator', description: 'You chair two meetings at once. Only one is about biscuits.', tags: ['kids'], since: 3 },
  { name: 'The 7:42 Regular', description: 'Same carriage, same door, same nod to the same stranger. You have never spoken.', tags: ['commute'], since: 3 },
  { name: 'The Waist-Up Professional', description: 'Shirt for the camera, slippers for the soul.', tags: ['home', 'video'], since: 3 },
  { name: 'The Early Joiner', description: 'Two minutes early, alone with the organiser, comparing weather.', tags: ['video'], since: 3 },
  { name: 'The Emoji Responder', description: "Thumbs-up for yes, eyes for 'on it', confetti for anything that ships.", tags: ['chat'], since: 3 },
];

export const titleParts = {
  seniority: ['Senior', 'Associate', 'Interim', 'Acting', 'Deputy', 'Principal', 'Global', 'Regional', 'Group', 'Honorary'],
  rank: ['Lead', 'Head', 'Coordinator', 'Evangelist', 'Champion', 'Owner', 'Steward', 'Ambassador', 'Vice President'],
  area: [
    'Cross-Functional Alignment',
    'AI Transformation',
    'Prompt Operations',
    'Stakeholder Expectations',
    'Calendar Hygiene',
    'Printer Relations',
    'Hybrid Presence',
    'Deck Governance',
    'Follow-Up Excellence',
    'Desk Allocation',
    'Reply-All Containment',
    'AI Output Verification',
  ],
};

export const meetingTitles = [
  'Quick sync (90 min)',
  'Pre-meeting for the pre-read',
  'Alignment on the alignment',
  'Retro of the retro',
  'Fwd: Re: Catch-up (moved again)',
  '2026 Year in Review (mandatory)',
];

// Invented internal tools, one per wrap, used as {tool}.
export const internalTools = [
  'DeskQuestr (beta since 2019)',
  'Intranetopia Next (old)',
  'TicketBurrow 2',
  'LeaveMate Pro',
  { name: 'AskBert Enterprise (AI)', tags: ['ai'] },
  'Portalith Classic',
];

export const participantNames = [
  'Brenda', 'Raj', 'Kim', 'Tomás', 'Aisha', 'Lars', 'Mei', 'Olu', 'Priya',
  'Sam', 'Jonas', 'Fatima', 'Chris', 'Yuki', 'Marco', 'Ines', 'Dana', 'Ahmed',
];

export const participantStatuses = [
  'frozen mid-sentence',
  'is typing…',
  'hand raised since 10:04',
  'sharing the wrong screen',
  'back in 5 (an hour ago)',
  'double-booked, half here',
  'on a train, in a tunnel',
  'reconnecting…',
  'looking at the other monitor',
  'unmuted, unaware',
  'has a hard stop',
  'watering plants off-camera',
];

export const notetakerStatuses = [
  'spelled your name wrong',
  'wrote down that sigh',
  'assigning you action items',
  'already sent the summary',
  'detected 0 decisions',
  'flagged this as “could be an email”',
  'counted “synergy” 14 times',
];

// Summary card: "Chance AI could do your job". Kind, aimed at the score, not the person.
// research: 19% of US workers have ≥50% of tasks exposed (Eloundou et al., "GPTs are GPTs");
// clerical work is the most exposed group (ILO 2025). Range 10–75%.
export const replaceability = {
  min: 10,
  max: 75,
  quips: [
    "It can write your emails. It doesn't know Thursday is cake day.",
    { text: 'The AI has never fixed the printer with a stern look. You have.', tags: ['printing'] },
    'Nobody asks the chatbot about its weekend. They ask you.',
    'It can summarise the meeting. You made it bearable.',
    "The AI doesn't know who to actually ask. You do. That's the job.",
    'Replaceable: the slides. Not replaceable: you noticing they were wrong.',
    "The AI can't find a USB-C adapter either.",
    'No model brings in pretzels.',
  ],
};

// Scroll comparisons. `label` must read after "about …" and "2.4 times …".
// research: heights and lengths from official/encyclopedic sources (see README).
export const distances = [
  { label: 'the height of the Eiffel Tower', metres: 330 },
  { label: 'the height of Tokyo Skytree', metres: 634 },
  { label: 'the height of the Burj Khalifa', metres: 828 },
  { label: 'the length of the Golden Gate Bridge', metres: 2737 },
  { label: 'the height of Mount Kilimanjaro', metres: 5895 },
  { label: 'the height of Mount Everest', metres: 8849 },
  { label: 'the depth of the Mariana Trench', metres: 10935 },
  { label: 'the width of the Strait of Gibraltar', metres: 14300 },
  { label: 'the length of Manhattan', metres: 21600 },
  { label: 'the width of the English Channel', metres: 33000 },
  { label: 'the length of a marathon', metres: 42195 },
];

// Self-hosted Unsplash photos used as the participants' virtual backgrounds.
// Downloaded through the Unsplash API (download registered), resized to 640×400.
// Every entry needs full attribution; the page credits them under the call.
export const photos = [
  {
    id: 'IisDPFNUS4k',
    file: 'img/bg-home-office.jpg',
    alt: 'A laptop on a wooden desk in a home office',
    photographer: 'Minh Pham',
    photographerUrl: 'https://unsplash.com/@minhphamdesign',
    photoUrl: 'https://unsplash.com/photos/macbook-pro-on-brown-wooden-table-IisDPFNUS4k',
  },
  {
    id: 'G-4wX5tZNuE',
    file: 'img/bg-bookshelf.jpg',
    alt: 'A full bookshelf',
    photographer: 'Vladimir Mokry',
    photographerUrl: 'https://unsplash.com/@vmokry',
    photoUrl: 'https://unsplash.com/photos/books-on-shelf-G-4wX5tZNuE',
  },
  {
    id: 'apax4M-4kFI',
    file: 'img/bg-beach.jpg',
    alt: 'An empty sandy beach and a turquoise sea',
    photographer: 'Lopez Robin',
    photographerUrl: 'https://unsplash.com/@lopezrobin',
    photoUrl: 'https://unsplash.com/photos/sandy-beach-with-turquoise-ocean-apax4M-4kFI',
  },
  {
    id: 'GWe0dlVD9e0',
    file: 'img/bg-boardroom.jpg',
    alt: 'An empty boardroom with an oval table',
    photographer: 'Benjamin Child',
    photographerUrl: 'https://unsplash.com/@bchild311',
    photoUrl: 'https://unsplash.com/photos/oval-brown-wooden-conference-table-and-chairs-inside-conference-room-GWe0dlVD9e0',
  },
  {
    id: 'BlIhVfXbi9s',
    file: 'img/bg-desk-plant.jpg',
    alt: 'A desk lamp beside a green plant',
    photographer: 'Samantha Gades',
    photographerUrl: 'https://unsplash.com/@srosinger3997',
    photoUrl: 'https://unsplash.com/photos/white-desk-lamp-beside-green-plant-BlIhVfXbi9s',
  },
  {
    id: '7BZDLPTljew',
    file: 'img/bg-city-view.jpg',
    alt: 'A city skyline seen from a high-rise window',
    photographer: 'Gavin',
    photographerUrl: 'https://unsplash.com/@gavinn_l',
    photoUrl: 'https://unsplash.com/photos/a-view-of-a-city-from-a-high-rise-building-7BZDLPTljew',
  },
  {
    id: '3wylDrjxH-E',
    file: 'img/bg-living-room.jpg',
    alt: 'A bright living room full of plants',
    photographer: 'Patrick Perkins',
    photographerUrl: 'https://unsplash.com/@patrickperkins',
    photoUrl: 'https://unsplash.com/photos/gray-fabric-loveseat-near-brown-wooden-table-3wylDrjxH-E',
  },
  {
    id: 'vZ1JAXUO3-0',
    file: 'img/bg-mountain-lake.jpg',
    alt: 'A calm mountain lake reflecting snowy peaks',
    photographer: 'Roberto Nickson',
    photographerUrl: 'https://unsplash.com/@rpnickson',
    photoUrl: 'https://unsplash.com/photos/calm-mountain-lake-reflecting-snowy-peaks-vZ1JAXUO3-0',
  },
];
