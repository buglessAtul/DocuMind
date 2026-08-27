"""
Text Chunking Service
----------------------
Splits large document text into smaller overlapping chunks.

Why this exists:
Large documents are divided into smaller chunks so that relevant
pieces of information can be retrieved efficiently instead of sending
the entire document to the LLM. Smaller chunks also produce more
focused embeddings — a chunk about "CGPA requirements" will have a
different embedding than one about "hostel fees", which makes
similarity search more accurate.

Config (word-based, easy to reason about, adjustable below):
    CHUNK_SIZE: target number of words per chunk
    CHUNK_OVERLAP: number of words repeated between consecutive chunks
"""

CHUNK_SIZE = 150       # ~roughly 500-800 characters of English text
CHUNK_OVERLAP = 30     # overlap so context isn't lost at chunk edges


def chunk_text(text: str, chunk_size: int = CHUNK_SIZE, overlap: int = CHUNK_OVERLAP) -> list[str]:
    """
    Split text into overlapping word-based chunks.

    Input:
        text (str): the full extracted document text.
        chunk_size (int): number of words per chunk.
        overlap (int): number of words shared between consecutive chunks.

    Output:
        list[str]: a list of text chunks.
    """
    words = text.split()

    if not words:
        return []

    if overlap >= chunk_size:
        raise ValueError("overlap must be smaller than chunk_size")

    chunks = []
    start = 0
    step = chunk_size - overlap

    while start < len(words):
        end = start + chunk_size
        chunk_words = words[start:end]
        chunks.append(" ".join(chunk_words))
        start += step

    return chunks
