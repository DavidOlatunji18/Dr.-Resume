from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from openai import OpenAI, RateLimitError, AuthenticationError, APIError
import PyPDF2
import io
import json
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="AI Resume Screener")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))


def extract_text_from_pdf(file_bytes: bytes) -> str:
    reader = PyPDF2.PdfReader(io.BytesIO(file_bytes))
    text = ""
    for page in reader.pages:
        text += page.extract_text() or ""
    return text


@app.post("/analyze")
async def analyze_resume(
    file: UploadFile = File(...),
    job_description: str = Form(...),
):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")

    file_bytes = await file.read()
    resume_text = extract_text_from_pdf(file_bytes)

    if not resume_text.strip():
        raise HTTPException(status_code=400, detail="Could not extract text from the PDF.")

    prompt = f"""You are an expert ATS (Applicant Tracking System) and resume analyzer.
Analyze the resume below against the provided job description and return a JSON response.

Resume:
{resume_text}

Job Description:
{job_description}

Return ONLY valid JSON with this exact structure (no extra keys):
{{
  "match_score": <integer 0-100 representing overall match percentage>,
  "matching_skills": [<skills present in both the resume and job description>],
  "missing_skills": [<skills required by the job description but absent from the resume>],
  "suggestions": [<specific, actionable suggestions to improve the resume for this role>],
  "ats_keywords": [<important ATS keywords extracted from the job description>]
}}"""

    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            response_format={"type": "json_object"},
            temperature=0.3,
        )
    except AuthenticationError:
        raise HTTPException(status_code=401, detail="Invalid OpenAI API key. Check your OPENAI_API_KEY in .env.")
    except RateLimitError:
        raise HTTPException(status_code=429, detail="OpenAI quota exceeded. Please check your plan and billing at platform.openai.com.")
    except APIError as e:
        raise HTTPException(status_code=502, detail=f"OpenAI API error: {str(e)}")

    result = json.loads(response.choices[0].message.content)
    return result


@app.get("/health")
def health():
    return {"status": "ok"}
