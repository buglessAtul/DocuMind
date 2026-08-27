import os
from google import genai

MODEL_NAME = "gemini-3.6-flash"

PROMPT_TEMPLATE = """You are a document question-answering assistant.

Answer the user's question using ONLY the provided context below.

If the answer cannot be found in the context, clearly say that the
information is not available in the uploaded document.
Do not make up or infer information that isn't explicitly stated.

Context:
{context}

Question:
{question}

Answer:"""


class LLMError(Exception):
    """Raised when the LLM API call fails."""
    pass


def _get_client():
    api_key = os.environ.get("GEMINI_API_KEY")

    if not api_key:
        raise LLMError(
            "GEMINI_API_KEY is not set. Add it to your .env file."
        )

    return genai.Client(api_key=api_key)


def generate_answer(question: str, context_chunks: list[str]) -> str:

    if not context_chunks:
        return "I could not find this information in the uploaded document."

    context = "\n\n---\n\n".join(context_chunks)
    prompt = PROMPT_TEMPLATE.format(
        context=context,
        question=question
    )

    try:
        client = _get_client()

        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=prompt
        )

        return response.text.strip()

    except Exception as e:
        raise LLMError(f"LLM API call failed: {e}")