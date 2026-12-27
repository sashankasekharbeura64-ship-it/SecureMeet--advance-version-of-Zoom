import base64, os, urllib.request
import cv2
import numpy as np
from flask import Flask, jsonify, request

ZOO = "https://github.com/opencv/opencv_zoo/raw/main/models/"
DET = "face_detection_yunet_2023mar.onnx"
REC = "face_recognition_sface_2021dec.onnx"
for folder, name in (("face_detection_yunet/", DET), ("face_recognition_sface/", REC)):
    if not os.path.exists(name):
        print("Downloading", name)
        urllib.request.urlretrieve(ZOO + folder + name, name)

detector = cv2.FaceDetectorYN.create(DET, "", (320, 320), 0.8)
recognizer = cv2.FaceRecognizerSF.create(REC, "")
app = Flask(__name__)

@app.post("/embed")
def embed():
    try:
        raw = base64.b64decode(request.json["image"].split(",")[1])
        img = cv2.imdecode(np.frombuffer(raw, np.uint8), cv2.IMREAD_COLOR)
        h, w = img.shape[:2]
    except Exception:
        return jsonify(error="Invalid image"), 400
    detector.setInputSize((w, h))
    faces = detector.detect(img)[1]
    if faces is None or len(faces) != 1:
        return jsonify(error="Exactly one face must be visible"), 400
    v = recognizer.feature(recognizer.alignCrop(img, faces[0])).flatten()
    return jsonify(embedding=(v / np.linalg.norm(v)).tolist())

app.run(host="127.0.0.1", port=8000)
