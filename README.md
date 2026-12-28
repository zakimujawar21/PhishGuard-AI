# 🛡️ PhishGuard AI

### AI-Based URL Phishing Detection & Cybersecurity Awareness Platform

PhishGuard AI is an independently developed cybersecurity project that uses Machine Learning to analyze URL characteristics and classify submitted URLs as **Potential Phishing** or **Legitimate**.

The platform combines URL-based phishing detection with user authentication, scan history, administrative controls, and cybersecurity awareness features.

🔗 **Live Demo:** [https://phishguard-fronten.onrender.com/](https://phishguard-fronten.onrender.com/)

💻 **GitHub Repository:** [https://github.com/zakimujawar21/PhishGuard-AI](https://github.com/zakimujawar21/PhishGuard-AI)

---

## 📌 About the Project

Phishing is a common online threat in which attackers use deceptive URLs to mislead users and potentially steal sensitive information.

PhishGuard AI explores how Machine Learning can be applied to URL-based phishing detection. It analyzes URL characteristics using a trained classification model and provides an estimated risk classification.

Alongside detection, the platform includes features that support cybersecurity awareness and user management.

## ✨ Key Features

### 🔍 AI-Based URL Scanner
- Accepts URLs for analysis.
- Extracts 16 URL-based features.
- Uses a trained Random Forest classification model.
- Classifies URLs as Potential Phishing or Legitimate.
- Displays a model score with the prediction.

### 👤 User Authentication
- User registration and login.
- JWT-based authentication.
- Role-based access control.
- Account activation and deactivation handling.

### 📊 Dashboard
- Displays scan statistics.
- Shows phishing and legitimate scan counts.
- Provides quick access to application features.

### 📁 Scan History
- Stores previous scan results.
- Displays scan classifications and model scores.
- Supports deleting individual scan records.

### 🛠️ Admin Dashboard
- Displays user and scan statistics.
- Supports user management.
- Allows administrators to activate or deactivate accounts.

### 📚 Cybersecurity Awareness
- Learning Center with cybersecurity lessons.
- Learning progress tracking.
- Security Quiz to test cybersecurity knowledge.

---

## 🤖 Machine Learning Implementation

PhishGuard AI uses a **Random Forest Classifier** implemented with Scikit-learn.

### How the Detection Process Works

1. A user submits a URL.
2. The feature extraction module analyzes its URL structure.
3. Sixteen numerical features are extracted.
4. The trained Random Forest model processes these features.
5. The AI service returns a classification and model score.
6. The application displays the result.

### URL Features

The model uses the following features:

| Feature | Description |
|---|---|
| URL Length | Total length of the URL |
| IP Address | Checks for an IP address in the URL |
| Dot Count | Number of dots |
| HTTPS Flag | Identifies HTTPS usage |
| URL Entropy | Measures URL character distribution |
| Token Count | Number of URL tokens |
| Subdomain Count | Number of subdomains |
| Query Parameter Count | Number of query parameters |
| TLD Length | Length of the top-level domain |
| Path Length | Length of the URL path |
| Hyphen in Domain | Checks for hyphens in the domain |
| Number of Digits | Counts numeric characters |
| TLD Popularity | Dataset-based TLD feature |
| Suspicious File Extension | Checks for suspicious extensions |
| Domain Name Length | Length of the domain name |
| Numeric Character Percentage | Percentage of numeric characters |

### Model Limitations

The scanner analyzes URL text only. It does not visit the submitted website or verify its content, domain reputation, certificate validity, or actual behaviour.

Predictions are machine-learning estimates and should not be treated as guarantees of website safety or maliciousness.

---

## 🧰 Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| AI/ML | Python, Scikit-learn |
| AI Service | Flask |
| Authentication | JSON Web Tokens (JWT) |
| Deployment | Render |

---

## 🏗️ Application Architecture

PhishGuard AI is organized into three main services.

### 1. Frontend
- React-based user interface.
- Built using Vite and Tailwind CSS.
- Communicates with the backend API.

### 2. Backend
- Node.js and Express.js REST API.
- Handles authentication and user management.
- Manages scan records and application data.
- Connects to MongoDB Atlas.
- Sends URL analysis requests to the AI service.

### 3. AI Engine
- Python-based Flask API.
- Extracts URL-based features.
- Loads the trained Random Forest model.
- Returns prediction results to the backend.

---

## 📂 Project Structure

```text
PhishGuard-AI/
│
├── client/
│   └── React frontend
│
├── server/
│   └── Express backend
│
└── ai-engine/
    ├── app.py
    ├── train.py
    ├── src/
    │   └── feature_extraction.py
    ├── dataset/
    │   └── urls.csv
    └── models/
        └── phishing_model.pkl
```

---

## ⚙️ Local Development Setup

### Prerequisites
- Node.js and npm
- Python
- MongoDB Atlas account
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/zakimujawar21/PhishGuard-AI.git
cd PhishGuard-AI
```

### 2. Frontend Setup

Open a terminal in the project root:

```bash
cd client
npm install
```

Configure the frontend environment variables according to your local backend API configuration.

### 3. Backend Setup

Open another terminal in the project root:

```bash
cd server
npm install
```

Configure the required environment variables locally, including:

- MongoDB connection string
- JWT secret
- AI service URL

### 4. AI Engine Setup

Open another terminal in the project root:

```bash
cd ai-engine
python -m venv venv
```

Activate the virtual environment and install the dependencies listed in the Python dependency file.

The default local AI service URL is:

```text
http://127.0.0.1:5001
```

Run each service using the development scripts and configuration defined in its respective directory.

**Security Note:** Never commit `.env` files, database passwords, JWT secrets, or other private credentials to GitHub.

---

## 🚀 Deployment

The application is deployed using Render with separate services:

- React frontend
- Node.js backend
- Python Flask AI engine

Each service communicates with the relevant application service through configured URLs.

**Live Application:** [https://phishguard-fronten.onrender.com/](https://phishguard-fronten.onrender.com/)

---

## 🧪 Testing & Evaluation

During development, I worked on:

- Testing URL feature extraction.
- Training and evaluating the Random Forest model.
- Checking phishing and legitimate URL predictions.
- Testing user registration and authentication.
- Verifying role-based access and inactive account handling.
- Testing scan history and dashboard updates.
- Checking communication between the backend and AI service.
- Investigating false-positive predictions.
- Testing the deployed application.

Model evaluation highlighted the importance of testing on previously unseen domains and understanding the limitations of URL-based classification.

---

## 🎯 Project Goals

The goal of PhishGuard AI is to explore the practical application of Machine Learning in cybersecurity, particularly URL-based phishing detection, while providing basic cybersecurity awareness features.

The project represents my continued learning in:

- Cybersecurity fundamentals
- Phishing detection concepts
- Python and Machine Learning
- Security awareness
- Authentication and access control
- Application deployment

---

## 👨‍💻 Project Creator

**Zaki Mujawar**

BCA Student | Aspiring Cybersecurity Professional

PhishGuard AI is an independently developed project built as part of my ongoing journey into Cybersecurity, Machine Learning, and Security Operations.

My focus is on developing practical skills in cybersecurity, understanding security-related technologies, and exploring how Machine Learning can contribute to identifying potential online threats.

---

## 📌 Disclaimer

PhishGuard AI is an educational cybersecurity project. Its predictions are automated estimates based on URL characteristics and should not replace independent security verification.

A **Legitimate** classification does not guarantee that a website is safe.