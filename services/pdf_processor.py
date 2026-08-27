"""
PDF Processing Service
-----------------------
Responsible for extracting raw text from an uploaded PDF file.

Why this exists:
Before we can search or answer questions about a document, we need
its content in plain text form. PDFs store text in a page-based binary
format, so we use `pypdf` to read each page and pull out the text.
"""

from pypdf import PdfReader


class PDFExtractionError(Exception):
    """Raised when a PDF cannot be read or contains no usable text."""
    pass


def extract_text_from_pdf(pdf_path: str) -> str:
    """
    Extract text from every page of a PDF file.

    Input:
        pdf_path (str): path to the PDF file on disk.

    Output:
        str: the combined text of all pages, separated by newlines.

    Raises:
        PDFExtractionError: if the file can't be read, or if no
        text could be extracted from any page (e.g. a scanned PDF
        with no selectable text — OCR would be needed for that,
        which is out of scope for this prototype).
    """
    try:
        reader = PdfReader(pdf_path)
    except Exception as e:
        raise PDFExtractionError(f"Could not read PDF file: {e}")

    if len(reader.pages) == 0:
        raise PDFExtractionError("The PDF has no pages.")

    all_text = []
    for page_number, page in enumerate(reader.pages, start=1):
        try:
            page_text = page.extract_text()
        except Exception:
            # Some pages can fail to parse individually; skip them
            # instead of failing the whole document.
            page_text = None

        if page_text and page_text.strip():
            all_text.append(page_text.strip())
        # Empty pages (images, blank pages) are simply skipped.

    combined_text = "\n\n".join(all_text)

    if not combined_text.strip():
        raise PDFExtractionError(
            "No extractable text was found in this PDF. "
            "It may be a scanned/image-based document, which this "
            "prototype does not support (no OCR)."
        )

    return combined_text
