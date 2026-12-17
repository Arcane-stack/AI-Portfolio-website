
from pathlib import Path
import pymupdf 
from docx import Document
def Extract_document_text(file_bytes: bytes, file_name:str) -> str:
    ext = Path(file_name).suffix.lower()

    if ext == ".pdf":
        with pymupdf.open(stream=file_bytes,filetype="pdf") as pdf:
            text = "\n".join(page.get_text("text") for page in pdf)

    elif ext == ".docx":
        document = Document(io.BytesIO(file_bytes))

        paragraphs = [
            paragraph.text
            for paragraph in document.paragraphs
            if paragraph.text.strip()
        ]
        
        for table in document.tables:
            for row in table.rows:

                row_text = " | ".join(
                    cell.text.strip()
                    for cell in row.cells
                    if cell.text.strip()
                )

                if row_text:
                    paragraphs.append(row_text)

        text = "\n".join(paragraphs)
    elif ext == ".txt":
        text = file_bytes.decode("utf-8-sig")
    else:
        raise ValueError(f"Unsupported file type: {ext}")
    text = text.strip()
    if len(text) < 100:
        raise ValueError(
            "The uploaded document contains insufficient text."
        )

    return text
    
