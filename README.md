# AI Portfolio Chatbot & Job Description Analyzer

An AI-powered personal portfolio application that allows recruiters and visitors to interact with a candidate's professional profile through a conversational chatbot. It also analyzes job descriptions and evaluates how well a candidate's resume matches a particular role.

Built using **React, FastAPI, Groq, Pydantic, and Supabase**.

## Live Demo

- **Frontend:** https://ai-portfolio-frontend-qhbg.onrender.com
- **Backend API:** https://ai-portfolio-backend-62aj.onrender.com
- **API Documentation:** https://ai-portfolio-backend-62aj.onrender.com/docs

## Features

### 1. AI Portfolio Chatbot

- Acts as an AI representative of the candidate.
- Answers questions about professional experience, education, technical skills, projects, achievements, and certifications.
- Uses resume-derived information to generate responses.
- Maintains conversation context to understand follow-up questions.
- Restricts responses to relevant professional topics.
- Uses Groq language models to generate responses.

### 2. Job Description Analyzer

- Upload job descriptions in PDF or DOCX format.
- Extracts text from uploaded documents.
- Classifies whether an uploaded document is a genuine job description.
- Extracts structured information, including:
  - Job title
  - Required skills
  - Preferred skills
  - Qualifications
  - Responsibilities
  - Experience requirements
- Compares job requirements against the candidate's resume.
- Identifies matching and missing skills.
- Generates a structured analysis of the candidate's suitability for the role.

### 3. Resume Management

- Extracts structured information from resumes.
- Uses Pydantic models for data validation.
- Stores candidate profiles in Supabase PostgreSQL.
- Supports resume updates through a protected admin API.
- Loads the latest stored resume profile for chatbot conversations and JD analysis.

## Tech Stack

| Component | Technology |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Backend | Python, FastAPI |
| AI Model Provider | Groq |
| Data Validation | Pydantic |
| Database | Supabase PostgreSQL |
| Resume Processing | PyMuPDF, python-docx |
| Deployment | Render |
| API Communication | REST API |

## Architecture

```text
                    USER
                      |
                      v
               REACT FRONTEND
                      |
                 REST APIs
                      |
                      v
                FASTAPI BACKEND
                      |
          +-----------+-----------+
          |                       |
          v                       v
    CHATBOT MODULE          JD ANALYZER
          |                       |
          v                       v
       GROQ AI              DOCUMENT PROCESSING
                                  |
                                  v
                             JD EXTRACTION
                                  |
                                  v
                             SKILL MATCHING
                                  |
                                  v
                              JD REPORT
          |
          v
     SUPABASE DATABASE
          |
          v
     RESUME PROFILE
```

## Project Structure

```text
AI-Portfolio-website/
│
├── backend/
│   ├── chatbot/
│   │   ├── __init__.py
│   │   ├── chatbot.py
│   │   └── prompts.py
│   │
│   ├── config/
│   │   ├── settings.py
│   │   └── supabase_client.py
│   │
│   ├── jd_analyzer/
│   │   ├── document_processor.py
│   │   ├── jd_extractor.py
│   │   ├── jd_schema.py
│   │   ├── skill_matcher.py
│   │   ├── scoring.py
│   │   └── report_generator.py
│   │
│   ├── resume/
│   │   ├── resume_extractor.py
│   │   ├── resume_parser.py
│   │   └── resume_storage.py
│   │
│   └── main.py
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   └── ...
│   ├── package.json
│   └── ...
│
├── requirements.txt
├── .gitignore
├── README.md
└── .python-version
```

*The structure above shows the main modules. Individual frontend components and supporting files may vary.*

## Getting Started

Follow these instructions to run the project locally.

### Prerequisites

Make sure you have installed:

- Python 3.11 or later
- Node.js and npm
- Git
- A Groq API key
- A Supabase account

### 1. Clone the Repository

```bash
git clone https://github.com/Arcane-stack/AI-Portfolio-website.git
cd AI-Portfolio-website
```

### 2. Set Up the Backend

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

**Windows:**

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
```

**macOS / Linux:**

```bash
python3 -m venv .venv
source .venv/bin/activate
```

Install the dependencies:

```bash
pip install -r ../requirements.txt
```

### 3. Configure Environment Variables

Create a `.env` file inside the `backend` directory.

Add the following variables:

```env
GROQ_API_KEY=your_groq_api_key

SUPABASE_URL=your_supabase_project_url
SUPABASE_KEY=your_supabase_key

