# app/signature_quality.py

import cv2
import numpy as np


def check_signature_quality(signature_path: str):

    image = cv2.imread(signature_path)

    if image is None:
        return {
            "passed": False,
            "checks": {
                "image_loaded": False,
                "resolution": False,
                "blank": False,
                "blur": False,
                "signature_present": False
            }
        }

    height, width = image.shape[:2]

    gray = cv2.cvtColor(
        image,
        cv2.COLOR_BGR2GRAY
    )

    # ---------- Resolution ----------

    resolution_ok = bool(
        width >= 300 and height >= 100
    )

    # ---------- Blur ----------

    blur_score = float(
        cv2.Laplacian(
            gray,
            cv2.CV_64F
        ).var()
    )

    blur_ok = bool(
        blur_score > 100
    )

    # ---------- Blank Image ----------

    ink_pixels = int(
        np.sum(gray < 200)
    )

    total_pixels = int(
        gray.size
    )

    ink_ratio = float(
        ink_pixels / total_pixels
    )

    blank = bool(
        ink_ratio < 0.01
    )

    # ---------- Signature Present ----------

    signature_present = bool(
        not blank
    )

    passed = bool(
        resolution_ok
        and blur_ok
        and signature_present
    )

    return {

        "passed": passed,

        "checks": {

            "image_loaded": True,

            "resolution": {
                "passed": resolution_ok,
                "width": width,
                "height": height
            },

            "blur": {
                "passed": blur_ok,
                "score": round(
                    blur_score,
                    2
                )
            },

            "blank": {
                "passed": not blank,
                "ink_ratio": round(
                    ink_ratio,
                    4
                )
            },

            "signature_present": signature_present

        }

    }