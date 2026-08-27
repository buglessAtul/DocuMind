# AI Document Q&A Assistant

A small Retrieval-Augmented Generation (RAG) prototype that lets you upload a PDF and ask questions about its contents.

> Built as a hands-on RAG prototype to learn document retrieval, embeddings, vector similarity search, and LLM integration. Not a production-scale system.

## Overview

Upload a PDF, click "Process Document," then ask natural-language questions about what's in it. The app retrieves the most relevant chunks of the document and asks an LLM to answer strictly from that context — if the answer isn't in the document, it says so instead of guessing.

## Features

- PDF upload
- Text extraction (`pypdf`)
- Text chunking with overlap
- Sentence-transformer embeddings (`all-MiniLM-L6-v2`)
- FAISS similarity search
- RAG-based question answering
- LLM integration (Anthropic API)
- Simple HTML/CSS/JS web interface

## Architecture

```
Document -> Text Extraction -> Chunking -> Embeddings -> FAISS Index
Question -> Embedding -> FAISS Search -> Top-k Chunks -> LLM -> Answer
```

- **`services/pdf_processor.py`** — extracts text from the uploaded PDF.
- **`services/chunker.py`** — splits text into overlapping word chunks.
- **`services/embedding_service.py`** — turns text into vectors using sentence-transformers.
- **`services/vector_store.py`** — stores vectors in a FAISS index and performs similarity search.
- **`services/llm_service.py`** — builds the RAG prompt and calls the LLM.
- **`app.py`** — Flask routes wiring the pipeline together.

## Installation

```bash
# Clone the repo
git clone <your-repo-url>
cd ai-document-qa

# Create and activate a virtual environment
python -m venv venv
source venv/bin/activate        # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

## Environment Variables

Copy the example file and add your API key:

```bash
cp .env.example .env
```

Then edit `.env`:

```
ANTHROPIC_API_KEY=your_actual_key_here
TOP_K=3
```

Never commit your real `.env` file — it's already excluded via `.gitignore`.

## Running the Application

```bash
python app.py
```

Then open your browser at:

```
http://127.0.0.1:5000
```

## Example

```
Question:
What is the minimum CGPA required?

Answer:
The minimum required CGPA is 7.0.
```

If the document doesn't contain the answer:

```
Question:
What is the company's revenue?

Answer:
I could not find this information in the uploaded document.
```

## Limitations

This is a learning/prototype project, not a production-scale RAG system:

- No OCR — PDFs must contain selectable text, not scanned images.
- Single global vector store — one document at a time, no multi-user isolation.
- No persistence — the FAISS index lives in memory and resets on restart.
- No authentication, no database, no distributed infrastructure.
- Uses a brute-force FAISS index (`IndexFlatL2`), fine for small documents but not optimized for huge corpora.

## Interview Questions This Project Prepares You For

See below, or ask the author for the full list generated alongside this project.
