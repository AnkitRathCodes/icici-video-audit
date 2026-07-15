from ultralytics import YOLO
import cv2
from pathlib import Path

model = YOLO("yolov8n.pt")

def detect_multiple_people(video_path: str):

    cap = cv2.VideoCapture(video_path)

    max_people = 0
    frame_count = 0

    while True:

        ret, frame = cap.read()

        if not ret:
            break

        frame_count += 1

        # Process every 10th frame
        if frame_count % 10 != 0:
            continue

        results = model(frame, verbose=False)

        people = 0

        for box in results[0].boxes:

            cls = int(box.cls[0])

            # COCO class 0 = person
            if cls == 0:
                people += 1

        max_people = max(max_people, people)

    cap.release()

    return {
        "max_people": max_people,
        "flagged": max_people > 1
    }