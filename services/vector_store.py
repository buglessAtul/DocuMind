"""
Vector Store Service (FAISS)
------------------------------
Stores chunk embeddings and performs hybrid similarity search.

Why this exists:
FAISS performs semantic similarity search using embeddings. For
structured documents such as tickets, invoices, and forms, exact
keyword matches can also be useful. Therefore, this service combines:

    1. FAISS semantic similarity
    2. Keyword overlap

This improves retrieval when the user asks questions containing
specific terms such as "PNR", "train name", "coach", etc.
"""

import faiss
import numpy as np
import re

DEFAULT_TOP_K = 8


class VectorStore:
    def __init__(self):
        self.index = None
        self.chunks = []
        self.dimension = None

    def build_index(self, embeddings: np.ndarray, chunks: list[str]) -> None:
        """
        Build a FAISS index from document chunk embeddings.
        """
        if len(embeddings) != len(chunks):
            raise ValueError("Number of embeddings must match number of chunks.")

        self.dimension = embeddings.shape[1]
        self.index = faiss.IndexFlatL2(self.dimension)
        self.index.add(embeddings)
        self.chunks = chunks

    def is_ready(self) -> bool:
        return self.index is not None and self.index.ntotal > 0

    def search(
        self,
        query_embedding: np.ndarray,
        top_k: int = DEFAULT_TOP_K,
        query: str = ""
    ) -> list[str]:
        """
        Perform hybrid retrieval using:

        1. FAISS semantic similarity
        2. Keyword overlap

        Returns the most relevant document chunks.
        """

        if not self.is_ready():
            raise RuntimeError(
                "Vector store is empty. Process a document first."
            )

        # -----------------------------
        # 1. FAISS semantic search
        # -----------------------------

        query_vector = np.array([query_embedding]).astype("float32")

        k = min(top_k, len(self.chunks))

        distances, indices = self.index.search(query_vector, k)

        faiss_results = [
            (int(index), float(distances[0][rank]))
            for rank, index in enumerate(indices[0])
            if index != -1
        ]

        # -----------------------------
        # 2. Keyword matching
        # -----------------------------

        stop_words = {
            "what", "is", "the", "a", "an",
            "of", "to", "in", "on", "for",
            "and", "or", "are", "was", "were",
            "who", "where", "when", "which", "how"
        }

        query_words = {
            word.lower()
            for word in re.findall(r"\b[a-zA-Z0-9]+\b", query)
            if word.lower() not in stop_words
        }

        keyword_scores = []

        for index, chunk in enumerate(self.chunks):

            chunk_words = {
                word.lower()
                for word in re.findall(
                    r"\b[a-zA-Z0-9]+\b",
                    chunk
                )
            }

            overlap = len(query_words & chunk_words)

            if overlap > 0:
                keyword_scores.append((index, overlap))

        keyword_scores.sort(
            key=lambda item: item[1],
            reverse=True
        )

        # -----------------------------
        # 3. Combine results
        # -----------------------------

        selected_indices = []

        # Give priority to chunks containing
        # exact words from the user's question.
        for index, score in keyword_scores:
            if index not in selected_indices:
                selected_indices.append(index)

        # Add semantic FAISS results.
        for index, distance in faiss_results:
            if index not in selected_indices:
                selected_indices.append(index)

        # Limit the final number of chunks.
        selected_indices = selected_indices[
            :min(top_k, len(self.chunks))
        ]

        return [
            self.chunks[index]
            for index in selected_indices
        ]

    def reset(self) -> None:
        """Clear the vector store for a new document."""
        self.index = None
        self.chunks = []
        self.dimension = None