"""
Embedding Service
------------------
Converts text into numerical vectors ("embeddings") that capture
semantic meaning.

Why this exists:
Computers can't compare "meaning" directly. Embeddings turn text like
"Minimum CGPA required is 7.0" into a fixed-length list of numbers,
e.g. [0.12, -0.34, 0.81, ...]. Chunks with similar meaning end up with
vectors that are close together in this numeric space, which is what
lets us do similarity search later with FAISS.

We use `all-MiniLM-L6-v2`, a small, fast sentence-transformers model
well-suited for a prototype (runs fine on CPU, ~384-dimension vectors).

The model is loaded once (module-level singleton) instead of being
reloaded on every request, since loading it is relatively slow.
"""

from sentence_transformers import SentenceTransformer
import numpy as np

MODEL_NAME = "all-MiniLM-L6-v2"

# Loaded once when this module is first imported.
_model = None


def _get_model() -> SentenceTransformer:
    global _model
    if _model is None:
        _model = SentenceTransformer(MODEL_NAME)
    return _model


def generate_embeddings(texts: list[str]) -> np.ndarray:
    """
    Generate embeddings for a list of text chunks.

    Input:
        texts (list[str]): document chunks or a user question.

    Output:
        np.ndarray: shape (len(texts), embedding_dim), dtype float32.
        FAISS requires float32, so we cast explicitly.
    """
    if not texts:
        raise ValueError("No text provided for embedding generation.")

    model = _get_model()
    embeddings = model.encode(texts, convert_to_numpy=True, show_progress_bar=False)
    return embeddings.astype("float32")


def generate_single_embedding(text: str) -> np.ndarray:
    """Convenience wrapper for embedding a single string (e.g. a question)."""
    return generate_embeddings([text])[0]
