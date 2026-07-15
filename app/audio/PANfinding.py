import re


PAN_REGEX = r"[A-Z]{5}[0-9]{4}[A-Z]"


def extract_pan(text: str):

    text = text.upper()

    match = re.search(PAN_REGEX, text)

    if match:
        return {
            "found": True,
            "pan": match.group()
        }

    return {
        "found": False,
        "pan": None
    }