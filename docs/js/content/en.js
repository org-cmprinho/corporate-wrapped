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
export const CONTENT_VERSION = 4;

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
    short: ['{tool} password reset', '{tool} password resets'],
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
    short: ['forgotten charger', 'forgotten chargers'],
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
    short: ['AI pilot project', 'AI pilot projects'],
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
    short: ['new manager', 'new managers'],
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
    short: ['colleague relying on your {tool} skills', 'colleagues relying on your {tool} skills'],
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
  // ── Version 4: from the joke swarm (specs/2026-12-03-joke-swarm-candidates.md) ──
  {
    id: 'dishwasher-closed',
    since: 4,
    topic: 'kitchen',
    tags: ['office'],
    subject: 'dishwasher',
    lead: 'You opened a clean dishwasher and quietly closed it again',
    label: ['time', 'times'],
    short: 'times you quietly closed a clean dishwasher',
    min: 5,
    max: 50,
    x: { fractionOf: [0.3, 0.7] },
    // research: Miele Professional / Sapio Research 2018 (n=500 UK office workers): 61% use the kitchen 'up to
    // several times a day'; a quarter admit to not emptying the dishwasher when it has finished its
    // cycle; only about a third of offices have one. Assume 92-230 office days a year (2-5 days a week
    // x 46 weeks) and 2-3 kitchen visits a day = 184-690 visits. Finding it clean but still full on
    // roughly 3-7% of visits gives about 6-48; range 5-50. The encounter rate is an estimate; the 25%
    // and the kitchen-use figure are sourced.
    quips: [
      '{x:time|times} you took one clean mug out and left the rest to fate.',
      "Nobody knows where the big plates go. That's why it's still full.",
      'It got emptied eventually. By the same person as always.',
    ],
  },
  {
    id: 'mug-soaking',
    since: 4,
    topic: 'kitchen',
    tags: ['coffee', 'office'],
    subject: 'mug',
    lead: 'Your mug sat in the sink “to soak”',
    label: ['time', 'times'],
    short: 'mugs left in the sink “to soak”',
    min: 3,
    max: 80,
    scale: 'log',
    x: { fractionOf: [0.1, 0.4] },
    // research: instantprint 2024 (n=1,000 UK employees): 14% leave dirty mugs, spoons and dishes in the sink;
    // only 32% wash their mug after every drink, 44% daily, 10% a few times a week. SMC Premier 2019
    // (n>5,000 UK office workers): 25% never clean the mugs before making a round, 36% just rinse to
    // avoid the communal sponge. Tetley 2015 (about 2,000 workers): about 4 cups a day. 4 drinks x
    // 92-230 office days (2-5 days x 46 weeks) = 368-920 office drinks a year; leaving the mug to soak
    // after 1-9% of them gives about 4-83; range 3-80. The 1-9% rate is an estimate.
    quips: [
      "{x:time|times} it was washed when you came back. You'll never know who. They'll never forget.",
      'It soaked until Thursday. The tea ring did not budge.',
      'Soaking is washing up, but with patience.',
    ],
  },
  {
    id: 'fridge-clearout-email',
    since: 4,
    topic: 'kitchen',
    tags: ['office', 'email'],
    subject: 'fridge',
    lead: 'The “fridge will be cleared on Friday” email arrived',
    label: ['time', 'times'],
    short: '“fridge will be cleared on Friday” emails',
    min: 6,
    max: 46,
    x: { min: 1, max: 5 },
    // research: Estimate. Clear-out emails go out every 1 to 8 weeks depending on the office: 46 working weeks /
    // 8 = about 6, 46 / 1 = 46; range 6-46. The email arrives whether or not you are in that day.
    // Context: instantprint 2024 (n=1,000): one in seven have left food in the work fridge for far too
    // long. Miele/Sapio 2018 (n=500): 76% would hang a sign in the kitchen. No survey counts clear-out
    // emails directly.
    quips: [
      'Each one had more exclamation marks than the last.',
      'The unlabelled jar at the back has survived every one of them.',
      '{x:time|times} you ran to the kitchen to rescue a yoghurt.',
      'Nobody has ever seen the fridge being cleared. It just feels lighter on Mondays.',
    ],
  },
  {
    id: 'room-ghost-bookings',
    since: 4,
    topic: 'room-booking',
    tags: ['meetings', 'office', 'manager'],
    subject: 'meeting-room',
    lead: 'You booked a meeting room and never turned up',
    label: ['time', 'times'],
    short: 'rooms you booked and never used',
    min: 8,
    max: 50,
    x: { fractionOf: [0.3, 0.7] },
    // research: Sensor-vs-calendar studies put ghost bookings at roughly 25-37% of room reservations: Density
    // found more than 25% of 783 booked meetings ghosted across two offices of one customer (sensors in
    // every meeting room compared with calendar bookings); VergeSense (16 May 2023, data from 75M+ sq
    // ft of enterprise space) found a 37% global average (32% Americas, 37% EMEA, 56% APAC).
    // Assumption: a person books 1-3 rooms a week x 46 working weeks = 46-138 bookings, x 25-37% ghost
    // rate = 11.5-51. Range 8-50 (lower end trimmed for people who rarely book). Vendor data, so treat
    // as indicative.
    quips: [
      '{x} of them were a weekly sync that ended months ago. The room still waits for it.',
      'Someone peered through the glass at an empty room with your name on it. Every time.',
      'The meeting moved to a video call. The room was never told.',
    ],
  },
  {
    id: 'room-no-signal',
    since: 4,
    topic: 'room-kit',
    tags: ['office', 'meetings'],
    subject: 'room-screen',
    lead: 'The meeting room screen said “No signal” for',
    label: 'minutes',
    short: 'minutes of “No signal”',
    min: 60,
    max: 600,
    x: { min: 2, max: 15 },
    // research: Owl Labs (UK, n=2,000 full-time office workers, published 31 March 2026, via IT Brief): 79% lose
    // time to technical difficulties in hybrid meetings (83% of full-time office workers vs 77% of
    // hybrid workers), with an average 6.5-minute delay per meeting while systems are set up.
    // Barco/Circle Research US report (782 of nearly 3,000 white-collar workers surveyed): 12% of each
    // 45-minute meeting is spent setting up or connecting technology, about 5.4 min; at 11 meetings a
    // week that is 59 min/week. Neither breaks out the screen, so assume 1.5-3 min of that setup is
    // spent staring at 'No signal', in 1-4 in-room meetings a week x 46 weeks = 46-184 meetings, giving
    // 69-552 min. Range 60-600 (lower end trimmed).
    quips: [
      "That's {hours:hour|hours}. Then someone pressed 'Input' once and it just worked.",
      'The remote had no batteries. The remote never has batteries.',
      '{x:time|times} you gave up and everyone huddled round your laptop instead.',
      "Unplug, count to three, plug back in. The whole room watched. It's a ritual now.",
    ],
  },
  {
    id: 'room-temperature-debate',
    since: 4,
    topic: 'temperature',
    tags: ['office', 'meetings'],
    subject: 'temperature',
    lead: 'Debating the room temperature took up',
    label: 'minutes of your meetings',
    short: 'minutes of thermostat talk',
    min: 20,
    max: 360,
    x: { min: 2, max: 20 },
    // research: MOO report (UK, 2019, via Workplace Insight; sample size not given on the page): 34% say they can
    // spend up to 10 minutes discussing and adjusting a meeting room's temperature before they are
    // ready to start. Parkinson et al. 2021 (Scientific Reports; two large US office datasets):
    // uncomfortable office temperatures are more likely to be cold than hot regardless of season.
    // Assumption: 1-4 in-room meetings a week x 46 weeks = 46-184 meetings, averaging 0.5-2 minutes of
    // temperature talk each (usually a passing remark, occasionally the full 10) = 23-368 min. Range
    // 20-360.
    quips: [
      'Someone turned it up. Someone else turned it down. The meeting was about alignment.',
      'Nobody knows what the dial on the wall controls. You turned it anyway, with confidence.',
      'You kept your coat on in {x:meeting|meetings}. Nobody asked. Everybody understood.',
      "The verdict was always 'a bit chilly'. The controls are on another floor.",
    ],
  },
  {
    id: 'dry-markers',
    since: 4,
    topic: 'room-kit',
    tags: ['office', 'meetings'],
    subject: 'whiteboard-marker',
    lead: 'The whiteboard marker you grabbed was dried out',
    label: ['time', 'times'],
    short: 'times you grabbed a dried-out whiteboard marker',
    min: 5,
    max: 80,
    x: { fractionOf: [0.5, 0.9] },
    // research: Estimate: no survey measures this, and anecdotes (retail reviews) are not used. Assume a
    // whiteboard session 1-4 times a month x 11 working months = 11-44 sessions, picking up 0.5-2 dead
    // markers on average before one works = 5.5-88. Range 5-80, kept modest.
    quips: [
      'You put {x} of them back in the tray for the next person to discover.',
      'The only one that worked was permanent. The whiteboard still remembers.',
      'Your best diagram of the year was invisible from the second row.',
      "Each room has four markers and, between them, one marker's worth of ink.",
    ],
  },
  {
    id: 'room-squatters',
    since: 4,
    topic: 'room-booking',
    tags: ['office', 'meetings'],
    subject: 'meeting-room',
    lead: 'Someone was already in the room you had booked',
    label: ['time', 'times'],
    short: 'times your booked room was already taken',
    min: 5,
    max: 60,
    x: { fractionOf: [0.2, 0.5] },
    // research: Estimate. Overrun context: a Gartner Peer Community poll (n=597) found 58% say a 25-minute
    // virtual meeting runs long often (47%) or every time (11%). Figures as recorded by the writer from
    // search results; the poll page returns 403 to automated fetches and could not be re-verified.
    // Assumption: 1-4 in-room meetings a week x 46 weeks = 46-184; the previous meeting or an unbooked
    // squatter is still in the room 10-35% of the time = 4.6-64. Range 5-60. No study measures
    // squatting directly.
    quips: [
      "They were 'just wrapping up'. They wrapped up for a further twelve minutes.",
      "One polite tap on the glass. One raised finger: 'two minutes'. It was never two.",
      '{x:time|times} it was one person on a call who never looked up. You found another room.',
      'You checked the booking on your phone three times, as if that would move them.',
    ],
  },
  {
    id: 'in-today',
    since: 4,
    topic: 'rto',
    tags: ['office', 'commute'],
    lead: "You greeted colleagues with “Oh, you're in today?”",
    label: ['time', 'times'],
    short: "times you said “Oh, you're in today?”",
    min: 15,
    max: 300,
    scale: 'log',
    x: { fractionOf: [0.1, 0.4] },
    // research: Estimate. No survey counts the phrase itself. Office days: Gallup Q2 2025 (random sample of
    // 17,660 US workers) has hybrid workers in the office about 2.3 days a week, x 46 weeks = about 106
    // days. Who is in changes daily: a NY Fed study reported by Facilities Dive (September survey,
    // 1,835 US full-time workers) found that on in-office days 7 in 10 workers still had at least one
    // teammate absent, and teams were missing about a third of their members at a time. Assumed 0.3-2
    // such greetings per office day: 0.3 x 50 days = 15; 2 x 150 days = 300.
    quips: [
      "They were. They'd been sitting two desks behind you since nine.",
      "They said 'just today'. Everyone is only ever in just today.",
      '{x:time|times} they said it to you first. You both laughed. Nobody knew why.',
    ],
  },
  {
    id: 'commute-delay-minutes',
    since: 4,
    topic: 'commute',
    tags: ['commute', 'office'],
    lead: 'Delays added',
    label: 'minutes to your commute',
    short: 'minutes of commute delays',
    min: 300,
    max: 3000,
    x: { min: 5, max: 60 },
    // research: INRIX 2025 Global Traffic Scorecard: the typical driver lost 49 h to congestion in the US (=
    // 2,940 min), 59 h in the UK (= 3,540 min) and 47 h in Germany (= 2,820 min). These are peak-period
    // figures that assume daily driving. A hybrid worker in 2.3 days/week (Gallup 2025) gets ~46% of
    // that, ~1,300-1,600 min; a fully on-site driver ~2,800-3,500. Rail: Which? counted 3.93 million
    // hours lost to significant (29+ min) delays across 8.1 million UK journeys in 2018 (~29 min each).
    // WWF/Opinion Matters poll (2017, n~3,000): 47% of commuters had at least one weather-delayed day a
    // month, ~13% had 3-5. Low: 1 delay a month x 11 months x ~27 min = ~300. High: a daily driver at
    // the national average = ~3,000. {x} running-late texts: 1-5 delayed days a month x 11 months =
    // 11-55 -> 5-60.
    quips: [
      "You texted 'running ten minutes late' {x:time|times}. It was never ten.",
      'The announcement promised a short delay. It never said short compared to what.',
      "That's {hours} hours. The meeting you rushed for started late anyway.",
      'The map said eight minutes away. It kept saying so for half an hour.',
    ],
  },
  {
    id: 'commute-emails',
    since: 4,
    topic: 'commute',
    tags: ['commute', 'email'],
    lead: 'You answered',
    label: 'work emails before you reached your desk',
    short: 'emails sent in transit',
    min: 30,
    max: 600,
    scale: 'log',
    x: { min: 5, max: 30 },
    // research: UWE study (Juliet Jain, 2018, reported by Fortune): 54% of train commuters regularly use onboard
    // Wi-Fi to deal with work email, and the researchers argue it should count as work. No study
    // measures emails per trip, so the count is an estimate. The label covers the trip in only, so
    // count mornings: 106 (hybrid, 2.3 days/week x 46 weeks, Gallup 2025) to ~230 (fully on-site). Low:
    // 1 email on ~28% of 106 mornings = ~30. High: ~2.6 emails on each of 230 mornings, or ~5.5 on each
    // of 106 = ~600. Meant for public-transport commuters, not drivers.
    quips: [
      "{x} of them ended 'Sent from my phone, please excuse typos'. There were typos.",
      'The signal dropped in a tunnel. It sent anyway, twice.',
      "By the time you sat down, you'd already had the day's first disagreement.",
    ],
  },
  {
    id: 'forgot-attachment',
    since: 4,
    topic: 'email-habits',
    tags: ['email', 'general'],
    subject: 'attachment',
    lead: 'You wrote “please find attached” and attached nothing',
    label: ['time', 'times'],
    short: 'times you forgot the attachment',
    min: 4,
    max: 40,
    x: { fractionOf: [0.1, 0.4] },
    // research: Intermedia press release (1 Oct 2007; survey of more than 1,000 office workers at small and
    // mid-sized businesses using its hosted email): 60% of office workers and 50% of senior managers
    // admit to 'regularly' sending emails without the promised attachments, then resending moments
    // later. Grammarly, Inbox Insecurity (fieldwork 29 Jul to 15 Aug 2019, more than 3,400 members of
    // Grammarly's own community): 63% have pressed send on an incomplete email. Neither gives a
    // frequency, so this is an estimate: reading 'regularly' as once a fortnight to once a week gives
    // 0.5-1/week x 46 working weeks = 23-46; an occasional offender (about every other month) does
    // about 5. Range 4-40.
    quips: [
      "Your mail app asked if you'd forgotten something. You clicked 'send anyway'.",
      "{x:time|times} they replied 'I think you forgot something' before you noticed.",
      "The resend said 'now with attachment!' It was the wrong file.",
      'You described the attachment in loving detail. Nobody has ever seen it.',
    ],
  },
  {
    id: 'just-bumping',
    since: 4,
    topic: 'email-habits',
    tags: ['email', 'general'],
    subject: 'follow-up',
    lead: 'You typed “just bumping this”',
    label: ['time', 'times'],
    short: 'times you typed “just bumping this”',
    min: 10,
    max: 150,
    x: { fractionOf: [0.1, 0.3] },
    // research: Boomerang (blog, Jan 2017): average response rate 47.5% across 350,000+ threads from the public
    // mailing-list archives of 20+ online communities (not workplace email), so roughly half get no
    // reply (quip 3). Kooti et al. 2015 (2 million users, 16 billion emails): users reply to about a
    // quarter of emails on light days and about 5% or less on heavy days (about 100 received); median
    // reply time 47 minutes. Slack study fielded by 72 Point and OnePoll (Fox News, 13 Oct 2023,
    // n=8,000 US and UK small-business employees): 112 emails drafted per week. How often people chase
    // their own emails is not measured, so this is an estimate: assume 1-3% of sent emails get a 'just
    // bumping this'. Low: 25 emails/week x 46 weeks x 1% = 11.5. High: 112 x 46 x 3% = 155. Range
    // 10-150.
    quips: [
      'Each bump got politer. By the fourth, there was a smiley face.',
      '{x} of them got a reply within a minute. They had been read on day one.',
      'The reply finally came the day after you sorted it out yourself.',
    ],
  },
  {
    id: 'scheduled-early',
    since: 4,
    topic: 'email-habits',
    tags: ['email'],
    subject: 'scheduled-email',
    lead: 'Your mail app sent',
    label: 'scheduled emails while you were asleep',
    short: 'emails sent while asleep',
    min: 2,
    max: 50,
    scale: 'log',
    x: { fractionOf: [0.1, 0.5] },
    // research: Emailtooltester survey (data collected October 2023 via an online panel; n=1,043 US adults who
    // work or worked in an office environment in the last 12 months, remote, hybrid or in-person):
    // 23.7% admit to scheduling a work email to seem like they were working later or earlier than they
    // were (quip 4); 19.8% changed the timestamp on an email chain. There is no frequency data, so this
    // is an estimate: from a couple a year for the occasional user to about one a week for the habitual
    // one (1 x 46 working weeks = 46). Range 2-50.
    quips: [
      'Your reputation as a morning person is entirely software.',
      '{x} of them got a reply before you woke up. Also scheduled.',
      'One went out at 3 a.m. by mistake. Your manager now worries about you.',
    ],
  },
  {
    id: 'thumbs-up-replies',
    since: 4,
    topic: 'chat-habits',
    tags: ['chat', 'general'],
    lead: 'You replied with just a thumbs-up',
    label: ['time', 'times'],
    short: 'times you replied with just a thumbs-up',
    min: 20,
    max: 1000,
    scale: 'log',
    x: { fractionOf: [0.05, 0.2] },
    // research: Low end: Cultivate's 2020 study of Slack data from 4 enterprises (180 days, 83,000+ messages,
    // 101,000+ emoji reactions) found 71.2% of users used fewer than 10 emoji in 180 days and 50.7%
    // fewer than 5, and thumbs-up was the most-used at 30% (base not defined in the article). So light
    // reactors give only a few dozen a year; 20 thumbs-up-only replies is the floor for someone who
    // uses reactions at all. High end: Microsoft Work Trend Index telemetry (to 15 Feb 2025) says the
    // average worker receives 153 chat messages per weekday. 153 x 230 working days = about 35,000 a
    // year; a lone thumbs-up as the whole reply on about 3% of them (assumption) = about 1,050.
    // Supporting: Censuswide/Mailsuite 2024 (n=2,013 US office workers) found thumbs-up is the only
    // emoji used by more than half (54%) in work email. Range 20-1,000.
    quips: [
      "It meant yes, seen, agreed or 'please stop'. Only you know which.",
      '{x} of them answered an either-or question. Nobody knows which one you picked.',
      "Somebody read it as passive-aggressive. You meant 'got it'. Mostly.",
    ],
  },
  {
    id: 'lonely-hi',
    since: 4,
    topic: 'chat-habits',
    tags: ['chat', 'general'],
    lead: 'You got a bare “Hi” and waited for the rest',
    label: ['time', 'times'],
    short: 'messages that just said “Hi”',
    min: 30,
    max: 200,
    x: { fractionOf: [0.1, 0.3] },
    // research: Estimate. No study counts contextless greetings per person. Context: Preply (n=1,207 US full-time
    // workers, June 10-12, 2022) found 61% felt nervous receiving a bare 'Hi [name]' from their boss,
    // and 73% name saying hello before diving into work as a chat etiquette rule, so greetings are
    // common. With 153 chat messages received per weekday (Microsoft 2025), 1-4 greetings a week with
    // the actual message delayed x 46 working weeks = 46-184. Widened to 30-200 for quiet and busy
    // teams. The habit has a name, 'hey hanging' (Yahoo News; no figures given).
    quips: [
      "You replied 'Hi!' and the standoff began.",
      "{x:time|times} the rest of the message was 'never mind, sorted it'.",
      'In the silence, you rehearsed three conversations. None of them happened.',
    ],
  },
  {
    id: 'busy-ignored',
    since: 4,
    topic: 'chat',
    tags: ['chat', 'general'],
    lead: 'Your “Busy” status was politely ignored',
    label: ['time', 'times'],
    short: 'messages that ignored your “Busy” status',
    min: 50,
    max: 400,
    x: { fractionOf: [0.3, 0.7] },
    // research: Estimate. Preply 2022 (n=1,207 US full-time workers): 53% message a coworker who has a busy or
    // away status, and 29% check coworkers' chat status. Atlassian (almost 1,300 team chat users): 77%
    // receive a chat message at least several times an hour. Assuming 2-8 messages a week arrive while
    // set to busy x 46 working weeks = 92-368. Widened to 50-400.
    quips: [
      "{x} of them began 'I know you're busy, but'.",
      "You set it to 'Focusing'. Three people asked what you were focusing on.",
      "Your status said 'Busy'. Your four-second reply said otherwise.",
    ],
  },
  {
    id: 'frozen-face',
    since: 4,
    topic: 'freeze',
    tags: ['video', 'meetings'],
    lead: 'Your face froze mid-sentence',
    label: ['time', 'times'],
    short: 'times your video froze mid-sentence',
    min: 8,
    max: 60,
    x: { fractionOf: [0.1, 0.3] },
    // research: Virgin Media-commissioned poll of 2,000 adults (reported Jan 2021): people averaged five video
    // calls a week; nearly a quarter of calls froze, 15% cut out altogether and a fifth had delays.
    // High end: 5 calls/week x 46 working weeks x 25% = 57.5, so ~60. Low end allows for better
    // connections today and fewer calls: 2 calls/week x 46 x 10% = 9.2, so ~8. Not every freeze lands
    // while you are talking, but a bad call usually freezes more than once, so one mid-sentence freeze
    // per bad call is a fair middle. Pandemic-era home Wi-Fi data, so the range stays modest.
    quips: [
      'Everyone waited politely, unsure whether you were frozen or just thinking very hard.',
      'You kept talking for a full minute. When you came back, they were on the next agenda item.',
      "{x:time|times} it froze right on 'and the key point is'.",
    ],
  },
  {
    id: 'side-chat',
    since: 4,
    topic: 'side-chat',
    tags: ['video', 'chat', 'meetings'],
    lead: 'You sent',
    label: 'private messages about the meeting, during the meeting',
    short: 'side-chat messages mid-call',
    min: 40,
    max: 600,
    x: { min: 1, max: 6 },
    // research: No survey counts private side messages per person, so: estimate. Assumption: 5-15 video
    // meetings/week x 46 weeks = 230-690 meetings; a side chat runs in 20-50% of them (46-345 meetings)
    // at 1-2 messages each = ~46-690, rounded to 40-600. Context: Microsoft Research (849 employee
    // diaries + 149-person survey, 2020) found 85.7% call parallel chat in meetings a net positive.
    // Microsoft's 2025 Work Trend Index reports 153 chat messages received per weekday, so a few side
    // messages per meeting is a small slice.
    quips: [
      'The meeting happened on the call. The real meeting happened in the side chat.',
      '{x:time|times} you nearly sent one to the meeting chat. Your heart still remembers.',
      "Most of them said 'are we still on point one?' We were. We always are.",
    ],
  },
  {
    id: 'auto-dates',
    since: 4,
    topic: 'spreadsheets',
    tags: ['spreadsheets'],
    subject: 'spreadsheet',
    lead: 'The spreadsheet turned',
    label: 'of your numbers and codes into dates',
    short: 'codes turned into dates',
    min: 10,
    max: 150,
    x: { fractionOf: [0.1, 0.4] },
    // research: No per-person count exists, so the range is an estimate. Context: Ziemann et al. 2016 (Genome
    // Biology) found about one-fifth of papers with supplementary spreadsheet gene lists had gene names
    // auto-converted to dates or numbers. Abeysooriya et al. 2021 (PLoS Comp Biol) found 30.9%
    // (3,436/11,117 articles with supplementary spreadsheet gene lists, PubMed Central 2014-2020),
    // including names converted to five-digit internal date numbers. The gene naming committee changed
    // 27 gene symbols in about a year (reported Aug 2020; SEPT1 to SEPTIN1, MARCH1 to MARCHF1) for this
    // reason. Estimate: light users 1-3 conversions a month x 11 months = about 10-35; people who
    // import CSVs or code lists often, up to 3 a week x 46 weeks = about 140. Range 10-150.
    quips: [
      'Scientists renamed 27 human genes to stop this. You just typed an apostrophe first.',
      "You switched the column to text. Now they're five-digit numbers. Progress.",
      '{x:of them was a product code. It has|of them were product codes. Each one has} a birthday now.',
      'You typed it again. It became a date again. Neither of you backed down.',
    ],
  },
  {
    id: 'slide-nudge-minutes',
    since: 4,
    topic: 'slides',
    tags: ['slides'],
    subject: 'deck',
    lead: 'You spent',
    label: 'minutes lining up boxes on slides',
    short: 'minutes aligning boxes',
    min: 150,
    max: 1400,
    // research: Empower/Nielsen PowerPoint study (online survey, May 2020, n=1,102 employees who spend at least
    // half their time on computers, at companies headquartered in Germany and the US): 7 h/week in
    // PowerPoint, of which 37% goes on formatting, which the study puts at 2.6 h per week (colours,
    // fonts, charts, slide design). 2.6 h x 60 = 156 min/week x 46 working weeks = about 7,200 min/year
    // of formatting for a typical user. Assume only 2-20% of that is nudging and aligning objects:
    // 7,200 x 0.02 = 144, 7,200 x 0.20 = 1,440. Range 150-1,400. The 2025 Kantar study for the same
    // vendor (about 1,000 US office workers) gives 6.5 h/week in PowerPoint and says 73% struggle with
    // visual design, so the order of magnitude holds. Note: both studies are commissioned by a
    // presentation-software vendor.
    quips: [
      "That's {hours} hours. The audience looked at those boxes for about nine seconds.",
      'They were already aligned. You checked again, one arrow key at a time.',
      'Then someone added one more box and the whole row moved a pixel.',
    ],
  },
  {
    id: 'font-shrink',
    since: 4,
    topic: 'slides',
    tags: ['slides'],
    subject: 'deck',
    lead: 'You shrank the font to fit one more bullet',
    label: ['time', 'times'],
    short: 'times you shrank the font to fit one more bullet',
    min: 15,
    max: 280,
    x: { fractionOf: [0.1, 0.3] },
    // research: Empower/Nielsen study (May 2020, n=1,102): employees create on average 12 presentations a month
    // (8 for non-managers, 16 for managers, 17 for directors) = 96-144 decks/year for regular users;
    // occasional deck builders assumed about 15/year. Assume 1-2 shrink-to-fit moments per deck: 15 x 1
    // = 15, 144 x 2 = 288. Range 15-280. Audience side (quip): Dave Paradi's 2011 Annoying PowerPoint
    // survey found 48.1% name fonts too small to read as one of their top annoyances. The per-deck
    // shrink rate is an assumption, so this is an estimate.
    quips: [
      'The back row gave up at slide three. The front row is squinting politely.',
      'The template said 24 point. The template had never met this much content.',
      "{x:time|times} it still didn't fit. The last bullet now lives below the slide.",
    ],
  },
  {
    id: 'skip-this-slide',
    since: 4,
    topic: 'presenting',
    tags: ['slides', 'meetings'],
    subject: 'presenting',
    lead: "You said “I'll just skip this slide”",
    label: ['time', 'times'],
    short: "times you said “I'll just skip this slide”",
    min: 10,
    max: 120,
    x: { fractionOf: [0.1, 0.3] },
    // research: Indezine business presentation survey (internet poll, March-May 2004, n=750): nearly half believe
    // their presentations run at least 20% longer than they should, mostly blamed on too many slides;
    // about half use 20-30 slides for a 30-minute talk; 61% expected to give 1-30 presentations that
    // year. Assume the reader presents 10-40 times a year and skips 1-3 slides per talk: 10 x 1 = 10,
    // 40 x 3 = 120. Range 10-120. No survey measures skipped slides directly, so the skip rate is an
    // estimate.
    quips: [
      'It was the one that took you all afternoon.',
      'Someone asked about it in the Q&A. Someone always does.',
      '{x:time|times} you skipped it, then went back to it anyway.',
    ],
  },
  {
    id: 'notes-on-big-screen',
    since: 4,
    topic: 'presenting',
    tags: ['slides', 'meetings', 'office'],
    subject: 'presenting',
    lead: 'Your speaker notes appeared on the big screen',
    label: ['time', 'times'],
    short: ['time your speaker notes were on the big screen', 'times your speaker notes were on the big screen'],
    min: 1,
    max: 12,
    x: { fractionOf: [0.5, 1] },
    // research: Mersive survey (reported May 2016, nearly 500 business professionals): 41% had technical
    // difficulties sharing to a display in over half of the meetings they attended; about 6 minutes of
    // a typical 70-minute meeting go on connecting the presenter's computer and getting started. Assume
    // 10-40 presentations a year from a connected laptop, with presenter view landing on the wrong
    // screen 5-30% of the time: 10 x 0.05 = 0.5, 40 x 0.30 = 12. Range 1-12. The presenter-view rate
    // itself is an estimate; no survey isolates it.
    quips: [
      "The notes said 'pause for laughter'. The room read it before you got there.",
      'You saw the plain slide. The room saw your notes, your timer and the next slide.',
      'Nobody minded. The notes were better than the slides.',
      '{x:time|times} you fixed it by swapping displays. Nobody knows how, least of all you.',
    ],
  },
  {
    id: 'update-snooze',
    since: 4,
    topic: 'it',
    tags: ['general'],
    subject: 'update',
    lead: 'You clicked “Remind me later” on updates',
    label: ['time', 'times'],
    short: 'updates postponed with “Remind me later”',
    min: 20,
    max: 150,
    x: { fractionOf: [0.05, 0.2] },
    // research: How common it is: Kaspersky/Savanta online survey, April 2021, n=15,000+ (press release 24 May
    // 2021). 50% press 'remind me later'. Of those who decline to update straight away, 41% go back to
    // it the same day and 19% wait several days. 11% have put off an update for more than a few months.
    // 21% have pretended a device was updating to skip a call or meeting, 35% have been late to a call
    // because of updates, and 37% have lost unsaved work or data when an update restarted their work
    // device. Standley Systems/Pollfish, 28 Feb 2026, n=500 desk workers: 36% name updates or restarts
    // at bad times as a common problem, and 40% say updates and restarts cause the most waiting. How
    // often: no per-person count of snoozes exists. OS vendors ship about one cumulative update a
    // month, so 12 cycles a year. On managed devices users can put off a restart for at most 24 hours
    // by default (verified). I assumed 2–6 snoozes per cycle × 12 = 24–72, plus 0–80 snoozes on app and
    // browser updates, for a total of 20–150. The per-cycle snooze count is my assumption, so this is
    // an estimate.
    quips: [
      'Later turned out to be the middle of your biggest presentation.',
      '{x:time|times} it stopped asking and restarted anyway, mid-sentence.',
      'It promised a few minutes. It took the rest of your morning.',
    ],
  },
  {
    id: 'vpn-drops',
    since: 4,
    topic: 'it',
    tags: ['home'],
    subject: 'vpn',
    lead: 'The VPN dropped you',
    label: ['time', 'times'],
    short: 'times the VPN dropped you',
    min: 10,
    max: 150,
    x: { fractionOf: [0.1, 0.25] },
    // research: No per-person count of VPN drops exists. Standley Systems/Pollfish, 28 Feb 2026, n=500 desk
    // workers (verified): 43% name Wi-Fi or network connectivity as a common tech problem, and 16% say
    // a more stable network would help most. The earlier Juniper survey (80% interrupted 2–3 times a
    // day) could not be verified, because its blog URL now redirects to an unrelated community front
    // page, so I dropped it. Estimate: 0.25–3 VPN drops per week × 46 working weeks ≈ 12–140, rounded
    // to 10–150. The range is modest because many office days use no VPN at all; people who work from
    // home a lot sit at the top. This is an estimate.
    quips: [
      'Always mid-upload. Never once during the all-hands.',
      '{x:time|times} it dropped while you were sharing your screen. You came back to a new agenda.',
      'You can reconnect with your eyes closed now. Some mornings you do.',
      'It reconnected every time. The file you were saving did not.',
    ],
  },
  {
    id: 'off-and-on',
    since: 4,
    topic: 'it',
    tags: ['general'],
    lead: 'You fixed',
    label: 'things by turning them off and on again',
    short: 'off-and-on fixes',
    min: 40,
    max: 250,
    x: { fractionOf: [0.1, 0.4] },
    // research: How often problems happen, two verified sources. Nexthink telemetry (20M+ endpoints, 474
    // organisations, HRreview 30 Sept 2025) shows 14 negative digital events per employee per week, so
    // 14 × 46 weeks ≈ 644 a year. Standley Systems/Pollfish (28 Feb 2026, n=500) found 85% hit at least
    // one tech slowdown per workday, 29% three or more, and 58% try to fix it themselves first. The
    // restart habit: Richmond Systems via ITPro (May 2007, n=250 office workers) found 70% try to fix
    // problems without IT, and over half simply restart, up to five times before calling IT. How often
    // a restart works: a Gadget Helpline figure (274 of 1,000 reboots fixed the problem, 27.4%)
    // appeared only in search snippets. Its page returns 410, so I treat it as an assumption, not a
    // source. Low end: 1 issue per workday × ~200 days × ~20% fixed by a restart ≈ 40. High end: 644 ×
    // ~27% ≈ 176, rounded up to 250 because restarting apps counts as well as devices. The fix rate is
    // unverified, so this is an estimate.
    quips: [
      "You never found out what was wrong. You've made peace with that.",
      '{x} of them were the video call app. It is always the video call app.',
      'The one time you called IT, it worked the moment they looked at it.',
    ],
  },
  {
    id: 'headset-wrong-device',
    since: 4,
    topic: 'devices',
    tags: ['video', 'meetings'],
    subject: 'headset',
    lead: 'Your headset connected to the wrong device',
    label: ['time', 'times'],
    short: 'times your headset picked the wrong device',
    min: 10,
    max: 80,
    x: { fractionOf: [0.2, 0.5] },
    // research: Owl Labs State of Hybrid Work 2025 (n=2,000 US full-time knowledge workers, verified) reports an
    // average of 5 online or hybrid meetings a week. In-office workers spend about 6 minutes getting
    // each meeting started. 77% have lost time to meetings that started late because of tech problems,
    // and 67% have given up trying to set up video tech. The page does not mention audio devices
    // specifically. Arithmetic: 5 meetings × 46 weeks ≈ 230 calls a year. I assumed an audio-device
    // mix-up in 5–35% of them, which gives ≈12–80, rounded to 10–80. The per-meeting share is my
    // assumption, so this is an estimate.
    quips: [
      'It chose your phone. Your phone was in the kitchen.',
      { text: '{x:time|times} the call came out of the laptop speakers instead. The whole household attended.', tags: ['home'] },
      'It connected perfectly the moment the meeting ended.',
      'It remembers eleven devices. It picks the wrong one with total confidence.',
    ],
  },
  {
    id: 'phishing-sim-caught',
    since: 4,
    topic: 'phishing',
    tags: ['general', 'email'],
    lead: "Your IT team's fake phishing emails caught you",
    label: ['time', 'times'],
    short: ['fake phishing email from IT clicked', 'fake phishing emails from IT clicked'],
    min: 1,
    max: 4,
    // research: Click rate per simulation: KnowBe4 2025 benchmark (67.7M simulations, 14.5M users, 62.4k orgs)
    // gives a 33.1% baseline phish-prone rate, falling to 4.1% after 12 months of training; Fortra's
    // 2025 benchmark (about 14M recipients) reportedly found 5.42% (page returned 403, not verified).
    // Cadence: KnowBe4 says at least monthly, with weekly simulations as the sweet spot; Proofpoint
    // recommends every four to six weeks; Pistachio's 2026 report (648 orgs) observed only 2.6
    // simulations per person at three months and 3.5 at six months, so about 7 a year in practice.
    // About 6-12 simulations a year x 4.1%-33.1% = 0.25-4.0 clicks. Floor of 1 because the joke needs
    // one, cap 4.
    quips: [
      'Real scammers never got you. Your own IT team did.',
      'The follow-up training took longer than the scam would have.',
      'Each time, a cartoon fish explained what went wrong. It seemed disappointed.',
      "The bait was 'Updated holiday policy'. IT knows you too well.",
    ],
  },
  {
    id: 'reported-real-emails',
    since: 4,
    topic: 'phishing',
    tags: ['email', 'general'],
    lead: 'You reported',
    label: 'perfectly real emails as phishing',
    short: 'real emails flagged as phishing',
    min: 2,
    max: 25,
    x: { fractionOf: [0.1, 0.4] },
    // research: Share of user reports that are harmless: Proofpoint (Nov 2021, millions of reported messages,
    // thousands of orgs) found only 31.0% of reports malicious or suspicious (33.1% counting spam), so
    // about two thirds are not dangerous; Area 1 (2021) found more than 92.1% of user-submitted phish
    // were benign, spam or bulk; F-Secure telemetry reportedly put false positives at about two thirds
    // (SC World page returned 403, not verified). No source gives reports per person, so volume is an
    // estimate: an alert employee reports about 3-30 emails a year. 3 x 0.67 = 2; 30 x 0.85 = 25. Range
    // 2-25.
    quips: [
      '{x:of them was|of them were} from IT, announcing the next phishing training.',
      'Security thanked you every time. The thank-you email looked suspicious, so you reported that too.',
      'The quarterly newsletter has now been reported more often than any actual scam.',
    ],
  },
  {
    id: 'read-and-understood',
    since: 4,
    topic: 'policies',
    tags: ['general'],
    subject: 'policy',
    lead: 'You ticked “I have read and understood”',
    label: ['time', 'times'],
    short: 'times you ticked “I have read and understood”',
    min: 5,
    max: 40,
    x: { fractionOf: [0.05, 0.4] },
    // research: Behaviour: Adobe new-hire survey (n=1,006 US employees who started a job in the last two years)
    // found 41% signed or acknowledged an onboarding document without fully reading it; new hires
    // received about 13 onboarding documents on average, 30+ for the top 10%. Clutch survey (n=1,000
    // full-time employees): 47% formally acknowledge their company's cybersecurity policy. No source
    // counts acknowledgements per year, so the count is an estimate: annual policy attestations,
    // end-of-module sign-offs and tool terms, about 5-40 a year (newbies at the top end).
    quips: [
      'You read {x} of them. Understood is a strong word.',
      'The policy was 38 pages long. The checkbox was very easy to find.',
      'Somewhere in paragraph 14 you agreed to something. Nobody will ever know what.',
    ],
  },
  {
    id: 'prove-identity',
    since: 4,
    topic: 'tools',
    tags: ['general'],
    lead: 'Computers asked you to prove you were you',
    label: ['time', 'times'],
    short: 'times a computer asked you to prove you are you',
    min: 1000,
    max: 2800,
    x: { fractionOf: [0.005, 0.02] },
    // research: EMA research report 'The Rise of Low-Friction Access' (Nov 2022; two surveys of at least 100
    // respondents each, nearly all North American, 5% margin of error): business users report
    // authenticating roughly eight times a day, from about 5 a day (engineers, customer service) to
    // about 12 a day (sales), higher for people who unlock screens often. 5 x 210 working days = 1,050;
    // 12 x 230 = 2,760. Range 1,000-2,800. Code expiries in quip 1 are an estimate at 0.5-2% of
    // sign-ins (5-56 a year). Different behaviour from the existing password-resets stat.
    quips: [
      '{x:time|times} the code expired while you were looking for your phone.',
      'It believed you every time. Then asked again after lunch.',
      'Your phone approved more of your requests than anyone else did all year.',
      "Most Monday mornings, you weren't entirely convinced either.",
    ],
  },
  {
    id: 'self-review-recycled',
    since: 4,
    topic: 'performance-review',
    tags: ['general'],
    subject: 'self-assessment',
    lead: 'Your self-assessment was',
    label: "copied from last year's",
    short: 'of your self-assessment copied from last year',
    min: 10,
    max: 70,
    format: 'percent',
    // research: Estimate: no survey measures how much self-review text is reused, so the range is kept modest at
    // 10-70%. Context from Kickresume (anonymous online survey of its database, n=1,365 workers
    // worldwide, Nov 2025, published 9 Dec 2025): 41% frame weaknesses as growth opportunities, 32%
    // worry about not selling themselves enough, 54% talk to someone before submitting, 18% keep
    // second-guessing what they wrote. The source says nothing about copying earlier reviews.
    quips: [
      'The other {rest}% was new adjectives.',
      "Last year's was copied from the year before. It's an heirloom now.",
      'The hardest part was changing the year.',
    ],
  },
  {
    id: 'comfortable-temperature',
    since: 4,
    topic: 'temperature',
    tags: ['office', 'general'],
    subject: 'temperature',
    lead: 'The office was a comfortable temperature on',
    label: 'of your office days',
    short: 'of office days at a comfortable temperature',
    min: 10,
    max: 45,
    format: 'percent',
    // research: Karmann, Schiavon & Arens 2018 (UC Berkeley CBE occupant survey, 52,980 occupants in 351 office
    // buildings): 38% satisfied with temperature, 19% neutral, 43% dissatisfied, so 38–57% are at least
    // neutral. CareerBuilder/Harris Poll (4 Apr to 1 May 2018, n=1,012 full-time US workers): 46% say
    // their office is too hot or too cold, so 54% say it is fine. These are shares of people, not days.
    // Reading them as the typical share of comfortable days (about 38–57%) and allowing room either
    // side for people who are always cold or always warm gives 25–70%.
    quips: [
      'The other {rest}% it was a fridge at nine and a greenhouse by three.',
      "The meeting rooms don't count. They have their own weather.",
      'One desk had a fan, the next one a heater. Same socket.',
      "The thermostat lives in a locked plastic box. Some say it isn't connected to anything.",
    ],
  },
  {
    id: 'standing-desk-raised',
    since: 4,
    topic: 'desk',
    tags: ['general'],
    lead: 'Your standing desk went up',
    label: ['time', 'times'],
    short: 'times you raised your standing desk',
    min: 2,
    max: 80,
    scale: 'log',
    x: { fractionOf: [0.1, 0.4] },
    // research: Sharma et al., Human Factors 2018 (one-year field study, 194 workers with software-logged
    // electric sit-stand desks): about 1 desk position change per workday at baseline, rising to about
    // 2 with software prompts, and 76% fewer never-users (33 down to 7 per Texas A&M). One position
    // change is about half a raise. Low end: near-never users, about 2 raises a year. High end: 0.5–1
    // raise a day × 80–120 desk days ≈ 60–80, so 2–80.
    quips: [
      'The rest of the year it was a sitting desk with a button.',
      '{x:time|times} it was only to show a new colleague that it goes up.',
      "The motor hums so loudly the whole floor looks up. That's why it stays down.",
      'The first time was in January, with ceremony. It came down eleven minutes later.',
    ],
  },
  {
    id: 'silent-headphones',
    since: 4,
    topic: 'headphones',
    tags: ['office', 'general'],
    lead: 'You put on headphones with nothing playing',
    label: ['time', 'times'],
    short: 'times you wore headphones with nothing playing',
    min: 5,
    max: 200,
    scale: 'log',
    x: { fractionOf: [0.05, 0.25] },
    // research: Cloud Cover Music survey (n=1,005: 962 employees, 43 employers): almost 56% use headphones
    // regularly at work, and 46% have put them on to avoid conversations. Sonarworks survey, March 2023
    // (n=1,140 office, hybrid and remote workers): 2.37% say they mostly listen to 'nothing' in their
    // headphones. A 2019 Sydney Morning Herald piece reports people admitting to wearing headphones
    // with nothing playing as a busy signal. There are no frequency data, so this is an estimate:
    // 0.05–1 silent session per office day × 100–200 office days ≈ 5–200.
    quips: [
      'Your top track of the year: silence. You never once skipped it.',
      '{x:time|times} someone tapped your shoulder to ask what you were listening to.',
      'The battery died in March. They worked just as well.',
      'You heard every word of the conversation at the next desk. That was the point.',
    ],
  },
  {
    id: 'chair-levers',
    since: 4,
    topic: 'desk',
    tags: ['general'],
    lead: 'You knew what',
    label: ['lever on your chair did', 'levers on your chair did'],
    short: ['chair lever understood', 'chair levers understood'],
    min: 1,
    max: 3,
    // research: Underwood & Sims, Applied Ergonomics 2019 (n=51): chairs had a mean of 5.39 adjustable functions,
    // users knew of 2.51 (about 47%) and had used 1.86 (about 35%); 53% knew two or fewer, and 4% knew
    // none. Vink et al., HFES 2007: 24% of 236 Spanish and 61% of 100 Dutch office workers never adjust
    // their chair; when they do, it is mostly seat height. Low end: knowing only seat height, about 1
    // of 6–7 controls, is about 15%. High end: a bit above the 47% average, so 15–60%. Shown as a count
    // of levers (1–3); estimate.
    quips: [
      "The others are a mystery you've agreed to live with.",
      'One of them drops the seat without warning. You both know which one.',
      "The seat sinks a little every afternoon. You've decided that's a feature.",
      "You found a new lever in November. You've agreed not to touch it.",
    ],
  },
  {
    id: 'office-cake-slices',
    since: 4,
    topic: 'celebrations',
    tags: ['office', 'general'],
    subject: 'cake',
    lead: 'You had',
    label: 'slices of office cake',
    short: 'slices of office cake',
    min: 15,
    max: 180,
    x: { fractionOf: [0.3, 0.7] },
    // research: Walker & Flannery, Proceedings of the Nutrition Society 2019 (n=940 UK office workers, surveyed
    // May 2017): office cake was available 1 to 5 times a week for 86.4%; 66.5% ate it at least once a
    // week; 36.0% never refused it; 94.8% said the ideal is once a week or less, and the most common
    // ideal was once a month (41.3%). Low end: cake once a week x 46 working weeks x in the office 2 of
    // 5 days (0.4) x eaten most times (0.8) = about 15. High end: about 4 times a week x 46 weeks = 184
    // for someone in the office daily who never refuses (the 36%), rounded to 180.
    quips: [
      '{x} of them were for occasions nobody could name. Nobody asked.',
      'It reached the kitchen at three. By five past there was only the knife.',
      "You said 'just a sliver' every time, then came back for the other sliver.",
    ],
  },
  {
    id: 'stranger-cards',
    since: 4,
    topic: 'celebrations',
    tags: ['general'],
    subject: 'card',
    lead: 'Your signature went on',
    label: 'cards for people you have never met',
    short: 'cards for strangers',
    min: 2,
    max: 25,
    x: { fractionOf: [0.1, 0.3] },
    // research: Estimate. instantprint 2023 (n=1,000 UK office workers, published Aug 2023): 53% say their
    // workplace runs collections for celebrations and milestones. How often people take part: over
    // two-fifths a couple of times a year, a quarter every few months, 8% monthly, 4% a few times a
    // month, 1% weekly. 20% would chip in for anyone in the company, not only work friends. Cards are
    // not measured, but they go round at least as widely as collections because signing is free. Low
    // end: a couple a year = 2. High end: a few a month (about 3 x 12 = 36) in a large office where the
    // card goes round the whole floor, most of them for people you don't know = about 25.
    quips: [
      "You wrote 'Have a great one!' It works for birthdays, babies and people you can't place.",
      "You read everyone else's message first, looking for clues.",
      '{x:time|times} the envelope came back round and you signed it again.',
      'You found a gap between two big signatures and wrote very, very small.',
    ],
  },
  {
    id: 'fun-fact',
    since: 4,
    topic: 'icebreakers',
    tags: ['meetings'],
    lead: 'Someone asked you for a fun fact about yourself',
    label: ['time', 'times'],
    short: 'requests for “a fun fact about yourself”',
    min: 2,
    max: 20,
    // research: Estimate. Nulab (n=1,000 full-time in-office employees via Mechanical Turk, exploratory,
    // published Aug 2019, updated Dec 2023): bonding events most often quarterly (about 37%);
    // icebreaker questions rated the least enjoyable, effective and valuable bonding activity; about 3
    // in 5 felt anxious during team-building. Acas/YouGov (n=1,052 GB employees, fieldwork Jan 2025,
    // published Mar 2025): team-building is the most disliked workplace social activity (31%). Count:
    // about 4 quarterly team events, plus kick-offs, workshops, trainings and new-joiner rounds, each
    // with a fun-fact round = roughly 2 to 20 a year.
    quips: [
      "You rehearsed yours through everyone else's and heard none of them.",
      'The person before you used your fact. You panicked and said you like walks.',
    ],
  },
  {
    id: 'engagement-surveys',
    since: 4,
    topic: 'surveys',
    tags: ['general', 'manager'],
    subject: 'survey',
    lead: 'Engagement surveys asked how you were really doing',
    label: ['time', 'times'],
    short: 'surveys asking how you were really doing',
    min: 2,
    max: 12,
    x: { fractionOf: [0.2, 0.6] },
    // research: Range runs from an annual engagement survey plus one pulse (2) to a monthly pulse (12). Quantum
    // Workplace research brief (n=1,406 employees, March 2021) recommends an annual survey plus pulse
    // surveys, aiming for at least four a year, and found employees surveyed monthly were the most
    // likely to say their organisation sends too many surveys. QuestionPro, citing Gallup: 36% of
    // employees receive surveys three or more times a year. Gallup (Nov 2024): only 8% strongly agree
    // their organisation acts on survey results, and 38% don't know whether any action is taken.
    quips: [
      'It was anonymous. Your team has three people and one of them is you.',
      "{x:time|times} you clicked 'neutral' all the way down. It said plenty.",
      'The free-text box sat empty. You had thoughts. You also had a meeting in four minutes.',
    ],
  },
  {
    id: 'one-on-one-moved',
    since: 4,
    topic: 'one-on-ones',
    tags: ['meetings', 'general', 'manager'],
    subject: 'one-on-one',
    lead: 'Your 1:1 with your manager was moved',
    label: ['time', 'times'],
    short: 'times your 1:1 got moved',
    min: 4,
    max: 25,
    x: { fractionOf: [0.1, 0.4] },
    // research: Reclaim (calendar data from over 15,000 professionals, Feb 2020 to Oct 2021): 'On average, 42.4%
    // of one-on-one meetings are rescheduled every week'; 29.6% are cancelled; '118.7 one-on-one
    // meetings are rescheduled per person each year' (this counts all of a person's 1:1s, about 5.6 a
    // week, not only the one with their manager). Predictive Index (Aug 2019, n=1,038): 37.9% meet
    // their manager weekly, 20.4% monthly, more than 20% less than monthly. O.C. Tanner 2020: 1 in 5
    // one-to-ones is cancelled; 56% have a regular one. Arithmetic for the single 1:1 with your own
    // manager: weekly = 46 working weeks x 0.424 = about 19.5 moves; every other week = 23 x 0.424 =
    // about 9.8; monthly = 11 x 0.424 = about 4.7. Range 4-25 covers monthly to weekly, with headroom
    // for 1:1s moved more than once.
    quips: [
      "{x:of them was|of them were} moved by you. We won't bring it up in your 1:1.",
      "Each time it was 'just pushing this a week'. It is now a quarterly 1:1.",
      "Each time they said sorry. Each time you said 'no worries' a little too quickly.",
      'When it finally happened, you both agreed everything was fine and finished early.',
    ],
  },
  {
    id: 'no-blockers',
    since: 4,
    topic: 'standup',
    tags: ['meetings'],
    subject: 'standup',
    lead: 'You said “no blockers” at standup',
    label: ['time', 'times'],
    short: 'times you said “no blockers”',
    min: 40,
    max: 220,
    x: { fractionOf: [0.1, 0.4] },
    // research: Daily standups are near-universal on agile teams: of 221 professional developers surveyed (Stray,
    // Moe & Bergersen 2017), 87% of those using agile methods held daily stand-ups. Cadence: 5 a week ×
    // 46 working weeks = 230 standups a year at most. Low end: 230 × 70% attended × 25% saying 'no
    // blockers' ≈ 40. High end: 230 × 100% × 95% ≈ 219, rounded to 220. The 'no blockers' share is an
    // estimate. For {x}, being blocked is common but brief: in Zenhub's 2022 survey of 252 developers,
    // nearly 70% were blocked less than 2 hours a week, so 10–40% of 'no blockers' answers being untrue
    // is an estimate. Stray, Moe & Sjøberg (IEEE Software 2020) observed 102 standups and interviewed
    // 60 members of 15 teams; many had negative experiences of the meeting.
    quips: [
      '{x:time|times} you were, in fact, blocked. It came up later. It always does.',
      "Then you waited two days for a reply. That's a blocker. We didn't say anything.",
      "'No blockers,' you said. Then: 'Actually, one tiny thing…'",
      'Nine seconds for your update. The standup still ran 40 minutes.',
    ],
  },
  {
    id: 'on-track-reports',
    since: 4,
    topic: 'status-report',
    tags: ['manager'],
    subject: 'status-report',
    lead: 'Your project was “on track” in',
    label: 'of your status reports',
    short: 'of status reports marked “on track”',
    min: 60,
    max: 98,
    format: 'percent',
    // research: No study gives the share of an individual's status reports marked 'on track', so the range is an
    // estimate, informed by evidence that reports skew green. MIT Sloan Management Review: records of
    // 56 experienced software project managers showed biased status reports 60% of the time, with bias
    // more than twice as likely to be optimistic as pessimistic, so at least about 60% × 2/3 ≈ 40% of
    // reports overstate progress, on top of reports that are genuinely on track. Nextgov/FCW (2014,
    // citing CEB research): nearly three quarters of PMOs say more than 20% of their 'healthy' projects
    // conceal problems. A per-person 'on track' share of 60–98% is consistent with this.
    quips: [
      'The other {rest}% it was amber. Then the deadline moved and it was green again.',
      'It stayed green right up to the day it was late.',
      'It turned red once, the day after launch, for historical accuracy.',
    ],
  },
  {
    id: 'done-by-friday',
    since: 4,
    topic: 'estimates',
    tags: ['general', 'manager'],
    lead: '“Should be done by Friday,” you said',
    label: ['time', 'times'],
    short: 'times you said “should be done by Friday”',
    min: 10,
    max: 120,
    x: { fractionOf: [0.15, 0.45] },
    // research: The count is an estimate: about 0.2 to 2.6 such promises a week × 46 working weeks ≈ 9–120,
    // rounded to 10–120. {x} (the times it really was that Friday) comes from planning-fallacy studies.
    // Buehler, Griffin & Ross 1994, Study 1 (37 students, means on 33): predicted 33.9 days for a
    // thesis, it took 55.5; 29.7% finished in their predicted time; the mean worst-case estimate (48.6
    // days) was still exceeded, and only 48.7% finished by it. Buehler et al. 1995: 13% finished by
    // their 50%-probability estimate and 45% by their 99%-probability estimate, so x is 15–45% of n.
    quips: [
      '{x:time|times} it was the Friday you meant.',
      "Friday came every week. 'Done' came eventually.",
      'Nobody ever asked which Friday. That was the trick.',
    ],
  },
  {
    id: 'resend-file',
    since: 4,
    topic: 'sharing',
    tags: ['general', 'email', 'chat'],
    lead: 'You asked someone to resend',
    label: 'files you already had',
    short: 'files you asked for and already had',
    min: 20,
    max: 110,
    x: { fractionOf: [0.05, 0.2] },
    // research: Smallpdf 'Dead-End Documents' survey (Feb 2026, n=1,004 US professionals): on average
    // professionals asked a colleague to resend a document they could not locate about once a week, and
    // 13% did so 2 or more times per week. Range: 0.45/week (below average) to 2.4/week (the heavy 13%)
    // x 46 working weeks = about 20-110 per year.
    quips: [
      "It was in your downloads folder all along, saved as 'document (4)'.",
      '{x:time|times} they had to ask someone else for it first. A chain of polite panic.',
      'They found it in eight seconds. It was two messages up in your chat with them.',
      'Every resend made one more copy. Nobody knows which is the real one now.',
    ],
  },
  {
    id: 'already-answered',
    since: 4,
    topic: 'docs',
    tags: ['veteran', 'chat'],
    lead: 'You were asked',
    label: 'questions you had already answered',
    short: 'questions answered twice',
    min: 60,
    max: 300,
    x: { fractionOf: [0.3, 0.8] },
    // research: Estimate, partly grounded. A Starmind 'Productivity drain' report (Sapio Research, 2021, n=1,017
    // knowledge workers) is reported as finding that knowledge workers are asked about six previously
    // answered questions a week. That could not be re-checked: the PDF host now redirects elsewhere.
    // Range kept modest at roughly 1.3-6.5 repeat questions a week x 46 working weeks = about 60-300 a
    // year. The top end sits at the reported average.
    quips: [
      'The answer is in your doc, section 3. Nobody has ever reached section 3.',
      "Each time you said 'great question'. It was the same great question.",
      'You replied with the same link {x:time|times}. It is your most-read work of the year.',
      'You answer more kindly than the doc does. That may be the problem.',
    ],
  },
  {
    id: 'conflicting-docs',
    since: 4,
    topic: 'docs',
    tags: ['general'],
    subject: 'document',
    lead: 'You found two official documents that disagreed',
    label: ['time', 'times'],
    short: 'pairs of official documents that disagreed',
    min: 3,
    max: 60,
    scale: 'log',
    x: { min: 1, max: 3 },
    // research: Forrester Consulting for Staffbase (fieldwork Aug 2026, n=189 US frontline workers and managers):
    // 20% meet contradictory, outdated or unclear information several times a week, 14% once a week,
    // 36% a few times a month, 29% rarely, nobody never. Stack Overflow Developer Survey 2026
    // (n=12,374): 25.4% say different teams have different versions of the truth and 56.5% say
    // information is outdated. The bucket mixes contradictory, outdated and unclear, so assume about
    // half are genuinely conflicting documents. Low end: rarely, about 4-6 a year x 0.5 = 2-3. High
    // end: several a week, about 2-3 x 46 = 92-138, x 0.5 = 46-69. Range 3-60 a year.
    quips: [
      "Both were labelled 'single source of truth'. Both were very confident.",
      '{x:time|times} both documents were yours.',
      'You wrote a third document to settle it. Now there are three.',
      'You went with the newer one. The older one was right.',
    ],
  },
  {
    id: 'request-access',
    since: 4,
    topic: 'sharing',
    tags: ['general', 'email'],
    lead: 'You requested access to',
    label: 'documents that were “shared” with you',
    short: 'access requests',
    min: 5,
    max: 80,
    x: { fractionOf: [0.1, 0.4] },
    // research: Estimate. No survey counts access requests per person. Grounding: in the Stack Overflow Developer
    // Survey 2026 (n=12,374), 15.8% say access or permissions stop them seeing what they need. Range
    // assumes roughly every other month to once a month at the low end (about 5 a year), up to 1-2 a
    // week for heavy collaborators (about 80 a year).
    quips: [
      'The request went to the owner. The owner had also requested access.',
      '{x:time|times} access arrived after the meeting it was for.',
      "Access granted. Inside was a link to another document you couldn't open.",
      "Your request note got shorter all year. By December it just said 'pls'.",
    ],
  },
  {
    id: 'untitled-docs',
    since: 4,
    topic: 'filenames',
    tags: ['general'],
    lead: 'You left',
    label: 'documents called “Untitled”',
    short: 'untitled documents',
    min: 5,
    max: 60,
    x: { fractionOf: [0.2, 0.6] },
    // research: Estimate with an upper bound from data. Smallpdf (Feb 2026, n=1,004 US professionals): people
    // create, edit or interact with 11 documents a week and 16% are abandoned before being used, shared
    // or finished, so 11 x 0.16 x 46 weeks = about 81 abandoned documents a year. Untitled ones are
    // only part of that, so the range is capped well below at 60. M-Files 2019 benchmark (Vanson
    // Bourne, n=1,500 office workers in nine countries): 42% say documents aren't labelled or named
    // correctly, the most common search problem. 82% find it hard to name a document so colleagues can
    // find it, and 93% have failed to find a document because it was badly named.
    quips: [
      'One of them is the only copy of something important. Nobody knows which.',
      'You opened {x} to check. Each was a heading, a bullet point and hope.',
      "'Untitled (3)' is somehow the one the whole team has bookmarked.",
      "Search for 'Untitled' and you get your real year in review.",
    ],
  },
  {
    id: 'desk-lunches',
    since: 4,
    topic: 'lunch',
    tags: ['general'],
    subject: 'lunch',
    lead: 'Your keyboard hosted',
    label: 'of your lunches',
    short: 'lunches at the desk',
    min: 30,
    max: 230,
    x: { fractionOf: [0.3, 0.7] },
    // research: Zoom/Morning Consult Lunch Break Report (PDF opened; fielded Feb 17-Mar 3 2026, n=1,047 US
    // knowledge workers): 75% eat lunch while working at their desk at least once a week; 44% do so at
    // least 3 days a week; only 36% take a lunch break away from their workspace 3+ days a week; 60%
    // shorten lunch to fit between meetings weekly. Talker Research (July 15-18 2025, n=2,000 employed
    // US adults): 33% usually eat lunch at their desk or workstation (remote 41%, hybrid 38%, in-person
    // 28%); 13% typically work and eat at the same time; workers forget lunch about 2 days a week.
    // ezCater via HR Dive (n=5,000): only 38% leave their desk for a break each day. Arithmetic: 1-5
    // desk lunches per week x 46 working weeks = 46-230; min lowered to 30 for occasional desk-eaters.
    // x (share eaten while still working) is an estimate at 30-70%: Talker's 13% 'work and eat at the
    // same time' is a floor, and the Zoom wording 'eat lunch while working at desk' suggests most desk
    // lunches involve work.
    quips: [
      "{x} of them were eaten one-handed while typing 'sounds good'.",
      "Your calendar said 'Lunch'. Your calendar was being optimistic.",
      "You started the same article at every one of them. It's still open in a tab.",
      'Some of the crumbs are now load-bearing. Please do not turn it upside down.',
    ],
  },
  {
    id: 'chair-minutes',
    since: 4,
    topic: 'desk',
    tags: ['general'],
    subject: 'chair',
    lead: 'Your chair held you for',
    label: 'minutes',
    short: 'minutes in the chair',
    min: 50000,
    max: 99000,
    x: { min: 300, max: 1300 },
    // research: BMC Research Notes 10:504 (2017), Wallmann-Sperlich et al., German desk-based workers (n=614):
    // sitting 73.0% of working hours, desired 53.8%. 73% of an 8-hour day is about 5.8 h. Search
    // snippets (not opened) also reported about half of Dutch working adults sitting 4+ h per workday
    // and a UK civil-service top quartile sitting over 450 min per workday. Arithmetic: 4-7.5 h sitting
    // per workday x 220 workdays = 880-1,650 h = 52,800-99,000 min, rounded to 50,000-99,000. x (watch
    // stand reminders) is an estimate: about 1.5-6 per workday x 220 = 330-1,320, rounded 300-1,300.
    quips: [
      "That's {hours} hours. Nobody in the org chart has spent more time with you.",
      'Your watch asked you to stand {x:time|times}. You waved your arm and it believed you.',
      'You stood up for coffee, lunch and the fire drill, in that order of urgency.',
    ],
  },
  {
    id: 'jetlag-capacity',
    since: 4,
    topic: 'jetlag',
    tags: ['travel'],
    lead: 'Jet-lagged, you ran at',
    label: 'of full capacity',
    short: 'of full capacity while jet-lagged',
    min: 45,
    max: 80,
    format: 'percent',
    // research: Opinium for two travel companies, November 2016, 1,000 UK adults who flew long-haul in the past
    // year: when jet-lagged, people estimate they work at 61% of their full capacity; 2.2 days of each
    // trip are affected; 77% say it hurts their concentration. Range: the 61% self-reported mean ±
    // about 16 points for individual variation (estimate), giving 45–80%. {rest} then runs 20–55%.
    quips: [
      'The other {rest}% was still somewhere over the ocean.',
      'You presented the whole deck flawlessly. You remember none of it.',
      "You said 'good morning' at 4 p.m. with total conviction.",
      'Nobody noticed. Half the room had flown in too.',
    ],
  },
  {
    id: 'badge-glances',
    since: 4,
    topic: 'conference',
    tags: ['travel', 'meetings'],
    subject: 'name-badge',
    lead: 'At conferences, you glanced at',
    label: 'name badges before saying hello',
    short: 'name badges checked before saying hello',
    min: 15,
    max: 1000,
    scale: 'log',
    x: { fractionOf: [0.1, 0.3] },
    // research: Conferences per year: 1–5. Search Engine Journal poll of its audience (March 2017): 36% attend no
    // marketing conference, 45% attend 1–2 a year, 14% attend 3–4, 5% attend 5 or more. Deloitte, via
    // Perk: nearly two-thirds of business travellers expected to attend a conference in 2025. Days per
    // event (1–3) and badge glances per day (15–70) are estimates. Arithmetic: 1 × 1 × 15 = 15; 5 × 3 ×
    // 70 = 1,050, rounded to 1,000. {x}: estimate that 10–30% of badges had flipped round.
    quips: [
      "{x:time|times} it had flipped round. You went with 'Hey… you!'",
      'The names were in tiny print. The company logos were enormous.',
      "You introduced yourself to the same person twice. They'd forgotten too.",
      'They glanced at yours too. You both pretended to admire the lanyard.',
    ],
  },
  {
    id: 'take-offline',
    since: 4,
    topic: 'deferral',
    tags: ['meetings', 'video'],
    lead: "You heard “let's take this offline”",
    label: ['time', 'times'],
    short: "times you heard “let's take this offline”",
    min: 10,
    max: 170,
    x: { fractionOf: [0.1, 0.3] },
    // research: Estimate built on real exposure data. Preply (1,551 US office and remote workers, 2022): 2 in 5
    // hear buzzwords at least once a day and 7 in 10 use them. No survey counts single phrases.
    // Assumption: a regular listener hears 1–5 buzzwords per working day × ~220 working days =
    // 220–1,100 a year. If 'take this offline' is 3–15% of those, that gives 7–165, rounded to 10–170.
    // The share for this one phrase is my estimate. The WEF source was dropped because it returned 403
    // twice and could not be checked.
    quips: [
      'It went offline. It has not been seen since.',
      'It came back online {x:time|times}. In another meeting, with the same people.',
      'You were all on a video call. Offline was the one place none of you could reach.',
      "Offline was two minutes in the corridor. It settled what the meeting couldn't.",
    ],
  },
  {
    id: 'circle-back-promised',
    since: 4,
    topic: 'deferral',
    tags: ['email', 'meetings', 'chat'],
    lead: 'You promised to “circle back”',
    label: ['time', 'times'],
    short: 'times you promised to “circle back”',
    min: 10,
    max: 160,
    x: { fractionOf: [0.1, 0.4] },
    // research: Preply (US, 1,551 workers, 2022, updated 2023): 7 in 10 use buzzwords. 'Circle back' is named
    // among the most commonly used phrases and ranks 3rd most hated, behind 'new normal' (43%) and
    // 'culture'. Workfront (2,001 US enterprise workers, 2017): 13% picked 'circle back' as the most
    // overused office cliché. Assumption: a user says or writes 1–3 buzzwords per working day × ~220
    // days = 220–660 a year. If 'circle back' is 5–25% of those, as a top phrase, that gives 11–165,
    // rounded to 10–160. The per-phrase share is an estimate. The 'most hated, also most used' quip is
    // sourced.
    quips: [
      'You circled back {x:time|times}. The rest are still in orbit.',
      'The thing you promised to circle back to has now circled back to you.',
      'Nobody has ever been circled back to. They just stopped asking.',
    ],
  },
  {
    id: 'deep-dives',
    since: 4,
    topic: 'buzzwords',
    tags: ['meetings', 'manager'],
    lead: 'You were invited to',
    label: '“deep dives”',
    short: 'deep dives',
    min: 4,
    max: 45,
    x: { fractionOf: [0.25, 0.5] },
    // research: Estimate. 'Deep dive' appears in jargon surveys but without frequency data. OfficeMax NZ (504
    // office workers, Jan 2023) lists it among regularly used jargon, out of 25 phrases. Enreach (1,500
    // UK office workers, 2022) names 'taking a deep dive' among hated phrases, without a percentage.
    // Overall, LinkedIn/Duolingo (8,000+ professionals in 8 countries, 2023) found 58% say coworkers
    // overuse jargon. Assumption: 0.1–1 deep-dive invites a week × 46 working weeks = 4.6–46, rounded
    // to 4–45.
    quips: [
      'Average depth: slide three.',
      "{x} of them ended with 'let's book a deeper dive'.",
      'Nobody brought goggles. Nobody needed them.',
    ],
  },
  {
    id: 'ai-workslop-inbox',
    since: 4,
    topic: 'ai',
    tags: ['ai', 'manager'],
    lead: 'You were handed',
    label: "AI-written documents that looked finished and weren't",
    short: 'AI drafts to untangle',
    min: 4,
    max: 40,
    x: { fractionOf: [0.2, 0.6] },
    // research: BetterUp Labs with Stanford Social Media Lab, Sept 2025, US full-time desk workers (1,150 on the
    // study page; the blog body says 1,004): 40% received 'workslop' (AI output that looks polished but
    // is unhelpful or off the mark) in the last month; workers estimate 15.4% of the work they receive
    // is workslop; each instance takes 1 h 51 min to deal with; 54% of managers vs 38.5% of individual
    // contributors receive it; 53% say some of their own work may be workslop. No per-person annual
    // count exists. Someone who received it in a month got at least one; assume a recipient gets it in
    // 4-11 of 11 working months, 1-4 times in such a month = 4-44, rounded to 4-40. The 15.4% share
    // suggests heavy recipients could exceed this, so the ceiling is kept modest.
    quips: [
      'Each took an afternoon to fix. Each took about two seconds to make.',
      '{x} of them had five headings, a summary table and no actual numbers.',
      'You replied with questions. The answers were also written by AI.',
    ],
  },
  {
    id: 'ai-em-dashes',
    since: 4,
    topic: 'ai',
    tags: ['ai', 'email'],
    lead: 'You deleted',
    label: 'em dashes so nobody would think an AI wrote it',
    short: 'em dashes deleted',
    min: 15,
    max: 400,
    scale: 'log',
    x: { fractionOf: [0.05, 0.3] },
    // research: Gong analysed 27.4M English sales emails (Nov 2023 to Sept 2026): em-dash share rose from 3.3% of
    // emails (Aug 2024) to 26.2% (June 2025), then fell 46% to 14.3% by Sept 2026, while other dash use
    // stayed steady. The article ties the fall to sellers dropping the dash once buyers linked it to
    // AI; it does not measure deliberate deletion. No per-person data, so the range is an estimate: 1-3
    // AI-assisted texts a week (Gallup Q3 2025, n=23,068: 23% use AI at work a few times a week or
    // more) x 0.33-3 dashes removed each x 46 working weeks = 15-414, rounded to 15-400.
    quips: [
      "You replaced them with commas. Now it reads like an AI that's heard about em dashes.",
      "{x} of them you typed yourself. You've loved em dashes since school. Nobody believes you.",
      'The em dash did nothing wrong. It just kept the wrong company.',
    ],
  },
  {
    id: 'ai-fake-credit',
    since: 4,
    topic: 'ai',
    tags: ['ai'],
    lead: 'You said “I used AI for this” about',
    label: 'things you did entirely by hand',
    short: 'handmade things you credited to AI',
    min: 2,
    max: 15,
    // research: Howdy.com survey of US workers, reported by The Register on 22 July 2025 (sample size not stated
    // in the article): 16% ('nearly one in six') sometimes lie about using AI to keep bosses happy;
    // three-quarters say their employer expects some AI use. For context, the reverse also happens:
    // Novoresume (Feb 2026, 858 AI users out of 1,000 US workers) found 22.6% say their manager has no
    // idea how much they use AI or they actively hide it. No frequency data exists, so the range is an
    // estimate: from twice a year to a bit more than once a month (2-15).
    quips: [
      'Your manager was impressed. With the AI.',
      "It now counts towards the AI pilot's success numbers.",
      'You even added an em dash, for authenticity.',
    ],
  },
  {
    id: 'bed-minutes',
    since: 4,
    topic: 'home-office',
    tags: ['home', 'video'],
    lead: 'Your bed hosted',
    label: 'minutes of work',
    short: 'minutes working from bed',
    min: 300,
    max: 8000,
    scale: 'log',
    // research: Verified: CraftJack (June 2021, n=1,520 US remote workers, via Mental Floss): 65% have worked
    // from bed at some point and 38% do so regularly. Office Depot's 2023 home office survey (n=2,000)
    // reportedly found 35% average an hour a day working from bed, but the page is geo-blocked and
    // could not be checked. No verified per-day figure exists, so the range is an estimate. Low end: an
    // occasional bed-worker at about 10 min a week x 46 weeks = 460, lowered to 300 for rare cases.
    // High end: a regular bed-worker at 30 to 60 min on 2 to 3 home days a week x 46 weeks = 2,760 to
    // 8,280, rounded to 8,000.
    quips: [
      "That's {hours} hours. Your commute was one duvet long.",
      'The laptop got warm. The duvet got warmer. The emails got shorter.',
      'Camera off, voice bright, duvet up to your chin. Nobody suspected a thing.',
    ],
  },
  {
    id: 'frame-tidy',
    since: 4,
    topic: 'home-office',
    tags: ['home', 'video'],
    subject: 'background',
    lead: 'The one corner your camera can see got tidied',
    label: ['time', 'times'],
    short: 'times you tidied the one corner your camera sees',
    min: 20,
    max: 140,
    x: { fractionOf: [0.1, 0.4] },
    // research: Cinch Home Services survey (via NAR, published June 2021; sample size not stated): 73% of
    // Americans tidied their homes before video calls, and 18% used a digital background out of 'house
    // shame'. Oliver Space/OnePoll (about 2,000 remote workers, via NAR, November 2021): 64% worry
    // about being judged for their home on calls and 54% admit judging colleagues' decor or furniture.
    // How often people tidy is not reported, so assuming 0.5 to 3 tidy-ups a week x 46 weeks gives 23
    // to 138, rounded to 20 to 140. The share is sourced; the frequency is an estimate. The {x} blur
    // quip leans on the 18% figure.
    quips: [
      'Inside the frame: one plant, two books, quiet competence. Outside the frame: everything else.',
      '{x:time|times} you gave up and switched on the blur. The blur keeps your secrets.',
      "The books on the shelf are arranged by colour now. You've read the blue ones.",
    ],
  },
  {
    id: 'pens-lent',
    since: 4,
    topic: 'pens',
    tags: ['office', 'general'],
    subject: 'pen',
    lead: 'You lent out',
    label: 'pens you never saw again',
    short: 'pens never returned',
    min: 2,
    max: 24,
    x: { fractionOf: [0.1, 0.3] },
    // research: Estimate: no per-year count exists, so the range rests on how common it is. Paper Mate / Braun
    // Research national phone survey (14-27 Dec 2011, n=1,000 US office workers working 30+ h/week,
    // +/-3.1 pts): 70% have had a pen go missing; 100% admit taking a colleague's pen, 78% say by
    // accident (quip 1); 36% say a chewed cap or teeth marks would stop them taking one (quip 3).
    // YouGov (Nov 2018): 38% of Britons who have ever worked have taken pens or pencils from work, the
    // most-taken item. CartridgePeople survey reported by City A.M. (Aug 2015, sample size not stated):
    // 61% admit taking things from the office, and 80% of those took pens. Range: at least 2 a year
    // (most people lose one) up to about 2 a month for a heavy lender (2 x 12 = 24).
    quips: [
      "{x:of them is|of them are} on the desk next to yours. You've decided not to make it a thing.",
      'The good pen went first. The one with the chewed cap has never left your desk.',
      "In return, you now own three pens from a bank you've never banked with.",
    ],
  },
  {
    id: 'dock-coaxing',
    since: 4,
    topic: 'devices',
    tags: ['general'],
    subject: 'docking-station',
    lead: 'Your docking station ignored your laptop for',
    label: 'minutes',
    short: 'minutes ignored by a docking station',
    min: 90,
    max: 900,
    x: { min: 3, max: 40 },
    // research: Estimate anchored on two surveys; neither measures time spent on docks. Logitech 'Desk Dread'
    // (Workplace Intelligence/Walr, fieldwork 25 Apr-31 May 2024, n=1,350 full-time hybrid employees in
    // 6 countries): the average hybrid worker needs at least 25 minutes to get set up on an office day,
    // including connecting to Wi-Fi and setting up equipment; 63% face technology issues on office
    // days. hotdeskplus (14-19 Mar 2019, about 1,000 UK office workers): 44% name setting up a computer
    // as the biggest hot-desking irritation. Assumed 2-5 minutes of dock and cable fiddling per office
    // day x 46-184 office days (1-4 days a week x 46 weeks) = 92-920, rounded to 90-900.
    quips: [
      "It worked the moment someone from IT walked past. They didn't even touch it.",
      "That's {hours:hour|hours} of 'No signal' in big friendly letters.",
      'You unplugged it and plugged it back in {x:time|times}. That counts as troubleshooting.',
      'You gave up and used the laptop screen. The big monitor watched, dark and well rested.',
    ],
  },
  {
    id: 'tabs-peak',
    since: 4,
    topic: 'tabs',
    tags: ['general'],
    subject: 'browser',
    lead: 'Your browser peaked at',
    label: 'open tabs',
    short: 'tabs open at once',
    min: 15,
    max: 150,
    x: { fractionOf: [0.05, 0.2] },
    // research: Everyday baseline (verified): the average employee has 8.5 browser tabs open at a given time, 28%
    // have 10 or more, and remote workers average 10.8 (Smallpdf survey of 1,005 US employees, reported
    // by Digital Information World, Feb 2026). Nobody measures a person's peak for the year. Estimate:
    // from about 2x the 8.5 average (17) to about 14x the 10.8 remote average (151), rounded to 15-150.
    // Narrowed from 15-250 because an unmeasured range should stay modest, and a uniform draw up to 250
    // would make most wraps show a heavy tab hoarder.
    quips: [
      '{x:time|times} you opened a document that was already open in another tab.',
      "One of them is playing music. You still haven't found which.",
      "You're keeping them for later. Later has not been scheduled.",
      'The laptop fan has views on this. It shares them loudly.',
    ],
  },
  {
    id: 'got-a-minute',
    since: 4,
    topic: 'focus',
    tags: ['chat', 'manager'],
    lead: 'Colleagues asked you “Got a minute?”',
    label: ['time', 'times'],
    short: 'times someone asked “Got a minute?”',
    min: 100,
    max: 700,
    x: { fractionOf: [0.2, 0.6] },
    // research: No study counts 'got a minute?' requests. Context (all checked): knowledge workers are
    // interrupted about 15 times an hour, 3.3 of them by email, with coworkers named as a source (Next
    // Work Innovation, 637 employees at 25 companies, Dec 2021-Feb 2022, via tl;dv). 70% say chatty
    // colleagues and social conversation drained their focus more than anything else (Insightful, via
    // Toggl). 80% say talkative coworkers distract them (Zippia, which names no underlying source).
    // Co-located workers were interrupted more often, and managers' interruptions were mostly external
    // (Mark, 36 workers shadowed, via Gallup). Estimate: 0.5-3 requests per working day x ~220 working
    // days = 110-660, rounded to 100-700.
    quips: [
      'It was never a minute. It was rarely one thing.',
      "You said 'sure'. Your train of thought got off at the next stop.",
      "{x:time|times} you said 'sure' while still typing. Nobody was fooled.",
      "Nobody has ever answered 'no'. It was never really a question.",
    ],
  },
  {
    id: 'longest-focus',
    since: 4,
    topic: 'focus',
    tags: ['general'],
    lead: 'Your longest stretch of work without an interruption lasted',
    label: 'minutes',
    short: 'minutes of unbroken focus',
    min: 25,
    max: 180,
    // research: Typical stretches are short. Attention on one screen averaged 47 seconds in studies from
    // 2016-2020, against about 2.5 minutes in 2003, and about half of interruptions are
    // self-interruptions (Gloria Mark, UC). Workers stayed in one working sphere about 12 min 18 s once
    // interruptions of 2 minutes or less were excluded (Mark, 36 workers, via Gallup). Microsoft
    // telemetry shows an interruption every two minutes in core hours. Deep focus does add up to 2-3
    // hours a day, but in fragments (Hubstaff 2026 Global Work Index, 140,000+ workers in 17,000
    // organizations). Nobody measures a person's single longest unbroken stretch of the year. Estimate:
    // 25-180 minutes, roughly 2x to 15x Mark's 12-minute working-sphere figure.
    quips: [
      'It ended when you checked if anyone needed you. Nobody did.',
      "You've told three people about it. They interrupted you.",
      "It happened on a flight with no wifi. You'd like to book that flight again.",
      'Your calendar has since found the gap and put a meeting in it.',
    ],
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
  { name: 'The Kitchen Diplomat', description: 'Empties the dishwasher, buys the milk, and has never once sent the fridge email.', tags: ['office'], since: 4 },
  { name: 'The Mug Loyalist', description: 'One mug, one spoon, and firm views on the communal sponge.', tags: ['coffee', 'office'], since: 4 },
  { name: 'The Room Scout', description: 'Knows which rooms are free, which are freezing, and which screen works.', tags: ['office', 'meetings'], since: 4 },
  { name: 'The Glass Knocker', description: 'Booked the meeting room for ten. Taps on the glass at one minute past, smiling.', tags: ['meetings', 'office'], since: 4 },
  { name: 'The Sunday-Night Booker', description: 'Books a desk every Sunday night. Monday morning has other plans.', tags: ['office'], since: 4 },
  { name: 'The Car Park Cartographer', description: 'Knows which level always has a space, and will never tell a soul.', tags: ['commute', 'office'], since: 4 },
  { name: 'The In-Transit Executive', description: 'Inbox done by the third stop. Your working day starts on the platform.', tags: ['commute', 'email'], since: 4 },
  { name: 'The Drafts Folder Diplomat', description: "Writes the furious reply, saves it, sends 'Sounds good!' instead.", tags: ['email', 'general'], since: 4 },
  { name: 'The Gentle Nudger', description: 'Never chases. Just floats things back to the top, weekly, forever.', tags: ['email', 'general'], since: 4 },
  { name: 'The Thread Detective', description: 'Can find the actual decision 47 replies up, and who said it first.', tags: ['chat'], since: 4 },
  { name: 'The Channel Collector', description: 'In 140 channels, muted in 139, and somehow behind on all of them.', tags: ['chat'], since: 4 },
  { name: 'The Corridor Caller', description: "Joins every call from a phone, mid-stride, 'just finding a room'.", tags: ['video', 'commute', 'meetings'], since: 4 },
  { name: 'The Hand Talker', description: 'You talk with your hands. Your best points happen just out of frame.', tags: ['video', 'meetings'], since: 4 },
  { name: 'The Colour-Code Cartographer', description: 'Seven shades of yellow, each with a meaning only you remember.', tags: ['spreadsheets'], since: 4 },
  { name: 'The Paste-Special Purist', description: "Pastes values only, always. Trusts no formula it didn't write.", tags: ['spreadsheets'], since: 4 },
  { name: 'The Pixel Nudger', description: 'Every box aligned, every font matched, every deck sent one minute late.', tags: ['slides'], since: 4 },
  { name: 'The Appendix Curator', description: "Your best work lives after the slide that says 'Questions?'", tags: ['slides', 'meetings'], since: 4 },
  { name: 'The Restart Dodger', description: 'Forty days without a restart and a polite standoff with every update.', tags: ['general'], since: 4 },
  { name: 'The Reconnect Artist', description: 'VPN, headset, second screen. You can reconnect all three without looking.', tags: ['home', 'video'], since: 4 },
  { name: 'The Phish Reporter', description: 'Trusts no email, reports every link, and is occasionally right.', tags: ['email', 'general'], since: 4 },
  { name: 'The Timesheet Historian', description: 'Rebuilds the whole week from calendar invites and one blurry memory.', tags: ['general'], since: 4 },
  { name: 'The Leave Banker', description: "Saves every day of annual leave for a trip that's always next quarter.", tags: ['general', 'veteran'], since: 4 },
  { name: 'The Layer Strategist', description: 'A cardigan on the chair, a fan on the desk. Ready for whatever the air conditioning decides.', tags: ['office', 'general'], since: 4 },
  { name: 'The Office Botanist', description: 'Waters every plant on the floor, including the plastic one, just to be safe.', tags: ['office'], since: 4 },
  { name: 'The Cake Radar', description: 'Can sense a birthday cake from two floors away, through a closed door.', tags: ['office', 'general'], since: 4 },
  { name: 'The Fun-Fact Veteran', description: "Same fun fact since your first job. It still gets a polite 'oh, wow'.", tags: ['meetings', 'veteran'], since: 4 },
  { name: 'The Friday Optimist', description: 'Everything is nearly done. The Friday is always the next one.', tags: ['general', 'manager'], since: 4 },
  { name: 'The Watermelon Reporter', description: "Green on every status slide. Please don't ask about the inside.", tags: ['manager', 'meetings'], since: 4 },
  { name: 'The Version Historian', description: 'Restores paragraphs from last Tuesday. Knows who deleted them. It was you.', tags: ['general'], since: 4 },
  { name: 'The Link Librarian', description: 'Has the link to everything and sends it twice a day. Nobody has ever opened it.', tags: ['general', 'chat', 'veteran'], since: 4 },
  { name: 'The Desk Picnicker', description: 'Three courses, one keyboard, and a napkin tucked under the mouse.', tags: ['general'], since: 4 },
  { name: 'The Standing Desk Optimist', description: 'Raises the desk every morning with purpose. Lowers it by the first call.', tags: ['general'], since: 4 },
  { name: 'The Boarding Group Optimist', description: 'Standing since Group 1 was called. You are in Group 6.', tags: ['travel'], since: 4 },
  { name: 'The Lanyard Collector', description: "A drawer full of conference lanyards and a tote bag you'll never use.", tags: ['travel', 'meetings'], since: 4 },
  { name: 'The Circle-Back Champion', description: "Says 'let's circle back' and, to everyone's surprise, sometimes does.", tags: ['email', 'meetings'], since: 4 },
  { name: 'The Jargon Translator', description: "Hears 'move the needle' and quietly writes down 'do something useful'.", tags: ['meetings', 'general'], since: 4 },
  { name: 'The Em Dash Exile', description: "You loved em dashes first. Now you delete them so nobody thinks you're a bot.", tags: ['ai', 'email'], since: 4 },
  { name: 'The Agent Wrangler', description: 'You manage a team of AI agents. Each one needs your approval to breathe.', tags: ['ai'], since: 4 },
  { name: 'The Kitchen-Table Executive', description: 'Runs a department from the kitchen table and clears it by six for dinner.', tags: ['home'], since: 4 },
  { name: 'The Signal Chaser', description: "Knows the one spot in the house where the Wi-Fi works. It's halfway up the stairs.", tags: ['home', 'video'], since: 4 },
  { name: 'The Sticky Note Strategist', description: 'Your real to-do list is around your monitor, three layers deep.', tags: ['office', 'general'], since: 4 },
  { name: 'The Tab Collector', description: 'Forty tabs open, each one a promise to your future self.', tags: ['general'], since: 4 },
  { name: 'The Headphone Diplomat', description: "Headphones on, nothing playing. It means 'not now'. It has never once worked.", tags: ['office'], since: 4 },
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
