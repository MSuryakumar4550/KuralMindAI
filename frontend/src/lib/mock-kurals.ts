export type Kural = {
  number: number;
  chapter: string;
  chapterEn: string;
  tamil: string;
  englishExplanation?: string;
  transliteration: string;
  meaning: string;
  reflection: string;
  actions: [string, string, string];
};

/** A small offline library of Thirukkurals for the prototype experience. */
export const MOCK_KURALS: Kural[] = [
  {
    number: 596,
    chapter: "ஊக்கமுடைமை",
    chapterEn: "Possession of Energy",
    tamil: "உள்ளுவ தெல்லாம் உயர்வுள்ளல் மற்றது\nதள்ளினுந் தள்ளாமை நீர்த்து.",
    transliteration: "Ulluvadhellaam uyarvullal matradhu\nthallinun thallaamai neerthu.",
    meaning:
      "Let every thought you hold be a thought of greatness. Even if such a thought fails to bear fruit, the very holding of it carries its own worth.",
    reflection:
      "When the weight of an unsolved problem makes you small, Valluvar asks you to think one size larger than your fear. The thought itself reshapes the thinker — long before the world responds.",
    actions: [
      "Write down the version of this situation where you have already succeeded — in present tense.",
      "Choose one decision today that the larger version of you would make, and make only that one.",
      "Before sleep, name one thought you refused to let shrink you today.",
    ],
  },
  {
    number: 391,
    chapter: "கல்வி",
    chapterEn: "Learning",
    tamil: "கற்க கசடறக் கற்பவை கற்றபின்\nநிற்க அதற்குத் தக.",
    transliteration: "Karka kasadarak karpavai katrapin\nNirka atharkuth thaka.",
    meaning:
      "Learn flawlessly what is worth learning, and once learned, live in accordance with that learning.",
    reflection:
      "Knowledge that does not change the way you stand in the world is decoration. The Kural asks you to let what you have learned reshape your posture, your choices, and the way you greet tomorrow.",
    actions: [
      "Pick one lesson life has already taught you and write the next action it asks of you.",
      "Spend 20 minutes today studying one thing without your phone within arm's reach.",
      "Tell one person what you are learning right now — speaking it makes it permanent.",
    ],
  },
  {
    number: 785,
    chapter: "நட்பு",
    chapterEn: "Friendship",
    tamil: "புணர்ச்சி பழகுதல் வேண்டா உணர்ச்சிதான்\nநட்பாங் கிழமை தரும்.",
    transliteration: "Punarchchi pazhakuthal vendaa unarchchithaan\nNatpaang kizhamai tharum.",
    meaning:
      "Constant company is not what builds friendship. It is the meeting of feeling — recognition between two hearts — that confers the right of friendship.",
    reflection:
      "You do not need to be near someone every day to be close to them. What binds people is the quiet certainty that they would be understood if they spoke. Cultivate that certainty, not proximity.",
    actions: [
      "Reach out to one friend you have not contacted in a month — without explanation, just presence.",
      "Notice which friendships drain you and which restore you. Spend more time with the second kind.",
      "Say the kind thing you have been thinking but not saying. Today.",
    ],
  },
];

export function pickKuralForQuery(query: string): Kural {
  // Deterministic-ish pseudo-random pick so the same prompt returns the same kural.
  let hash = 0;
  for (let i = 0; i < query.length; i++) hash = (hash * 31 + query.charCodeAt(i)) | 0;
  const idx = Math.abs(hash) % MOCK_KURALS.length;
  return MOCK_KURALS[idx];
}
