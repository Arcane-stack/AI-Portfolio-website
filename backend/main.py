from resume.profile_storage import load_resume_profile
import os
import secrets
import zipfile
from fastapi import Header
from io import BytesIO
from fastapi import Header
import pymupdf
import fitz
from docx import Document
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from resume.resume_extractor import parse_resume
from resume.profile_storage import save_resume_profile
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.encoders import jsonable_encoder
from pydantic import BaseModel,Field
from typing import Literal
from resume.resume_parser import My_Info
from chatbot.chatbot import get_chat_response
from jd_analyzer import analyze_job_description
from dotenv import load_dotenv
from fastapi import Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

load_dotenv()
print("Admin token loaded:", bool(os.getenv("ADMIN_UPLOAD_TOKEN")))

# --------------------------------
# FASTAPI APPLICATION
# --------------------------------

app = FastAPI(
    title="AI Portfolio Backend",
    description="Backend APIs for Portfolio Chatbot and JD Analyzer",
    version="1.0.0"
)

security = HTTPBearer()
# --------------------------------
# CORS CONFIGURATION
# --------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://ai-portfolio-frontend-qhbg.onrender.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# --------------------------------
# RESUME PROFILE LOADING
# --------------------------------
def extract_resume_text(file_bytes: bytes, filename: str) -> str:

    extension = filename.lower().rsplit(".", 1)[-1]

    if extension == "pdf":

        if not file_bytes.startswith(b"%PDF-"):
            raise ValueError("Invalid PDF file.")

        with fitz.open(
            stream=file_bytes,
            filetype="pdf"
        ) as pdf:

            text = "\n".join(
                page.get_text() for page in pdf
            )

    elif extension == "docx":

        try:
            with zipfile.ZipFile(BytesIO(file_bytes)) as docx_zip:
                if "word/document.xml" not in docx_zip.namelist():
                    raise ValueError("Invalid DOCX file.")
        except zipfile.BadZipFile:
            raise ValueError("Invalid DOCX file.")

        document = Document(BytesIO(file_bytes))

        text = "\n".join(
            paragraph.text
            for paragraph in document.paragraphs
        )

    else:
        raise ValueError("Only PDF and DOCX files are supported.")

    if not text.strip():
        raise ValueError("No readable text found in the resume.")

    return text
# --------------------------------
# REQUEST MODELS
# --------------------------------

class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str


class ChatRequest(BaseModel):
    question: str
    history: list[ChatMessage] = Field(default_factory=list)

# --------------------------------
# HOME API
# --------------------------------

@app.get("/")
def home():

    return {
        "message": "Welcome to AI Portfolio Backend!",
        "status": "running"
    }


# --------------------------------
# HEALTH CHECK API
# --------------------------------

@app.get("/api/health")
def health_check():

    return {
        "status": "success",
        "message": "Portfolio backend is running!"
    }


# --------------------------------
# CHATBOT API
# --------------------------------

@app.post("/api/chat")
def chat(request: ChatRequest):

    if not request.question.strip():
        raise HTTPException(
            status_code=400,
            detail="Question cannot be empty."
        )

    try:
        parsed_resume = load_resume_profile()

        conversation_history = [
            message.model_dump()
            for message in request.history[-20:]
        ]

        answer = "".join(
            get_chat_response(
                request.question,
                parsed_resume,
                conversation_history
            )
        )

        return {
            "status": "success",
            "question": request.question,
            "answer": answer
        }

    except Exception as e:
        print("Chatbot error:", e)

        raise HTTPException(
            status_code=500,
            detail="Unable to generate chatbot response."
        )


# --------------------------------
# JD ANALYZER API
# --------------------------------

@app.post("/api/analyze-jd")
async def analyze_jd(file: UploadFile = File(...)):

    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="No filename provided."
        )

    try:
        file_bytes = await file.read()

        if not file_bytes:
            raise HTTPException(
                status_code=400,
                detail="Uploaded file is empty."
            )

        # 10 MB upload limit
        if len(file_bytes) > 10 * 1024 * 1024:
            raise HTTPException(
                status_code=413,
                detail="File size exceeds the 10 MB limit."
            )

        parsed_resume = load_resume_profile()

        result = analyze_job_description(
            file_bytes=file_bytes,
            filename=file.filename,
            parsed_resume=parsed_resume
        )

        return {
            "status": "success",
            "filename": file.filename,
            "analysis": jsonable_encoder(result)
        }

    except HTTPException:
        raise

    except ValueError as e:
        raise HTTPException(
            status_code=400,
            detail=str(e)
        )

    except Exception as e:
        print("JD Analyzer error:", repr(e))

        raise HTTPException(
            status_code=500,
            detail="Unable to analyze the uploaded job description."
        )

    finally:
        await file.close()

@app.post("/api/admin/update-resume")
async def update_resume(
    file: UploadFile = File(...),
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    admin_token = os.getenv("ADMIN_UPLOAD_TOKEN")

    # Check whether the server has an admin token configured
    if not admin_token:
        raise HTTPException(
            status_code=500,
            detail="Admin upload is not configured."
        )

    # Verify authorization
    provided_token = credentials.credentials

    if not secrets.compare_digest(provided_token, admin_token):
        raise HTTPException(
            status_code=401,
            detail="Invalid admin token."
        )

    try:
        if not file.filename:
            raise HTTPException(
                status_code=400,
                detail="No filename provided."
            )

        # Read at most 5 MB + 1 byte to detect oversized uploads
        file_bytes = await file.read(5 * 1024 * 1024 + 1)

        if not file_bytes:
            raise HTTPException(
                status_code=400,
                detail="Uploaded file is empty."
            )

        if len(file_bytes) > 5 * 1024 * 1024:
            raise HTTPException(
                status_code=413,
                detail="File size exceeds the 5 MB limit."
            )

        # Extract resume text
        resume_text = extract_resume_text(
            file_bytes,
            file.filename
        )

        # Parse resume into the Pydantic model
        parsed_resume = parse_resume(resume_text)

        # Save the new profile to Supabase
        save_resume_profile(parsed_resume)

        return {
            "status": "success",
            "message": "Resume profile updated successfully.",
            "filename": file.filename,
            "updated_profile": parsed_resume.name
        }

    except HTTPException:
        raise

    except ValueError as e:
        raise HTTPException(
            status_code=400,
            detail=str(e)
        )

    except Exception as e:
        print("Resume update error:", repr(e))

        raise HTTPException(
            status_code=500,
            detail="Unable to update resume profile."
        )

    finally:
        await file.close()
