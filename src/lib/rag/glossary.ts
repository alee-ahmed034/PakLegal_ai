// Everyday words (English and Urdu) -> the wording the statutes use.
// Appended to the search text so a question like "How do I register an FIR?" also matches
// CrPC s.154 "Information in cognizable cases". Extend as new gaps are found.

const GLOSSARY: [RegExp, string][] = [
  [
    /\bfir\b|ایف آئی آر|پرچہ/i,
    "first information report; information relating to a cognizable offence given to the officer in charge of a police station; section 154",
  ],
  [
    /refus\w*.{0,40}(register|write|record|lodge|file|take|accept)|(register|lodge|record|file)\w*.{0,25}(complaint|case|report)|درج نہیں|مقدمہ درج/i,
    "police refusing to register an FIR; information in cognizable cases to officer in charge of police station; Justice of the Peace directions to police to register a case",
  ],
  [/bounc|چیک/i, "dishonestly issuing a cheque which is dishonoured on presentation"],
  [/ضمانت|\bbail\b/i, "bail; bailable and non-bailable offence"],
  [/گرفتار|\barrest\w*\b/i, "arrest without warrant; safeguards as to arrest and detention"],
  [/وارنٹ|\bwarrant\b/i, "warrant of arrest"],
  [/ریمانڈ|\bremand\b/i, "detention in custody; remand by magistrate"],
  [
    /\b(detain\w*|custody|lockup)\b.{0,35}\b(24|twenty[- ]?four|hours?|magistrate|illegal|unlawful)\b|چوبیس گھنٹے|غیر قانونی حراست|مجسٹریٹ/i,
    "person arrested not to be detained more than twenty-four hours; safeguards as to arrest and detention",
  ],
  [
    /\b(theft|stole|stolen)\b.{0,35}\b(house|home|room|bedroom|dwelling|building)\b|\b(house|home|dwelling)\b.{0,35}\b(theft|stole|stolen)\b|گھر.{0,20}چوری/i,
    "theft in dwelling-house; building used as a human dwelling",
  ],
  [/چوری/, "theft; punishment for theft"],
  [
    /ڈکیتی|\b(robbery|robb\w*|dacoity|gunpoint|snatch\w*)\b|لوٹ مار|چھین/i,
    "robbery; dacoity; punishment for robbery; robbery or dacoity with attempt to cause death or grievous hurt",
  ],
  [/قتل|\bmurder\b/i, "qatl-i-amd; causing death; punishment of qatl-i-amd"],
  [
    /\b(cheat\w*|fraud\w*|scam\w*|swindl\w*|deceiv\w*|false promise)\b|دھوک[ہہے]|فراڈ|جھانس[ہہے]/i,
    "cheating and dishonestly inducing delivery of property; punishment for cheating",
  ],
  [
    /\b(entrust\w*|breach of trust|misappropriat\w*|embezzl\w*)\b|امانت|خیانت/i,
    "criminal breach of trust; dishonestly misappropriating property entrusted; punishment for criminal breach of trust",
  ],
  [
    /\b(house[- ]?trespass|trespass\w*)\b|(?:enter\w*|broke|broken|climb\w*).{0,30}\b(?:house|home|room|property)\b|گھر میں (?:داخل|گھس)|مداخلت/i,
    "house-trespass; lurking house-trespass; punishment for house-trespass",
  ],
  [
    /\b(kidnap\w*|abduct\w*)\b|اغوا/i,
    "kidnapping from lawful guardianship; punishment for kidnapping",
  ],
  [
    /\b(threat\w*|intimidat\w*)\b|دھمکی|جان سے مارنے/i,
    "criminal intimidation; punishment for criminal intimidation; threat to cause death or grievous hurt",
  ],
  [
    /\b(privacy|private)\b.{0,30}\b(home|house|dwelling|family)\b|گھر کی حرمت|چادر اور چار دیواری|پرائیویسی/i,
    "inviolability of dignity of man; privacy of home",
  ],
  [
    /fake news|جھوٹی خبر|بدنام|defam/i,
    "defamation; punishment for defamation; false information harming the reputation or dignity of a person",
  ],
  [
    /\b(online|internet|cyber\w*|social media|facebook|whatsapp|instagram|tiktok|twitter|email|hack\w*|phish\w*|unauthorized access|electronic|digital)\b|آن لائن|انٹرنیٹ|فیس بک|واٹس ایپ|ہیک|سائبر/i,
    "electronic crime; unauthorized access to information system; cyber stalking; PECA",
  ],
  [/ہراس|harass/i, "harassment; stalking; outraging modesty"],
  [/تشدد|\btorture\b/i, "torture; dignity of man"],
  [/تعلیم/, "right to education"],
  [/وکیل|\blawyer\b/i, "legal practitioner"],
  [/\b(punishment|penalty|sentence|imprisonment)\b|سزا/i, "punishment for"],
];

export function expandQuery(query: string): string {
  const extra = GLOSSARY.filter(([pattern]) => pattern.test(query)).map(([, terms]) => terms);
  return extra.length ? `${query}\n${extra.join("; ")}` : query;
}
