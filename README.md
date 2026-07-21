# 🛡️ AegisAPK — Next-Gen Android Malware Detection System

**AegisAPK** is a Machine Learning powered security platform designed to detect malicious Android applications (`.apk` files) through static analysis. By extracting and evaluating requested Android permissions against a trained Random Forest classification engine, AegisAPK provides real-time security risk scoring, permission breakdowns, and confidence assessments.

---

## 🚀 Key Features

- **⚡ Static APK Analysis**: Extracts Android Manifest permissions dynamically using `Androguard` without executing binary code.
- **🤖 Machine Learning Classification**: Utilizes a trained Random Forest Classifier trained on Android malware datasets to classify applications as **Safe** (Benign) or **Malware**.
- **📊 Real-time Risk Scoring**: Provides a confidence score percentage and risk assessment level (Low / High).
- **🔒 Security Descriptions**: Displays detailed, human-readable security implications for critical permissions (e.g., Camera, SMS, Location access).
- **💻 Modern Security Dashboard**: React + Vite interface featuring a dark cyber-security aesthetic, smooth animations, and file drag-and-drop support.
- **⚡ Vercel & Cloud Ready**: Configured for both local standalone deployment and Vercel serverless deployment (`vercel.json`).

---

## 🛠️ Architecture & How It Works

```
   +-------------------+
   |   React Frontend  |  (App UI - Upload .apk file)
   +---------+---------+
             |  POST /analyze
             v
   +---------+---------+
   |   Flask Backend   |  (API Server)
   +---------+---------+
             |
             +---> [Androguard] -> Extract Android permissions from APK
             |
             +---> Map permissions to 154-feature vector (feature_list.pkl)
             |
             +---> [Random Forest Model] -> Infer prediction & probability (malware_detector.pkl)
             v
   +---------+---------+
   | JSON Response UI  |  Prediction: Safe / Malware | Risk Level | Confidence %
   +-------------------+
```

---

## 📂 Project Structure

```
AegisAPK/
├── api/                        # Vercel serverless endpoint handler
│   ├── index.py
│   └── requirements.txt
├── app/                        # React + Vite Frontend Application
│   ├── public/                 # Favicons & public icons
│   ├── src/
│   │   ├── assets/             # Branding images & SVG assets
│   │   ├── App.jsx             # Main Security Dashboard logic & UI
│   │   ├── App.css             # Dashboard styling
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/                    # Python Flask Backend Engine
│   ├── apk_analyzer.py         # Androguard permission extractor helper
│   ├── app.py                  # Main Flask API server & inference engine
│   ├── create_feature_list.py  # Script to generate feature_list.pkl
│   ├── test_api.py             # Script to verify model API locally
│   └── requirements.txt        # Python backend dependencies
├── dataset/                    # Dataset & preprocessing notebooks
│   ├── cleaned_dataset.csv     # Cleaned permission dataset
│   └── dataset.csv             # Raw dataset
├── model/                      # Serialized ML Models & Feature Lists
│   ├── feature_list.pkl        # List of 154 permission features
│   └── malware_detector.pkl    # Trained Scikit-Learn Random Forest model
├── check_columns.py            # Dataset column checker script
├── data_cleaning.py            # Dataset cleaning script
├── preprocessing.py           # Feature preprocessing script
├── save_model.py               # Model export script
├── train_model.py              # Model training script
├── run_aegis.bat               # Windows one-click runner script
├── vercel.json                 # Vercel deployment configuration
└── .gitignore                  # Security & build exclusion rules
```

---

## 📦 Prerequisites & Installation

### Requirements
- **Python**: `3.8+`
- **Node.js**: `18.0+` & `npm`
- **Git**

### 1. Clone the Repository

```bash
git clone https://github.com/CIPHERRAJ/AGEISAPK.git
cd AGEISAPK
```

### 2. Set Up Backend Dependencies

Create a virtual environment (optional but recommended) and install dependencies:

```bash
# Python Virtual Environment (Optional)
python -m venv venv
# Windows:
venv\Scripts\activate
# Linux/macOS:
source venv/bin/activate

# Install requirements
pip install -r backend/requirements.txt
```

### 3. Set Up Frontend Dependencies

```bash
cd app
npm install
cd ..
```

---

## 🏃 Running the Application

### Option 1: One-Click Launch (Windows)

Double-click `run_aegis.bat` or run in terminal:

```cmd
run_aegis.bat
```
*This starts the Flask backend on `http://127.0.0.1:5000` and automatically opens your default web browser.*

---

### Option 2: Manual Launch

#### Step 1: Build Frontend / Run Dev Server

```bash
cd app
npm run build
cd ..
```

#### Step 2: Start Flask Backend

```bash
python backend/app.py
```

Open your browser and navigate to `http://127.0.0.1:5000`.

---

## 🧠 Machine Learning Training Pipeline

If you want to re-train the malware detection model from raw dataset files:

1. **Clean & Preprocess Dataset**:
   ```bash
   python data_cleaning.py
   python preprocessing.py
   ```

2. **Generate Feature List**:
   ```bash
   python backend/create_feature_list.py
   ```

3. **Train & Save Random Forest Model**:
   ```bash
   python train_model.py
   python save_model.py
   ```
   *This updates `model/malware_detector.pkl` and `model/feature_list.pkl`.*

---

## 🔌 API Endpoints

### 1. Analyze APK File
- **URL**: `/analyze`
- **Method**: `POST`
- **Body**: `multipart/form-data` with key `file` (must be a `.apk` file)
- **Response**:
  ```json
  {
    "prediction": "Malware",
    "confidence": 94.5,
    "risk_level": "High",
    "permissions": [
      "android.permission.CAMERA",
      "android.permission.READ_SMS",
      "android.permission.INTERNET"
    ]
  }
  ```

### 2. Direct Permission Vector Prediction
- **URL**: `/predict`
- **Method**: `POST`
- **Body**: `application/json`
  ```json
  {
    "permissions": [1, 0, 1, 1, 0, ...]
  }
  ```
- **Response**:
  ```json
  {
    "prediction": "Safe",
    "confidence": 98.2,
    "risk_level": "Low"
  }
  ```

---

## 🔒 Security & Privacy

- **Temporary Storage**: Uploaded APK files are stored in operating system temporary files (`tempfile.mkstemp`) solely for permission parsing and are **deleted immediately** after analysis.
- **Git Security**: Sensitive environment variables, Node modules (`node_modules`), build outputs (`dist`), and temporary uploaded files are strictly ignored via `.gitignore`.

---

## 📄 License

This project is created for educational and security research purposes.
