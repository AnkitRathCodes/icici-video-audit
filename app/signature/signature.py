from app.signature.signature_quality import (
    check_signature_quality
)

from app.signature.signature_match import (
    compare_signatures
)


def verify_signature(
    reference_path: str,
    submitted_path: str
):

    quality_result = check_signature_quality(
        submitted_path
    )

    match_result = compare_signatures(
        reference_path,
        submitted_path
    )

    passed = (
        quality_result["passed"]
        and match_result["match"]
    )

    return {
        "passed": passed,
        "quality": quality_result,
        "match": match_result
    }