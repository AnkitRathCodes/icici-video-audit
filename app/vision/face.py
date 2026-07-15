# app/face.py

from insightface.app import FaceAnalysis
import cv2
import numpy as np


face_app = FaceAnalysis(
    providers=["CPUExecutionProvider"]
)

face_app.prepare(
    ctx_id=-1,
    det_size=(640, 640)
)


def check_face_presence(video_path: str):

    cap = cv2.VideoCapture(video_path)

    face_count = 0
    frame_count = 0

    while True:

        ret, frame = cap.read()

        if not ret:
            break

        frame_count += 1

        if frame_count % 30 != 0:
            continue

        faces = face_app.get(frame)

        if len(faces) > 0:
            face_count += 1

    cap.release()

    return {
        "passed": face_count > 0,
        "frames_with_faces": face_count
    }


def cosine_similarity(a, b):

    return np.dot(a, b) / (
        np.linalg.norm(a) * np.linalg.norm(b)
    )


def check_same_person(video_path: str):

    cap = cv2.VideoCapture(video_path)

    reference_embedding = None

    identity_switches = 0

    frame_count = 0

    while True:

        ret, frame = cap.read()

        if not ret:
            break

        frame_count += 1

        if frame_count % 60 != 0:
            continue

        faces = face_app.get(frame)

        if len(faces) == 0:
            continue

        face = max(
            faces,
            key=lambda f: (
                f.bbox[2] - f.bbox[0]
            ) * (
                f.bbox[3] - f.bbox[1]
            )
        )

        embedding = face.embedding

        if reference_embedding is None:

            reference_embedding = embedding
            continue

        similarity = cosine_similarity(
            reference_embedding,
            embedding
        )

        if similarity < 0.5:
            identity_switches += 1

    cap.release()

    return {
        "passed": identity_switches == 0,
        "identity_switches": identity_switches
    }