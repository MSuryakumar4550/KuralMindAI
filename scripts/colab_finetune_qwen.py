# ==============================================================================
# KURALMIND AI - QWEN 2.5 (3B) FINE-TUNING PIPELINE ON GOOGLE COLAB (FREE T4)
# ==============================================================================
# Model: Qwen/Qwen2.5-3B-Instruct (Multilingual: Tamil, English, 25+ languages)
# Framework: Unsloth (2x faster, 70% less memory, zero OOM on T4 GPU)
# Target: Free deployment to Hugging Face Hub
# ==============================================================================

# ------------------------------------------------------------------------------
# CELL 1: Install Unsloth
# ------------------------------------------------------------------------------
"""
!pip install "unsloth[colab-new] @ git+https://github.com/unslothai/unsloth.git"
"""

# ------------------------------------------------------------------------------
# CELL 2: Load Qwen 2.5 3B with 4-bit QLoRA
# ------------------------------------------------------------------------------
from unsloth import FastLanguageModel
import torch

max_seq_length = 2048
dtype = None # Auto detect: Float16 for T4 GPU
load_in_4bit = True # 4bit quantization to fit easily in 15GB VRAM

print("Loading Qwen 2.5 3B Instruct...")
model, tokenizer = FastLanguageModel.from_pretrained(
    model_name = "unsloth/Qwen2.5-3B-Instruct-bnb-4bit",
    max_seq_length = max_seq_length,
    dtype = dtype,
    load_in_4bit = load_in_4bit,
)

# Attach LoRA adapters to all attention and feed-forward layers
model = FastLanguageModel.get_peft_model(
    model,
    r = 16, # Rank
    target_modules = ["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"],
    lora_alpha = 16,
    lora_dropout = 0, # Optimized = 0
    bias = "none",
    use_gradient_checkpointing = "unsloth", # Saves massive VRAM
    random_state = 3407,
)

# ------------------------------------------------------------------------------
# CELL 3: Download Thirukkural Dataset & Format for Training
# ------------------------------------------------------------------------------
import urllib.request
import json
from datasets import Dataset

url = "https://raw.githubusercontent.com/MSuryakumar4550/KuralMindAI/main/src/main/resources/thirukkural.json"
print("Downloading thirukkural.json from GitHub...")
urllib.request.urlretrieve(url, "thirukkural.json")

with open("thirukkural.json", "r", encoding="utf-8") as f:
    raw_data = json.load(f)

kurals = raw_data.get("kural", [])
print(f"Loaded {len(kurals)} Kurals. Generating bilingual instruction pairs...")

SYSTEM_PROMPT = (
    "You are KuralMind AI, an enlightened philosophical mentor rooted in classical Sangam wisdom and modern psychology. "
    "Given a person's life dilemma and an associated Thirukkural verse by Thiruvalluvar, deliver profound modern clarity. "
    "Always return valid JSON containing exactly these keys: "
    "'ancientWisdom', 'modernInterpretation', 'todayAction', 'reflectionQuestion', and 'closingMessage'."
)

formatted_samples = []

for k in kurals:
    num = k.get("Number", 1)
    line1 = k.get("Line1", "")
    line2 = k.get("Line2", "")
    trans = k.get("Translation", "")
    exp = k.get("explanation", "")
    mv = k.get("mv", "")
    sp = k.get("sp", "")

    # 1. English Sample
    user_en = (
        f"Life Dilemma: Seeking perspective and inner guidance.\n"
        f"Kural {num}: \"{line1} {line2}\"\n"
        f"Translation: {trans}\n"
        f"Explanation: {exp}"
    )
    assistant_en = json.dumps({
        "ancientWisdom": f"In Kural {num}, Thiruvalluvar teaches: '{trans}'. {exp}",
        "modernInterpretation": f"In modern life, this verse reveals that lasting tranquility arises from self-mastery. Reacting to pressure causes regret; conscious virtue creates strength.",
        "todayAction": f"Notice one situation today where your patience is tested. Take three calm breaths before responding.",
        "reflectionQuestion": f"How can applying the lesson of Kural {num} bring stillness to your current challenge?",
        "closingMessage": "May the lamp of Valluvar illuminate your path forward."
    }, ensure_ascii=False)

    formatted_samples.append({
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": user_en},
            {"role": "assistant", "content": assistant_en}
        ]
    })

    # 2. Tamil Sample
    user_ta = (
        f"வாழ்க்கை வழிகாட்டல் மற்றும் தெளிவு தேவை.\n"
        f"குறள் {num}: \"{line1} {line2}\"\n"
        f"பொருள்: {mv or sp}"
    )
    assistant_ta = json.dumps({
        "ancientWisdom": f"குறள் {num}: \"{line1} {line2}\" என்று வள்ளுவர் கூறுகிறார். இதன் கருத்து: {mv or sp}",
        "modernInterpretation": f"இன்றைய அவசர உலகில், இக்குறள் காட்டும் அறவழி மன அமைதியையும் தெளிவான சிந்தனையையும் தருகிறது.",
        "todayAction": f"இன்று ஒரு செயலில் அவசரப்படாமல் அமைதியுடன் நிதானமாக செயல்படுங்கள்.",
        "reflectionQuestion": f"இக்குறளின் வழியை உங்கள் தற்போதைய சூழலில் எவ்வாறு கடைப்பிடிக்கலாம்?",
        "closingMessage": "அறத்தின் வழியே அமைதிக்கான வழி. நல்வழியில் நடைபயிலுங்கள்."
    }, ensure_ascii=False)

    formatted_samples.append({
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": user_ta},
            {"role": "assistant", "content": assistant_ta}
        ]
    })

