/**
 * Thirukkural 133 Athigaram (Chapters) Master Lookup Table
 * Maps any Kural number (1 - 1330) to its official Tamil & English Chapter names.
 */

export interface AthigaramInfo {
  chapterNumber: number;
  tamilName: string;
  englishName: string;
}

export const ATHIGARAM_LIST: { tamil: string; english: string }[] = [
  /* 1-10 */
  { tamil: "கடவுள் வாழ்த்து", english: "Praise of God" },
  { tamil: "வான்சிறப்பு", english: "The Excellence of Rain" },
  { tamil: "நீத்தார் பெருமை", english: "Greatness of Ascetics" },
  { tamil: "அறன் வலியுறுத்தல்", english: "Assertion of Virtue" },
  { tamil: "இல்வாழ்க்கை", english: "Domestic Life" },
  { tamil: "வாழ்க்கைத் துணைநலம்", english: "Worth of a Wife" },
  { tamil: "புதல்வரைப் பெறுதல்", english: "Possession of Children" },
  { tamil: "அன்புடைமை", english: "Possession of Love" },
  { tamil: "விருந்தோம்பல்", english: "Hospitality" },
  { tamil: "இனியவை கூறல்", english: "Utterance of Pleasant Words" },

  /* 11-20 */
  { tamil: "செய்நன்றியறிதல்", english: "Gratitude" },
  { tamil: "நடுவுநிலைமை", english: "Impartiality" },
  { tamil: "அடக்கமுடைமை", english: "Possession of Self-Restraint" },
  { tamil: "ஒழுக்கமுடைமை", english: "Possession of Decorum" },
  { tamil: "பிறனில் விழையாமை", english: "Not Coveting Another's Wife" },
  { tamil: "பொறையுடைமை", english: "Possession of Forbearance" },
  { tamil: "அழுக்காறாமை", english: "Not Envying" },
  { tamil: "வெஃகாமை", english: "Not Coveting" },
  { tamil: "புறங்கூறாமை", english: "Not Backbiting" },
  { tamil: "பயனில சொல்லாமை", english: "Against Vain Speaking" },

  /* 21-30 */
  { tamil: "தீவினை அச்சம்", english: "Dread of Evil Deeds" },
  { tamil: "ஒப்புரவறிதல்", english: "Duty to Society" },
  { tamil: "ஈகை", english: "Charity" },
  { tamil: "புகழ்", english: "Renown" },
  { tamil: "அருளுடைமை", english: "Possession of Benevolence" },
  { tamil: "புலால் மறுத்தல்", english: "Abstinence from Meat" },
  { tamil: "தவம்", english: "Penance" },
  { tamil: "கூடாவொழுக்கம்", english: "Imposture" },
  { tamil: "கள்ளாமை", english: "Absence of Fraud" },
  { tamil: "வாய்மை", english: "Veracity" },

  /* 31-40 */
  { tamil: "வெகுளாமை", english: "Restraint from Anger" },
  { tamil: "இன்னா செய்யாமை", english: "Not Doing Evil" },
  { tamil: "கொல்லாமை", english: "Not Killing" },
  { tamil: "நிலையாமை", english: "Instability" },
  { tamil: "துறவு", english: "Renunciation" },
  { tamil: "மெய்யுணர்தல்", english: "Truth Realization" },
  { tamil: "அவாஅறுத்தல்", english: "Curbing of Desire" },
  { tamil: "ஊழ்", english: "Fate" },
  { tamil: "இறைமாட்சி", english: "The Greatness of a King" },
  { tamil: "கல்வி", english: "Learning" },

  /* 41-50 */
  { tamil: "கல்லாமை", english: "Ignorance" },
  { tamil: "கேள்வி", english: "Hearing" },
  { tamil: "அறிவுடைமை", english: "Possession of Knowledge" },
  { tamil: "குற்றங்கடிதல்", english: "Correction of Faults" },
  { tamil: "பெரியாரைத் துணைக்கோடல்", english: "Gaining Great Men's Help" },
  { tamil: "சிற்றினம் அஞ்சல்", english: "Avoiding Mean Association" },
  { tamil: "தெரிந்துசெயல்வகை", english: "Acting After Due Consideration" },
  { tamil: "வலியறிதல்", english: "Judging Power" },
  { tamil: "காலமறிதல்", english: "Knowing the Fitting Time" },
  { tamil: "இடனறிதல்", english: "Knowing the Place" },

  /* 51-60 */
  { tamil: "தெரிந்துதெளிதல்", english: "Testing of Men" },
  { tamil: "தெரிந்துவினையாடல்", english: "Employing Men" },
  { tamil: "சுற்றந்தழால்", english: "Cherishing Kinsmen" },
  { tamil: "பொள்ளாமை", english: "Unforgetfulness" },
  { tamil: "செங்கோன்மை", english: "Just Government" },
  { tamil: "கொடுங்கோன்மை", english: "Cruelty / Tyranny" },
  { tamil: "வெருவந்தசெய்யாமை", english: "Absence of Terrorism" },
  { tamil: "கண்ணோட்டம்", english: "Benignity" },
  { tamil: "ஒற்றாடல்", english: "Espionage" },
  { tamil: "ஊக்கமுடைமை", english: "Possession of Energy" },

  /* 61-70 */
  { tamil: "மடியின்மை", english: "Unslothfulness" },
  { tamil: "ஆள்வினையுடைமை", english: "Manly Effort" },
  { tamil: "இடுக்கணழியாமை", english: "Hopefulness in Trouble" },
  { tamil: "அமைச்சு", english: "The Minister" },
  { tamil: "சொல்வன்மை", english: "Power of Speech" },
  { tamil: "வினைத்தூய்மை", english: "Purity of Action" },
  { tamil: "வினைத்திட்பம்", english: "Power of Action" },
  { tamil: "வினைசெயல்வகை", english: "Modes of Action" },
  { tamil: "தூது", english: "The Envoy" },
  { tamil: "மன்னரைச் சேர்ந்தொழுகல்", english: "Conducting Oneself with Monarchs" },

  /* 71-80 */
  { tamil: "குறிப்பறிதல்", english: "Divining the Mind" },
  { tamil: "அவையறிதல்", english: "Knowledge of the Council" },
  { tamil: "அவையஞ்சாமை", english: "Not Fearing the Council" },
  { tamil: "நாடு", english: "The Country" },
  { tamil: "அரண்", english: "The Fort" },
  { tamil: "பொருள்செயல்வகை", english: "Ways of Making Wealth" },
  { tamil: "படைமாட்சி", english: "The Excellence of an Army" },
  { tamil: "படைச்செருக்கு", english: "Military Spirit" },
  { tamil: "நட்பு", english: "Friendship" },
  { tamil: "நட்பாராய்ந்தாடல்", english: "Testing Friendship" },

  /* 81-90 */
  { tamil: "பழைமை", english: "Intimacy" },
  { tamil: "தீநட்பு", english: "Evil Friendship" },
  { tamil: "கூடாநட்பு", english: "Unreal Friendship" },
  { tamil: "பேதைமை", english: "Folly" },
  { tamil: "புல்லறிவாண்மை", english: "Ignorance of Truth" },
  { tamil: "இகல்", english: "Hatred" },
  { tamil: "பகைமாட்சி", english: "Nobility in Enmity" },
  { tamil: "பகைத்திறந்தெரிதல்", english: "Knowing the Might of Enemies" },
  { tamil: "உட்பகை", english: "Internal Enmity" },
  { tamil: "பெரியாரைப் பிழையாமை", english: "Not Offending the Great" },

  /* 91-100 */
  { tamil: "பெண்வழிச்சேறல்", english: "Being Led by a Wife" },
  { tamil: "வரைவின்மகளிர்", english: "Wanton Women" },
  { tamil: "கள்ளுண்ணாமை", english: "Not Drinking Palm Wine" },
  { tamil: "சூது", english: "Gambling" },
  { tamil: "மருந்து", english: "Medicine" },
  { tamil: "குடிமை", english: "Nobility of Birth" },
  { tamil: "மானம்", english: "Honor" },
  { tamil: "பெருமை", english: "Greatness" },
  { tamil: "சான்றாண்மை", english: "Perfection" },
  { tamil: "பண்புடைமை", english: "Possession of Courtesy" },

  /* 101-110 */
  { tamil: "நன்றியில்செல்வம்", english: "Unprofitble Wealth" },
  { tamil: "நாணுடைமை", english: "Possession of Modesty" },
  { tamil: "குடிசெயல்வகை", english: "Promoting Clan Welfare" },
  { tamil: "உழவு", english: "Agriculture" },
  { tamil: "நல்குரவு", english: "Poverty" },
  { tamil: "இரவு", english: "Mendicancy" },
  { tamil: "இரவச்சம்", english: "Dread of Mendicancy" },
  { tamil: "கயமை", english: "Baseness" },
  { tamil: "தகையணங்குறுத்தல்", english: "Beauty's Dart" },
  { tamil: "குறிப்பறிவு", english: "Signs Speaks" },

  /* 111-120 */
  { tamil: "புணர்ச்சிமகிழ்தல்", english: "Rejoicing in Union" },
  { tamil: "நலம்புனைந்துரைத்தல்", english: "Praising Her Beauty" },
  { tamil: "காதற்சிறப்புரைத்தல்", english: "Declaration of Love's Special Excellence" },
  { tamil: "நாணத்துறவுரைத்தல்", english: "Declaration of Shame's Loss" },
  { tamil: "அலர்அறிவுறுத்தல்", english: "The Report of Rumor" },
  { tamil: "பிரிவாற்றாமை", english: "Inability to Bear Separation" },
  { tamil: "படர்மெலிந்திரங்கல்", english: "Lamenting the Solitary State" },
  { tamil: "கண்விதப்பழிதல்", english: "Eyes Consumed with Grief" },
  { tamil: "பசப்புறுபருவரல்", english: "The Pallid Hue" },
  { tamil: "தனிப்படர்மிகுதி", english: "Solitary Affliction" },

  /* 121-130 */
  { tamil: "நினைந்தவர் புலம்பல்", english: "Sad Memories" },
  { tamil: "கனவுநிலையுரைத்தல்", english: "Visions of the Night" },
  { tamil: "பொழுதுகண்டிரங்கல்", english: "Lamentations at Eventide" },
  { tamil: "உறுப்புநலனழிதல்", english: "Wasting Away of Limbs" },
  { tamil: "நெஞ்சொடு கிளத்தல்", english: "Soliloquy with the Mind" },
  { tamil: "நிறையழிதல்", english: "Reserve Given Way" },
  { tamil: "அவர்வயின் விதம்பல்", english: "Desire for Mutual Union" },
  { tamil: "குறிப்பறிவுறுத்தல்", english: "Deciphering the Signs" },
  { tamil: "புணர்ச்சி விதம்பல்", english: "Desire for Reunion" },
  { tamil: "நெஞ்சொடு புலத்தல்", english: "Chiding the Heart" },

  /* 131-133 */
  { tamil: "புலவி", english: "Bouderie / Feigned Anger" },
  { tamil: "புலவி நுணுக்கம்", english: "Feigned Anger Details" },
  { tamil: "ஊடலுவகை", english: "Pleasures of Love's Quarrel" },
];

/**
 * Returns complete Athigaram information for any given Kural number (1 - 1330).
 */
export function getAthigaramInfo(
  kuralNumber: number,
  fallbackTamil?: string,
  fallbackEnglish?: string,
): AthigaramInfo {
  const safeNum = Math.max(1, Math.min(1330, Math.floor(kuralNumber || 1)));
  const chIdx = Math.floor((safeNum - 1) / 10);
  const master = ATHIGARAM_LIST[chIdx] || { tamil: "அறன் வலியுறுத்தல்", english: "Virtue" };

  let tamilName = master.tamil;
  if (fallbackTamil && !fallbackTamil.toLowerCase().startsWith("chapter") && !fallbackTamil.toLowerCase().includes("அதிகாரம்")) {
    tamilName = fallbackTamil;
  }

  let englishName = master.english;
  if (fallbackEnglish && !fallbackEnglish.toLowerCase().startsWith("chapter")) {
    englishName = fallbackEnglish;
  }

  return {
    chapterNumber: chIdx + 1,
    tamilName,
    englishName,
  };
}
