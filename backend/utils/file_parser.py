import os
from PyPDF2 import PdfReader
from docx import Document


def extract_text(file_path):
    """
    Extract text from PDF, DOCX or TXT.
    """

    extension = os.path.splitext(file_path)[1].lower()

    if extension == ".pdf":
        return extract_pdf(file_path)

    elif extension == ".docx":
        return extract_docx(file_path)

    elif extension == ".txt":
        return extract_txt(file_path)

    else:
        raise ValueError("Unsupported file type")


def extract_pdf(file_path):
    reader = PdfReader(file_path)

    text = ""

    for page in reader.pages:
        extracted = page.extract_text()
        if extracted:
            text += extracted + "\n"

    return text


def extract_docx(file_path):
    doc = Document(file_path)

    return "\n".join(
        paragraph.text
        for paragraph in doc.paragraphs
    )


def extract_txt(file_path):
    with open(file_path, "r", encoding="utf-8") as file:
        return file.read()