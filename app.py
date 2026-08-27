"""
AI Document Q&A Assistant - Flask Application
------------------------------------------------
Ties together the full RAG pipeline:

    PDF -> Text Extraction -> Chunking -> Embeddings -> FAISS
    Question -> Embedding -> FAISS Search -> LLM -> Answer

This is a small prototype meant to demonstrate the core RAG workflow
end to end, not a production system.
"""

import os
from flask import Flask, request, jsonify, render_template
from dotenv import load_dotenv
from werkzeug.utils import secure_filename

from services.pdf_processor import extract_text_from_pdf, PDFExtractionError
from services.chunker import chunk_text
from services.embedding_service import generate_embeddings, generate_single_embedding
from services.vector_store import VectorStore
from services.llm_service import generate_answer, LLMError

load_dotenv()

app = Flask(__name__)

UPLOAD_FOLDER = "uploads"
ALLOWED_EXTENSIONS = {"pdf"}
TOP_K = int(os.environ.get("TOP_K", 3))


os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# In-memory application state.
# This is a prototype: a single global vector store works fine for
# one user / one document at a time. A production app would key this
# per-user or per-session instead.
vector_store = VectorStore()
state = {
    "uploaded_pdf_path": None,
    "document_processed": False,
}


def allowed_file(filename: str) -> bool:
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/upload", methods=["POST"])
def upload():
    """Accept and save a PDF file."""
    if "file" not in request.files:
        return jsonify({"error": "No file was included in the request."}), 400

    file = request.files["file"]

    if file.filename == "":
        return jsonify({"error": "No file selected."}), 400

    if not allowed_file(file.filename):
        return jsonify({"error": "Only PDF files are supported."}), 400

    filename = secure_filename(file.filename)
    filepath = os.path.join(UPLOAD_FOLDER, filename)
    file.save(filepath)

    # Reset state for the new document.
    state["uploaded_pdf_path"] = filepath
    state["document_processed"] = False
    vector_store.reset()

    return jsonify({"message": f"'{filename}' uploaded successfully. Click 'Process Document' next."})


@app.route("/process", methods=["POST"])
def process():
    """Run the full ingestion pipeline: extract -> chunk -> embed -> index."""
    pdf_path = state.get("uploaded_pdf_path")
    if not pdf_path:
        return jsonify({"error": "No document has been uploaded yet."}), 400

    # 1. Extract text
    try:
        text = extract_text_from_pdf(pdf_path)
    except PDFExtractionError as e:
        return jsonify({"error": str(e)}), 400

    # 2. Chunk text
    chunks = chunk_text(text)
    if not chunks:
        return jsonify({"error": "Document produced no usable text chunks."}), 400

    # 3. Generate embeddings
    try:
        embeddings = generate_embeddings(chunks)
    except Exception as e:
        return jsonify({"error": f"Embedding generation failed: {e}"}), 500

    # 4. Build FAISS index
    try:
        vector_store.build_index(embeddings, chunks)
    except Exception as e:
        return jsonify({"error": f"Failed to build vector index: {e}"}), 500

    state["document_processed"] = True

    return jsonify({
        "message": "Document processed successfully. You can now ask questions.",
        "chunk_count": len(chunks),
    })


@app.route("/ask", methods=["POST"])
def ask():
    """Answer a question using the RAG pipeline."""
    if not state.get("document_processed") or not vector_store.is_ready():
        return jsonify({"error": "Please upload and process a document first."}), 400

    data = request.get_json(silent=True) or {}
    question = (data.get("question") or "").strip()

    if not question:
        return jsonify({"error": "Question cannot be empty."}), 400

    # Step 1: embed the question
    try:
        question_embedding = generate_single_embedding(question)
    except Exception as e:
        return jsonify({"error": f"Failed to embed question: {e}"}), 500

    # Step 2 & 3: search FAISS for relevant chunks
    try:
        relevant_chunks = vector_store.search(question_embedding, top_k=TOP_K,query=question)
    except Exception as e:
        return jsonify({"error": f"Vector search failed: {e}"}), 500

    # Step 4, 5, 6: build prompt, call LLM, return answer
    try:
        answer = generate_answer(question, relevant_chunks)
    except LLMError as e:
        return jsonify({"error": str(e)}), 500

    return jsonify({"answer": answer})


if __name__ == "__main__":
    app.run(debug=True, port=5000)
