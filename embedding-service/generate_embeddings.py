"""Create reusable local embeddings for every Kural.

Run this script once from the project root while the kural-embeddings Python
environment is activated. It never calls Gemini or another paid API.
"""

from __future__ import annotations

import json
from pathlib import Path

from sentence_transformers import SentenceTransformer


PROJECT_ROOT = Path(__file__).resolve().parent.parent
SOURCE_FILE = PROJECT_ROOT / "src" / "main" / "resources" / "thirukkural.json"
OUTPUT_FILE = PROJECT_ROOT / "src" / "main" / "resources" / "kural-embeddings.json"
MODEL_NAME = "intfloat/multilingual-e5-small"


def kural_text(kural: dict) -> str:
    """Build the same searchable text for each Kural every time."""
    fields = (
        "Line1",
        "Line2",
        "Translation",
        "explanation",
        "couplet",
        "mv",
        "sp",
        "mk",
        "transliteration1",
        "transliteration2",
    )
    return " ".join(str(kural[field]).strip() for field in fields if kural.get(field)).strip()


def main() -> None:
    if not SOURCE_FILE.exists():
        raise FileNotFoundError(f"Could not find Kural source file: {SOURCE_FILE}")

    with SOURCE_FILE.open("r", encoding="utf-8") as source:
        kurals = json.load(source).get("kural", [])

    if len(kurals) != 1330:
        raise ValueError(f"Expected 1330 Kurals, but found {len(kurals)}.")

    print("Loading the free local embedding model. The first run downloads it once...")
    model = SentenceTransformer(MODEL_NAME)

    passages = [f"passage: {kural_text(kural)}" for kural in kurals]
    print(f"Creating embeddings for {len(passages)} Kurals. This may take a few minutes...")
    vectors = model.encode(passages, batch_size=32, normalize_embeddings=True, show_progress_bar=True)

    output = {
        "model": MODEL_NAME,
        "dimension": int(len(vectors[0])),
        "count": len(kurals),
        "embeddings": [
            {"kuralId": int(kural["Number"]), "vector": vector.tolist()}
            for kural, vector in zip(kurals, vectors, strict=True)
        ],
    }

    with OUTPUT_FILE.open("w", encoding="utf-8") as destination:
        json.dump(output, destination, ensure_ascii=False, separators=(",", ":"))

    print(f"Done. Saved {output['count']} vectors of dimension {output['dimension']} to:")
    print(OUTPUT_FILE)


if __name__ == "__main__":
    main()
