import json
import os

ATHIGARAM_NAMES = [
    ("கடவுள் வாழ்த்து", "Praise of God"),
    ("வான்சிறப்பு", "The Excellence of Rain"),
    ("நீத்தார் பெருமை", "Greatness of Ascetics"),
    ("அறன் வலியுறுத்தல்", "Assertion of Virtue"),
    ("இல்வாழ்க்கை", "Domestic Life"),
    ("வாழ்க்கைத் துணைநலம்", "Worth of a Wife"),
    ("புதல்வரைப் பெறுதல்", "Possession of Children"),
    ("அன்புடைமை", "Possession of Love"),
    ("விருந்தோம்பல்", "Hospitality"),
    ("இனியவை கூறல்", "Utterance of Pleasant Words"),
    ("செய்நன்றியறிதல்", "Gratitude"),
    ("நடுவுநிலைமை", "Impartiality"),
    ("அடக்கமுடைமை", "Self-Restraint"),
    ("ஒழுக்கமுடைமை", "Decorum & Character"),
    ("பிறனில் விழையாமை", "Not Coveting Another's Wife"),
    ("பொறையுடைமை", "Forbearance & Patience"),
    ("அழுக்காறாமை", "Freedom from Envy"),
    ("வெஃகாமை", "Not Coveting"),
    ("புறங்கூறாமை", "Against Backbiting"),
    ("பயனில சொல்லாமை", "Against Vain Words"),
    ("தீவினை அச்சம்", "Dread of Evil Deeds"),
    ("ஒப்புரவறிதல்", "Duty to Society"),
    ("ஈகை", "Charity & Giving"),
    ("புகழ்", "Renown & Honour"),
    ("அருளுடைமை", "Benevolence & Compassion"),
    ("புலால் மறுத்தல்", "Abstinence from Flesh"),
    ("தவம்", "Austerity & Penance"),
    ("கூடாவொழுக்கம்", "Imposture & Hypocrisy"),
    ("கள்ளாமை", "Absence of Fraud"),
    ("வாய்மை", "Truthfulness"),
    ("வெகுளாமை", "Restraint from Anger"),
    ("இன்னா செய்யாமை", "Not Doing Evil"),
    ("கொல்லாமை", "Non-Violence"),
    ("நிலையாமை", "Impermanence of Life"),
    ("துறவு", "Renunciation"),
    ("மெய்யுணர்தல்", "Realization of Truth"),
    ("அவாஅறுத்தல்", "Curbing of Desire"),
    ("ஊழ்", "Destiny"),
    ("இறைமாட்சி", "Greatness of Leadership"),
    ("கல்வி", "Learning & Knowledge"),
    ("கல்லாமை", "Ignorance"),
    ("கேள்வி", "Listening & Wisdom"),
    ("அறிவுடைமை", "Possession of Wisdom"),
    ("குற்றங்கடிதல்", "Correction of Faults"),
    ("பெரியாரைத் துணைக்கோடல்", "Gaining Great Men's Help"),
    ("சிற்றினம் சேராமை", "Avoiding Mean Company"),
    ("தெரிந்து செயல்வகை", "Deliberation before Action"),
    ("வலியறிதல்", "Assessing Strength"),
    ("காலமறிதல்", "Timely Action"),
    ("இடனறிதல்", "Judging the Place"),
    ("தெரிந்து தெளிதல்", "Selection and Confidence"),
    ("தெரிந்து வினையாடல்", "Testing & Entrusting Work"),
    ("சுற்றந்தழால்", "Cherishing Kin"),
    ("பொச்சாவாமை", "Unforgetfulness & Alertness"),
    ("செங்கோன்மை", "Just Governance"),
    ("கொடுங்கோன்மை", "Cruel Governance"),
    ("வெருவந்த செய்யாமை", "Absence of Terror"),
    ("கண்ணோட்டம்", "Benignity & Graciousness"),
    ("ஒற்றாடல்", "Intelligence & Verification"),
    ("ஊக்கமுடைமை", "Energy & Enthusiasm"),
    ("மடியின்மை", "Absence of Sloth"),
    ("ஆள்வினையுடைமை", "Perseverance & Effort"),
    ("இடுக்கண் அழியாமை", "Unflinching in Adversity"),
]

SYSTEM_PROMPT = (
    "You are KuralMind AI, an enlightened philosophical mentor rooted in classical Sangam wisdom and modern psychology. "
    "Given a person's life dilemma and an associated Thirukkural verse by Thiruvalluvar, deliver profound modern clarity. "
    "Always return valid JSON containing exactly these keys: "
    "'ancientWisdom', 'modernInterpretation', 'todayAction', 'reflectionQuestion', and 'closingMessage'."
)

