import cv2
import numpy as np
import onnxruntime as ort


MODEL_PATH = "models/yolov8n.onnx"


# ONNX session
options = ort.SessionOptions()
options.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL

session = ort.InferenceSession(
    MODEL_PATH,
    sess_options=options,
    providers=["CPUExecutionProvider"]
)

input_name = session.get_inputs()[0].name


CONF_THRESHOLD = 0.45
IOU_THRESHOLD = 0.45


def preprocess(frame):

    img = cv2.resize(frame, (640, 640))

    img = cv2.cvtColor(
        img,
        cv2.COLOR_BGR2RGB
    )

    img = img.transpose(2, 0, 1)

    img = img.astype(np.float32) / 255.0

    img = np.expand_dims(img, axis=0)

    return img



def detect_people(frame):

    original_h, original_w = frame.shape[:2]

    input_tensor = preprocess(frame)


    outputs = session.run(
        None,
        {
            input_name: input_tensor
        }
    )


    # YOLOv8 ONNX output:
    # (1,84,8400)

    predictions = outputs[0][0].transpose()


    boxes = []
    confidences = []


    for detection in predictions:

        # first 4 values = x,y,w,h
        x, y, w, h = detection[:4]

        class_scores = detection[4:]

        class_id = np.argmax(class_scores)

        confidence = class_scores[class_id]


        # COCO class 0 = person
        if class_id != 0:
            continue


        if confidence < CONF_THRESHOLD:
            continue


        # convert xywh -> xyxy
        x1 = int((x - w / 2) * original_w / 640)
        y1 = int((y - h / 2) * original_h / 640)

        x2 = int((x + w / 2) * original_w / 640)
        y2 = int((y + h / 2) * original_h / 640)


        boxes.append(
            [
                x1,
                y1,
                x2 - x1,
                y2 - y1
            ]
        )

        confidences.append(float(confidence))


    if len(boxes) == 0:
        return 0


    # same thing Ultralytics does internally
    indices = cv2.dnn.NMSBoxes(
        boxes,
        confidences,
        CONF_THRESHOLD,
        IOU_THRESHOLD
    )


    if len(indices) == 0:
        return 0


    return len(indices)



def detect_multiple_people(video_path: str):

    cap = cv2.VideoCapture(video_path)

    max_people = 0

    frame_count = 0


    while True:

        ret, frame = cap.read()

        if not ret:
            break


        frame_count += 1


        # same as your old implementation
        if frame_count % 10 != 0:
            continue


        people = detect_people(frame)


        max_people = max(
            max_people,
            people
        )


        # early exit
        # if already detected multiple people,
        # no need to process entire video
        if max_people > 1:
            break



    cap.release()


    return {
        "max_people": max_people,
        "flagged": max_people > 1
    }