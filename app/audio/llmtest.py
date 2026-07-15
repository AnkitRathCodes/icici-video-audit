# app/audio/llmtest.py

import requests

#local model os no .env right now , introduce new dependancy if we switch to azure openai
OLLAMA_URL = "http://host.docker.internal:11434/api/generate"

MODEL = "llama3.1:8b"


def audit_speech(transcript: str, pan: str | None):

    prompt = f"""
You are a banking KYC speech auditor.

Transcript:
{transcript}

Extracted PAN:
{pan}

Evaluate:

1. Was PAN clearly stated?
2. Was the PAN repeated or corrected?
3. Is the speech natural?
4. Are there suspicious signals?

Return ONLY JSON:

{{
    "pan_stated": true,
    "confidence": 0.95,
    "suspicious": false,
    "fraud_risk": "low"
}}
"""

    response = requests.post(
        OLLAMA_URL,
        json={
            "model": MODEL,
            "prompt": prompt,
            "stream": False
        }
    )

    response.raise_for_status()

    return response.json()["response"]