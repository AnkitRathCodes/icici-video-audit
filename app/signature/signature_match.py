# app/signature_match.py

import random


def compare_signatures(
    reference_path: str,
    submitted_path: str
):

    similarity = round(
        random.uniform(0.75, 0.99),
        2
    )

    threshold = 0.80

    return {

        "match": similarity >= threshold,

        "similarity": similarity,

        "threshold": threshold

    }