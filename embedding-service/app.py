"""Small local HTTP service that creates an embedding for a user question.

Start with: uvicorn app:app --host 0.0.0.0 --port 8001
"""

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from fastembed import TextEmbedding

MODEL_NAME = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"
app = FastAPI(title="KuralMind Local Embeddings")
model: TextEmbedding | None = None

class EmbedRequest(BaseModel):
    text: str

class EmbedResponse(BaseModel):
    model: str
    dimension: int
    embedding: list[float]

@app.on_event("startup")
def load_model() -> None:
    global model
    # FastEmbed uses ONNX runtime, which is highly optimized for memory and CPU
    model = TextEmbedding(model_name=MODEL_NAME, threads=1)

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

    # FastEmbed takes a list of strings and returns a generator of numpy arrays
    embeddings = list(model.embed([f"query: {text}"]))
    values = embeddings[0].tolist()
    
    return EmbedResponse(model=MODEL_NAME, dimension=len(values), embedding=values)
