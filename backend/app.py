from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import os
import tempfile
from androguard.core.apk import APK

app = Flask(__name__, static_folder="../app/dist", static_url_path="")
CORS(app)

# Absolute paths based on current file location
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "..", "model", "malware_detector.pkl")
FEATURE_LIST_PATH = os.path.join(BASE_DIR, "..", "model", "feature_list.pkl")

# Load ML model and features list
if os.path.exists(MODEL_PATH) and os.path.exists(FEATURE_LIST_PATH):
    model = joblib.load(MODEL_PATH)
    feature_list = joblib.load(FEATURE_LIST_PATH)
    print(f"Loaded model from {MODEL_PATH}")
    print(f"Loaded feature list from {FEATURE_LIST_PATH} ({len(feature_list)} features)")
else:
    model = None
    feature_list = []
    print("Warning: Model files not found! Make sure you run train_model.py and create_feature_list.py first.")

@app.route("/")
def home():
    return app.send_static_file("index.html")

@app.route("/analyze", methods=["POST"])
def analyze_apk():
    if model is None or len(feature_list) == 0:
        return jsonify({"error": "Inference engine offline: Model/Feature list not loaded."}), 500

    if "file" not in request.files:
        return jsonify({"error": "No file part in the request"}), 400
        
    file = request.files["file"]
    if file.filename == "":
        return jsonify({"error": "No file selected for uploading"}), 400
        
    if not file.filename.endswith(".apk"):
        return jsonify({"error": "Only .apk files are supported"}), 400

    # Save to a temporary file
    fd, temp_path = tempfile.mkstemp(suffix=".apk")
    try:
        os.close(fd) # Close file descriptor so Flask can write to it
        file.save(temp_path)
        
        # Extract permissions using androguard
        try:
            apk = APK(temp_path)
            apk_permissions = apk.get_permissions()
        except Exception as e:
            return jsonify({"error": f"Failed to parse APK: {str(e)}"}), 400
            
        # Convert permissions list to feature vector (1 if present, 0 if not)
        features = [1 if col in apk_permissions else 0 for col in feature_list]
        
        # Run classification
        prediction = model.predict([features])[0]
        probability = model.predict_proba([features])[0]
        confidence = max(probability) * 100
        
        if prediction == 1:
            result = "Malware"
            risk_level = "High"
        else:
            result = "Safe"
            risk_level = "Low"
            
        return jsonify({
            "prediction": result,
            "confidence": round(confidence, 2),
            "risk_level": risk_level,
            "permissions": list(apk_permissions)
        })
        
    finally:
        # Ensure temp file is cleaned up
        if os.path.exists(temp_path):
            try:
                os.remove(temp_path)
            except Exception:
                pass

@app.route("/predict", methods=["POST"])
def predict():
    if model is None:
        return jsonify({"error": "Model not loaded"}), 500
        
    data = request.get_json()
    if not data or "permissions" not in data:
        return jsonify({"error": "Invalid request payload"}), 400
        
    permissions = data["permissions"]
    
    # Convert permissions into model input
    prediction = model.predict([permissions])[0]
    probability = model.predict_proba([permissions])[0]
    confidence = max(probability) * 100
    
    if prediction == 1:
        result = "Malware"
        risk_level = "High"
    else:
        result = "Safe"
        risk_level = "Low"
        
    return jsonify({
        "prediction": result,
        "confidence": round(confidence, 2),
        "risk_level": risk_level
    })

if __name__ == "__main__":
    app.run(debug=True, port=5000)