"""Lightweight proxy service that uses Hugging Face API to create embeddings.

Start with: uvicorn app:app --host 0.0.0.0 --port 8001
"""

import os
import requests
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

MODEL_NAME = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"
HF_API_URL = f"https://api-inference.huggingface.co/pipeline/feature-extraction/{MODEL_NAME}"
HF_TOKEN = os.getenv("HF_TOKEN")

app = FastAPI(title="KuralMind HuggingFace Proxy")

class EmbedRequest(BaseModel):
    text: str

class EmbedResponse(BaseModel):
    model: str
    dimension: int
    embedding: list[float]

@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "UP", "proxy": "huggingface", "token_configured": HF_TOKEN is not None}

@app.post("/embed", response_model=EmbedResponse)
def embed(request: EmbedRequest) -> EmbedResponse:
    if not HF_TOKEN:
        raise HTTPException(status_code=500, detail="HF_TOKEN environment variable is not set on the server.")

    text = request.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Text must not be empty.")

    # Call the free Hugging Face API
    headers = {"Authorization": f"Bearer {HF_TOKEN}"}
    payload = {"inputs": [f"query: {text}"]}
    
    response = requests.post(HF_API_URL, headers=headers, json=payload)
    
    if response.status_code != 200:
        raise HTTPException(status_code=response.status_code, detail=f"Hugging Face API error: {response.text}")
        
    result = response.json()
    
    # HF API returns a list of lists of floats for feature extraction
    if isinstance(result, list) and len(result) > 0 and isinstance(result[0], list):
        embedding = result[0]
    elif isinstance(result, list) and len(result) > 0 and isinstance(result[0], float):
        embedding = result
    else:
        raise HTTPException(status_code=500, detail=f"Unexpected response format from HF API: {result}")

    return EmbedResponse(model=MODEL_NAME, dimension=len(embedding), embedding=embedding)
