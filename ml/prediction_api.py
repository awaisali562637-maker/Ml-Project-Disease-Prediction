from pathlib import Path
import pickle
import os

import cv2
import numpy as np
import pandas as pd
from flask import Flask, jsonify, request
from werkzeug.utils import secure_filename


PROJECT_ROOT = Path(__file__).resolve().parent.parent
UPLOAD_FOLDER = PROJECT_ROOT / "ml" / "uploads"
UPLOAD_FOLDER.mkdir(exist_ok=True)

ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png"}
FEATURE_NAMES = [
    "R_Mean", "G_Mean", "B_Mean",
    "R_Std", "G_Std", "B_Std",
    "H_Mean", "S_Mean", "V_Mean",
    "Gray_Mean", "Gray_Std", "Gray_Entropy",
    "Laplacian_Variance", "Sobel_Mean",
    "Sobel_Std", "Green_Red_Ratio",
]

app = Flask(__name__)


def load_pickle(filename):
    with open(PROJECT_ROOT / filename, "rb") as file:
        return pickle.load(file)


model = load_pickle("smote_random_forest_model_consistent.pkl")
scaler = load_pickle("standard_scaler_consistent.pkl")
label_encoder = load_pickle("label_encoder_consistent.pkl")


def allowed_file(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


def extract_features(image_path):
    image = cv2.imread(str(image_path))
    if image is None:
        return None

    rgb_image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
    gray_image = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    hsv_image = cv2.cvtColor(image, cv2.COLOR_BGR2HSV)

    r_mean = np.mean(rgb_image[:, :, 0])
    g_mean = np.mean(rgb_image[:, :, 1])
    b_mean = np.mean(rgb_image[:, :, 2])
    r_std = np.std(rgb_image[:, :, 0])
    g_std = np.std(rgb_image[:, :, 1])
    b_std = np.std(rgb_image[:, :, 2])

    h_mean = np.mean(hsv_image[:, :, 0])
    s_mean = np.mean(hsv_image[:, :, 1])
    v_mean = np.mean(hsv_image[:, :, 2])

    gray_mean = np.mean(gray_image)
    gray_std = np.std(gray_image)
    hist = cv2.calcHist([gray_image], [0], None, [256], [0, 256])
    probabilities = hist / np.sum(hist)
    probabilities = probabilities[probabilities > 0]
    gray_entropy = -np.sum(probabilities * np.log2(probabilities))

    laplacian = cv2.Laplacian(gray_image, cv2.CV_64F)
    laplacian_variance = np.var(laplacian)

    sobel_x = cv2.Sobel(gray_image, cv2.CV_64F, 1, 0, ksize=3)
    sobel_y = cv2.Sobel(gray_image, cv2.CV_64F, 0, 1, ksize=3)
    sobel_magnitude = cv2.magnitude(sobel_x, sobel_y)
    sobel_mean = np.mean(sobel_magnitude)
    sobel_std = np.std(sobel_magnitude)

    green_red_ratio = g_mean / (r_mean + 0.000001)

    features = [
        r_mean, g_mean, b_mean,
        r_std, g_std, b_std,
        h_mean, s_mean, v_mean,
        gray_mean, gray_std, gray_entropy,
        laplacian_variance, sobel_mean,
        sobel_std, green_red_ratio,
    ]
    return pd.DataFrame([features], columns=FEATURE_NAMES)


@app.route("/predict", methods=["POST"])
def predict():
    if "image" not in request.files:
        return jsonify({"error": "Please choose an image."}), 400

    file = request.files["image"]
    if file.filename == "" or not allowed_file(file.filename):
        return jsonify({"error": "Only JPG, JPEG, and PNG images are allowed."}), 400

    filename = secure_filename(file.filename)
    if not filename:
        filename = "leaf.jpg"
    save_path = UPLOAD_FOLDER / filename
    file.save(save_path)

    features = extract_features(save_path)
    if features is None:
        return jsonify({"error": "Unable to read the uploaded image."}), 400

    features_scaled = scaler.transform(features)
    prediction = model.predict(features_scaled)
    disease_name = label_encoder.inverse_transform(prediction)[0]

    probabilities = model.predict_proba(features_scaled)[0]
    encoded_classes = np.asarray(model.classes_)

    if np.issubdtype(encoded_classes.dtype, np.number):
        disease_names = label_encoder.inverse_transform(encoded_classes.astype(int))
    else:
        disease_names = encoded_classes

    top_indices = np.argsort(probabilities)[::-1][:5]
    top_predictions = [
        {
            "name": str(disease_names[index]),
            "probability": round(float(probabilities[index] * 100), 2),
        }
        for index in top_indices
    ]

    confidence = round(float(probabilities[np.argmax(probabilities)] * 100), 2)
    return jsonify({
        "disease": str(disease_name),
        "confidence": confidence,
        "top_predictions": top_predictions,
    })


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