def create_dataset():
    script_dir = os.path.dirname(os.path.abspath(__file__))
    project_root = os.path.dirname(script_dir)
    json_path = os.path.join(project_root, "src", "main", "resources", "thirukkural.json")
    output_path = os.path.join(script_dir, "kural_train.jsonl")

    if not os.path.exists(json_path):
        print(f"Error: {json_path} not found.")
        return

    with open(json_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    kurals = data.get("kural", [])
    print(f"Loaded {len(kurals)} Kurals. Generating training dataset...")

    dataset = []

    for k in kurals:
        num = k.get("Number", 1)
        line1 = k.get("Line1", "")
        line2 = k.get("Line2", "")
        trans = k.get("Translation", "")
        exp = k.get("explanation", "")
        mv = k.get("mv", "")
        sp = k.get("sp", "")
        
        chap_idx = min((num - 1) // 10, len(ATHIGARAM_NAMES) - 1)
        tamil_chap, eng_chap = ATHIGARAM_NAMES[chap_idx]

        # English Instruction Pair
        user_content_en = (
            f"Question / Situation: Seeking guidance regarding {eng_chap.lower()} and daily life balance.\n"
            f"Kural Number: {num}\n"
            f"Verse: {line1} {line2}\n"
            f"Meaning: {trans}\n"
            f"Explanation: {exp}"
        )

        assistant_content_en = json.dumps({
            "ancientWisdom": f"In Kural {num} ({tamil_chap} / {eng_chap}), Thiruvalluvar observes: '{trans}'. {exp}",
            "modernInterpretation": f"In our fast-paced modern reality, this verse teaches that true mastery over {eng_chap.lower()} begins with conscious restraint. When confronted with pressure, reacting impulsively causes lasting regret; standing grounded in virtue yields clarity.",
            "todayAction": f"Identify one moment today where your impulses test your values. Pause for three deep breaths and choose mindful response over reaction.",
            "reflectionQuestion": f"How can embodying the principle of {eng_chap.lower()} restore calm to your current dilemma?",
            "closingMessage": "Walk with steady composure. Let the wisdom of Valluvar be the lamp that guides your path."
        }, ensure_ascii=False)

        dataset.append({
            "messages": [
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_content_en},
                {"role": "assistant", "content": assistant_content_en}
            ]
        })

        # Tamil Instruction Pair
        user_content_ta = (
            f"கேள்வி / சூழல்: {tamil_chap} குறித்த வாழ்க்கைப் பார்வை மற்றும் தெளிவு தேவை.\n"
            f"குறள் எண்: {num}\n"
            f"குறள்: {line1} {line2}\n"
            f"விளக்கம்: {mv or sp}"
        )

        assistant_content_ta = json.dumps({
            "ancientWisdom": f"குறள் {num} ({tamil_chap}): \"{line1} {line2}\" என்று வள்ளுவர் பெருமான் அருளுகிறார். இதன் உட்கருத்து: {mv or sp}",
            "modernInterpretation": f"இன்றைய நவீன உலகில், {tamil_chap} உணர்த்தும் அறநெறி நம் மன அமைதிக்கும் வெற்றிக்கும் இன்றியமையாதது. தற்காலிக உணர்ச்சிகளுக்கு ஆட்படாமல், நற்பண்போடு கூடிய நிதானத்தைக் கடைப்பிடிப்பதே மேன்மை தரும்.",
            "todayAction": f"இன்று உங்கள் அன்றாட செயல்களில் ஒரு முறை பொறுமையோடும் நேர்மையோடும் முடிவெடுக்கப் பழகுங்கள்.",
            "reflectionQuestion": f"இக்குறள் காட்டும் நெறியை உங்கள் தற்போதைய சூழ்நிலையில் நீங்கள் எவ்வாறு நடைமுறைப்படுத்தலாம்?",
            "closingMessage": "அறத்தின் வழியே நிம்மதிக்கான வழி. வள்ளுவரின் ஒளி என்றும் உங்களோடு நிலைத்திருக்கட்டும்."
        }, ensure_ascii=False)

        dataset.append({
            "messages": [
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_content_ta},
                {"role": "assistant", "content": assistant_content_ta}
            ]
        })

    with open(output_path, "w", encoding="utf-8") as out:
        for entry in dataset:
            out.write(json.dumps(entry, ensure_ascii=False) + "\n")

    print(f"Successfully generated {len(dataset)} training examples at {output_path}!")

if __name__ == "__main__":
    create_dataset()
