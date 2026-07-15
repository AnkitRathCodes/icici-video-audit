from app.audio.audio import extract_audio
from app.audio.transcriber import transcribe
from app.audio.PANfinding import extract_pan
from app.audio.llmtest import audit_speech


def run_audio_pipeline(video_path: str):

    # 1. video → audio
    audio_path = extract_audio(video_path)

    # 2. audio → text
    transcript = transcribe(audio_path)

    # 3. regex PAN extraction
    pan_result = extract_pan(transcript)

    # 4. LLM reasoning
    agent_result = audit_speech(
        transcript,
        pan_result["pan"]
    )

    return {
        "transcript": transcript,
        "pan": pan_result["pan"],
        "pan_found": pan_result["found"],
        "agent_report": agent_result
    }