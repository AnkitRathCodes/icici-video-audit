from fastapi import FastAPI, UploadFile, File, HTTPException
from pathlib import Path
import shutil

from app.audit import auditor
from app.signature.signature import verify_signature

app = FastAPI(
    title="ICICI Video Audit Service",
    version="1.0.0"
)

VIDEO_DIR = Path("vids")
VIDEO_DIR.mkdir(exist_ok=True)


@app.get("/")
def root():
    return {
        "service": "video-audit",
        "status": "running"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }


@app.post("/audit")
async def audit_video(
    file: UploadFile = File(...)
):
    allowed_extensions = (
        ".mp4",
        ".avi",
        ".mov",
        ".mkv"
    )

    if not file.filename.lower().endswith(
        allowed_extensions
    ):
        raise HTTPException(
            status_code=400,
            detail="Unsupported video format"
        )

    file_path = VIDEO_DIR / file.filename

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(
            file.file,
            buffer
        )

    result = auditor(
        str(file_path)
    )

    return result


SIGNATURE_DIR = Path("signatures")
SIGNATURE_DIR.mkdir(exist_ok=True)


@app.post("/signature-verify")
async def signature_verify(
    reference: UploadFile = File(...),
    submitted: UploadFile = File(...)
):

    allowed_extensions = (
        ".png",
        ".jpg",
        ".jpeg"
    )

    if (
        not reference.filename.lower().endswith(allowed_extensions)
        or
        not submitted.filename.lower().endswith(allowed_extensions)
    ):
        raise HTTPException(
            status_code=400,
            detail="Unsupported image format"
        )

    reference_path = (
        SIGNATURE_DIR
        / f"ref_{reference.filename}"
    )

    submitted_path = (
        SIGNATURE_DIR
        / f"sub_{submitted.filename}"
    )

    with open(reference_path, "wb") as buffer:
        shutil.copyfileobj(
            reference.file,
            buffer
        )

    with open(submitted_path, "wb") as buffer:
        shutil.copyfileobj(
            submitted.file,
            buffer
        )

    result = verify_signature(
        str(reference_path),
        str(submitted_path)
    )

    return result