
from  config.settings import client, MODEL
from  resume.resume_parser import My_Info, schema
import json
from pathlib import Path
import pymupdf
import docx

#resume parsing 
def parse_resume(resume_text):
    system_prompt=f"""
    You are an Expert Resume Parser.
    Extract all the details from the resume based on it's meaning, 
    not only based on the section headings.

    Return only valid JSON matching this schema:
    {schema}

    IMPORTANT RULES:
    1.Do NOT invent information.
    2.If a value is missing, return null.
    3.If a list has no information return an empty list.
    4.Include internships inside experience.
    5.Extract skills mentioned across the entire resume.
    """
    user_prompt = f"""
    Parse the following resume:
    {resume_text}
    """
    message_system={
    "role":"system",
    "content":system_prompt
    }
    response_format={
    "type":"json_object"
    }
    message = {
    "role":"user",
    "content":user_prompt
    }
    messages = [message_system,message]
    response2= client.chat.completions.create(model=MODEL,messages= messages,response_format = response_format)
    resume_json = response2.choices[0].message.content
    raw_output = resume_json
    data_file2 = json.loads(raw_output)
    # print(data_file2)
    analyzed_json_resume = My_Info(**data_file2)
    return analyzed_json_resume




def get_text_from_file(file_path: str) -> str:
    ext = Path(file_path).suffix.lower()

    if ext == ".pdf":
        with pymupdf.open(file_path) as pdf:
            return "\n".join(page.get_text("text") for page in pdf).strip()

    elif ext == ".docx":
        doc = docx.Document(file_path)
        paragraphs = [p.text for p in doc.paragraphs if p.text.strip()]
        
        # Also grab text inside tables (common in resume templates)
        for table in doc.tables:
            for row in table.rows:
                paragraphs.append(" | ".join(cell.text.strip() for cell in row.cells if cell.text.strip()))
                
        return "\n".join(paragraphs).strip()

    raise ValueError(f"Unsupported file type: {ext}")

# Usage
resume_folder = Path("resume_file")

for file_path in resume_folder.iterdir():
    if file_path.suffix.lower() not in [".pdf",".docx"] :
        continue
    # print("\nProcesing:",file_path.name)
    resume_text = get_text_from_file(file_path)
    parsed_resume = parse_resume(resume_text)


