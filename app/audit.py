from app.vision.detector import detect_multiple_people
from app.vision.face import check_face_presence
from app.vision.face import check_same_person

from app.audio.pipeline import run_audio_pipeline


def run_vision_pipeline(video_path: str):

    people_result = detect_multiple_people(video_path)
    face_present_result = check_face_presence(video_path)
    same_person_result = check_same_person(video_path)

    return {
        "multiple_people": people_result,
        "face_presence": face_present_result,
        "same_person": same_person_result
    }


def compute_vision_pass(vision_results: dict):

    return (
        not vision_results["multiple_people"]["flagged"]
        and vision_results["face_presence"]["passed"]
        and vision_results["same_person"]["passed"]
    )


def auditor(video_path: str):

    # -------------------------
    # VISION PIPELINE
    # -------------------------
    vision_results = run_vision_pipeline(video_path)
    vision_passed = compute_vision_pass(vision_results)

    # -------------------------
    # AUDIO PIPELINE
    # -------------------------
    audio_results = run_audio_pipeline(video_path)

    audio_passed = (
        audio_results["pan_found"] is True
        and audio_results["agent_report"] is not None
    )

    # -------------------------
    # FINAL DECISION (simple rule for now)
    # -------------------------
    passed = vision_passed and audio_passed

    return {
        "audit_status": "completed",
        "passed": passed,

        "checks": {
            "vision": {
                "passed": vision_passed,
                "details": vision_results
            },

            "audio": {
                "passed": audio_passed,
                "details": audio_results
            }
        }
    }



