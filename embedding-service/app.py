"""Small local HTTP service that creates an embedding for a user question.

Start with: uvicorn app:app --host 0.0.0.0 --port 8001
"""

import os
os.environ["OMP_NUM_THREADS"] = "1"
os.environ["MKL_NUM_THREADS"] = "1"

import torch
torch.set_num_threads(1)

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from sentence_transformers import SentenceTransformer


MODEL_NAME = "intfloat/multilingual-e5-small"
app = FastAPI(title="KuralMind Local Embeddings")
model: SentenceTransformer | None = None


class EmbedRequest(BaseModel):
    text: str


class EmbedResponse(BaseModel):
    model: str
    dimension: int
    embedding: list[float]


@app.on_event("startup")
def load_model() -> None:
    global model
    # The model was downloaded during generation and is reused from the local cache.
    model = SentenceTransformer(MODEL_NAME, device="cpu")


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "UP" if model is not None else "STARTING"}


@app.post("/embed", response_model=EmbedResponse)
def embed(request: EmbedRequest) -> EmbedResponse:
    if model is None:
        raise HTTPException(status_code=503, detail="Embedding model is still loading.")

    text = request.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Text must not be empty.")

    vector = model.encode(f"query: {text}", normalize_embeddings=True)
    values = vector.tolist()
    return EmbedResponse(model=MODEL_NAME, dimension=len(values), embedding=values)