ADMIN_UPLOAD_TOKEN=your_secure_admin_token
```

Get your credentials from:

- [Groq Console](https://console.groq.com/keys)
- [Supabase Dashboard](https://supabase.com/dashboard)

**Important:** Never commit your `.env` file or expose API keys in frontend code.

### 4. Configure Supabase

Create a Supabase project.

Open the SQL Editor and execute:

```sql
CREATE TABLE public.resume_profiles (
    id TEXT PRIMARY KEY,
    profile JSONB NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.resume_profiles
ENABLE ROW LEVEL SECURITY;
```

The application stores the structured resume profile in the `resume_profiles` table.

Make sure your backend credentials have the necessary permissions to read and update this table. Keep privileged database credentials exclusively on the backend.

### 5. Start the Backend

From the `backend` directory, run:

```bash
uvicorn main:app --reload
```

The backend will be available at:

```text
http://127.0.0.1:8000
```

Open the interactive API documentation:

```text
http://127.0.0.1:8000/docs
```

### 6. Upload Your Resume

Before using the chatbot or JD analyzer, upload a resume to populate the Supabase profile.

Use the protected endpoint:

```text
POST /api/admin/update-resume
```

In Swagger UI:

1. Open `/docs`.
2. Find `/api/admin/update-resume`.
3. Authorize using your `ADMIN_UPLOAD_TOKEN` as a Bearer token.
4. Select your resume PDF or DOCX file.
5. Execute the request.

The backend extracts and parses the resume, validates the structured profile, and saves it to Supabase.

### 7. Set Up the Frontend

Open another terminal from the project root:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the `frontend` directory:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the development server:

```bash
npm run dev
```

Open the local frontend URL shown in your terminal, usually:

```text
http://localhost:5173
```

You can now interact with the portfolio chatbot and upload job descriptions.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Backend root endpoint |
| GET | `/api/health` | Health check |
| POST | `/api/chat` | Send a message to the portfolio chatbot |
| POST | `/api/analyze-jd` | Upload and analyze a job description |
| POST | `/api/admin/update-resume` | Upload and update the stored resume profile |

### Chat API

**Endpoint:**

```http
POST /api/chat
```

Example request:

```json
{
  "question": "Tell me about the candidate's projects.",
  "history": []
}
```

The `history` field can contain previous user and assistant messages to preserve conversational context.

### Job Description Analysis API

**Endpoint:**

```http
POST /api/analyze-jd
```

Send a `multipart/form-data` request with a file field named:

```text
file
```

Supported document formats:

- PDF
- DOCX

### Resume Update API

**Endpoint:**

```http
POST /api/admin/update-resume
```

This endpoint requires Bearer token authentication and accepts a resume file.

## Deployment

The application can be deployed using [Render](https://render.com/).

### Backend Deployment

1. Create a new Render Web Service.
2. Connect your GitHub repository.
3. Select the `master` branch.
4. Set the build command:

```bash
pip install -r requirements.txt
```

5. Set the start command:

```bash
cd backend && uvicorn main:app --host 0.0.0.0 --port $PORT
```

6. Add the following environment variables in Render:

```text
GROQ_API_KEY
SUPABASE_URL
SUPABASE_KEY
ADMIN_UPLOAD_TOKEN
```

7. Deploy the backend.

### Frontend Deployment

1. Create a new Render Static Site.
2. Connect the same GitHub repository.
3. Set the root directory to `frontend`.
4. Set the build command:

```bash
npm install && npm run build
```

5. Set the publish directory:

```text
dist
```

6. Add the environment variable:

```env
VITE_API_BASE_URL=https://your-backend-service.onrender.com
```

7. Deploy the frontend.

### Configure CORS

Add your deployed frontend URL to the backend's CORS configuration:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://your-frontend-service.onrender.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)
```

Replace the example URL with your actual frontend URL and redeploy the backend.

## Customize and Build Your Own Version

You can use this project as a starting point for your own AI-powered portfolio.

1. Fork or clone the repository.
2. Create your own Groq API key and Supabase project.
3. Configure the environment variables.
4. Update the resume extraction and Pydantic schema to support your profile.
5. Upload your resume through the admin endpoint.
6. Customize the chatbot instructions in `backend/chatbot/prompts.py`.
7. Customize the JD extraction and matching logic in `backend/jd_analyzer/`.
8. Update the React frontend to match your portfolio design.
9. Deploy your own backend and frontend.

**Note:** Replace candidate-specific information and prompt instructions with your own professional profile before publishing your version.

## Security Notes

- Never commit API keys, tokens, or `.env` files.
- Keep privileged Supabase credentials on the backend.
- Protect the resume update endpoint with a strong admin token.
- Configure CORS to allow only trusted frontend origins.
- Do not expose private resume information or administrative endpoints unnecessarily.

## Future Improvements

Potential improvements include:

- More detailed resume-to-JD matching.
- Improved scoring and skill categorization.
- Support for additional resume formats.
- More advanced conversation memory.
- Authentication and an administrative dashboard.
- More detailed visual reports for job description analysis.

## Contributing

Contributions, suggestions, and improvements are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Commit and push your changes.
5. Open a pull request describing your improvements.

## License

This project does not currently specify a license.

If you want others to reuse, modify, and distribute the project, consider adding an [MIT License](https://opensource.org/license/mit) and a `LICENSE` file to the repository.

# TRY IT OUT 
## LINK
### https://ai-portfolio-frontend-qhbg.onrender.com/
### PREVIEW
<img width="1917" height="920" alt="image" src="https://github.com/user-attachments/assets/2256a5c0-0368-4f27-a9c9-6ca1f980b5c4" />

<img width="1917" height="926" alt="image" src="https://github.com/user-attachments/assets/90bae037-0079-425e-a341-4a4212b2b66b" />