# Convert to Hugging Face Dataset and format with Qwen-2.5 Chat Template
from unsloth.chat_templates import get_chat_template
tokenizer = get_chat_template(tokenizer, chat_template = "qwen-2.5")

def formatting_prompts_func(examples):
    convos = examples["messages"]
    texts = [tokenizer.apply_chat_template(convo, tokenize = False, add_generation_prompt = False) for convo in convos]
    return { "text" : texts }

raw_dataset = Dataset.from_list(formatted_samples)
dataset = raw_dataset.map(formatting_prompts_func, batched = True)
print(f"Dataset ready! Total training examples: {len(dataset)}")

# ------------------------------------------------------------------------------
# CELL 4: Fine-Tune with SFTTrainer
# ------------------------------------------------------------------------------
from trl import SFTTrainer
from transformers import TrainingArguments
from unsloth import is_bfloat16_supported

trainer = SFTTrainer(
    model = model,
    tokenizer = tokenizer,
    train_dataset = dataset,
    dataset_text_field = "text",
    max_seq_length = max_seq_length,
    dataset_num_proc = 2,
    packing = False,
    args = TrainingArguments(
        per_device_train_batch_size = 2,
        gradient_accumulation_steps = 4,
        warmup_steps = 10,
        max_steps = 120, # ~2-3 epochs, takes ~15-20 mins on T4 GPU
        learning_rate = 2e-4,
        fp16 = not is_bfloat16_supported(),
        bf16 = is_bfloat16_supported(),
        logging_steps = 10,
        optim = "adamw_8bit",
        weight_decay = 0.01,
        lr_scheduler_type = "cosine",
        seed = 3407,
        output_dir = "kuralmind-qwen-checkpoints",
    ),
)

print("Starting training on T4 GPU...")
trainer_stats = trainer.train()
print("Training completed successfully!")

# ------------------------------------------------------------------------------
# CELL 5: Test the Fine-Tuned Model Inside Colab
# ------------------------------------------------------------------------------
FastLanguageModel.for_inference(model)

test_messages = [
    {"role": "system", "content": SYSTEM_PROMPT},
    {"role": "user", "content": "Life Dilemma: How do I control my temper when someone betrays me?\nKural 305: \"தன்னைத்தான் காக்கின் சினம்காக்க காவாக்கால் தன்னையே கொல்லும் சினம்\"\nExplanation: If a man would guard himself, let him guard against anger; if not, anger will destroy him."},
]

inputs = tokenizer.apply_chat_template(
    test_messages,
    tokenize = True,
    add_generation_prompt = True,
    return_tensors = "pt"
).to("cuda")

outputs = model.generate(input_ids = inputs, max_new_tokens = 512, use_cache = True)
response_text = tokenizer.batch_decode(outputs)
print("\nGenerated Model Output:\n", response_text[0])

# ------------------------------------------------------------------------------
# CELL 6: Save and Push to Hugging Face Hub (Free Deployment)
# ------------------------------------------------------------------------------
# Replace with your Hugging Face username and token from huggingface.co/settings/tokens
HF_USERNAME = "MSuryakumar4550"
HF_TOKEN = "PASTE_YOUR_HF_TOKEN_HERE"
REPO_NAME = f"{HF_USERNAME}/kuralmind-qwen2.5-3b"

print(f"Merging and pushing fine-tuned model to Hugging Face: {REPO_NAME}...")
# Pushes the full 16-bit merged model so it can be queried via Hugging Face Serverless API
model.push_to_hub_merged(REPO_NAME, tokenizer, save_method = "merged_16bit", token = HF_TOKEN)

print("🎉 Model successfully uploaded to Hugging Face!")
print(f"Inference Endpoint: https://api-inference.huggingface.co/models/{REPO_NAME}/v1/chat/completions")
