from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import joblib
import os
import re
from collections import Counter

# ==========================================
# 1. Create FastAPI application
# ==========================================

app = FastAPI(
    title="CyberShieldAI Security API",
    description="Machine Learning Phishing Detection and Security Log Analysis API",
    version="2.0.0"
)

# ==========================================
# 2. CORS Configuration
# ==========================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
        "http://localhost:3002",
        "http://127.0.0.1:3002",
        "https://cyber007-ochre.vercel.app",
        "https://cyber007-ashen.vercel.app",
        "https://cyber007-backend.onrender.com",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==========================================
# 3. Load trained phishing ML model
# ==========================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

MODEL_PATH = os.path.join(
    BASE_DIR,
    "models",
    "phishing_model.joblib"
)

try:
    model = joblib.load(MODEL_PATH)
    print("Phishing ML Model loaded successfully!")

except Exception as error:
    model = None
    print("Model loading error:", error)

# ==========================================
# 4. Phishing request schema
# ==========================================

class URLRequest(BaseModel):
    url: str = Field(
        ...,
        min_length=5,
        max_length=2048,
        description="URL to analyze"
    )

# ==========================================
# 5. Log Analyzer request schema
# ==========================================

class LogRequest(BaseModel):
    logs: str = Field(
        ...,
        min_length=1,
        max_length=200000,
        description="Server or security logs to analyze"
    )

# ==========================================
# 6. Health check
# ==========================================

@app.get("/")
def home():
    return {
        "message": "CyberShieldAI Security API is running",
        "phishing_model_loaded": model is not None,
        "features": [
            "Phishing URL Detection",
            "Security Log Analysis"
        ]
    }

@app.get("/health")
def health():
    return {
        "status": "healthy",
        "phishing_model_loaded": model is not None,
        "log_analyzer_available": True
    }

# ==========================================
# 7. Phishing detection endpoint
# ==========================================

@app.post("/predict")
def predict_url(request: URLRequest):

    if model is None:
        raise HTTPException(
            status_code=503,
            detail="ML model is not loaded"
        )

    url = request.url.strip()

    if not url:
        raise HTTPException(
            status_code=400,
            detail="URL cannot be empty"
        )

    try:
        prediction = int(model.predict([url])[0])
        probabilities = model.predict_proba([url])[0]

        # Dataset labels:
        # 0 = Phishing
        # 1 = Legitimate

        phishing_probability = float(probabilities[0])
        legitimate_probability = float(probabilities[1])

        result = (
            "Phishing"
            if prediction == 0
            else "Legitimate"
        )

        confidence = max(
            phishing_probability,
            legitimate_probability
        ) * 100

        return {
            "url": url,
            "prediction": result,
            "confidence": round(confidence, 2),
            "phishing_probability": round(
                phishing_probability * 100, 2
            ),
            "legitimate_probability": round(
                legitimate_probability * 100, 2
            ),
            "model": "TF-IDF + Logistic Regression"
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Prediction failed: {str(error)}"
        )

# ==========================================
# 8. Security Log Detection Rules
# ==========================================

LOG_RULES = [
    {
        "name": "SQL Injection Attempt",
        "pattern": r"sql injection|union\s+select|select.+from|drop\s+table|insert\s+into",
        "severity": "Critical",
        "score": 25,
        "description": "Possible SQL injection attack detected."
    },
    {
        "name": "Malware Detection",
        "pattern": r"malware|ransomware|trojan|virus detected|malicious software",
        "severity": "Critical",
        "score": 30,
        "description": "Malware-related activity detected."
    },
    {
        "name": "Privilege Escalation",
        "pattern": r"privilege escalation|elevation of privilege|unauthorized admin",
        "severity": "Critical",
        "score": 25,
        "description": "Possible privilege escalation attempt."
    },
    {
        "name": "Unauthorized Access",
        "pattern": r"unauthorized access|unauthorised access|access denied.*unauthorized",
        "severity": "High",
        "score": 20,
        "description": "Unauthorized access activity detected."
    },
    {
        "name": "Brute Force Activity",
        "pattern": r"brute.?force|multiple failed login|too many login attempts|account locked",
        "severity": "High",
        "score": 20,
        "description": "Possible brute-force or repeated login attack."
    },
    {
        "name": "Failed Login Attempt",
        "pattern": r"failed login|login failed|invalid password|authentication failed|incorrect password",
        "severity": "Medium",
        "score": 10,
        "description": "Failed authentication attempt detected."
    },
    {
        "name": "Server Error",
        "pattern": r"\bserver error\b|\b500\b|internal server error|server timeout",
        "severity": "Medium",
        "score": 8,
        "description": "Server error or abnormal service activity detected."
    },
    {
        "name": "Suspicious Activity",
        "pattern": r"suspicious activity|suspicious request|attack detected|security alert",
        "severity": "High",
        "score": 15,
        "description": "Suspicious activity reported in the log."
    },
    {
        "name": "Cross-Site Scripting",
        "pattern": r"\bxss\b|cross.?site scripting|<script",
        "severity": "High",
        "score": 20,
        "description": "Possible cross-site scripting attempt detected."
    },
    {
        "name": "Path Traversal",
        "pattern": r"\.\./|\.\.\\|etc/passwd|directory traversal",
        "severity": "High",
        "score": 20,
        "description": "Possible path traversal attack detected."
    },
    {
        "name": "DDoS Activity",
        "pattern": r"ddos|denial of service|dos attack|flood attack",
        "severity": "High",
        "score": 20,
        "description": "Possible denial-of-service activity detected."
    },
    {
        "name": "Port Scanning",
        "pattern": r"port scan|port scanning|nmap scan|scan detected",
        "severity": "Medium",
        "score": 10,
        "description": "Possible port scanning activity detected."
    }
]

# ==========================================
# 9. Security Log Analyzer endpoint
# ==========================================

@app.post("/analyze-logs")
def analyze_logs(request: LogRequest):

    logs = request.logs.strip()

    if not logs:
        raise HTTPException(
            status_code=400,
            detail="Log data cannot be empty"
        )

    try:
        lines = [
            line.strip()
            for line in logs.splitlines()
            if line.strip()
        ]

        findings = []
        severity_counter = Counter()
        detected_ips = set()

        failed_login_count = 0
        error_count = 0

        # ======================================
        # Analyze each log line
        # ======================================

        for line_number, line in enumerate(lines, start=1):

            lower_line = line.lower()

            # Extract IP addresses
            ip_matches = re.findall(
                r"\b(?:\d{1,3}\.){3}\d{1,3}\b",
                line
            )

            for ip in ip_matches:
                detected_ips.add(ip)

            # Failed login counter
            if re.search(
                r"failed login|login failed|invalid password|authentication failed",
                lower_line
            ):
                failed_login_count += 1

            # Error counter
            if re.search(
                r"\berror\b|\bcritical\b|\bfatal\b",
                lower_line
            ):
                error_count += 1

            # Check detection rules
            for rule in LOG_RULES:

                if re.search(
                    rule["pattern"],
                    lower_line,
                    re.IGNORECASE
                ):

                    finding = {
                        "line": line_number,
                        "severity": rule["severity"],
                        "name": rule["name"],
                        "description": rule["description"],
                        "source_ip": (
                            ip_matches[0]
                            if ip_matches
                            else "Unknown"
                        ),
                        "log": line
                    }

                    findings.append(finding)

                    severity_counter[
                        rule["severity"]
                    ] += 1

        # ======================================
        # Calculate risk score
        # ======================================

        severity_weights = {
            "Critical": 40,
            "High": 25,
            "Medium": 12,
            "Low": 5
        }

        total_risk = sum(
            severity_weights.get(
                finding["severity"],
                5
            )
            for finding in findings
        )

        risk_score = min(total_risk, 100)

        # ======================================
        # Risk level
        # ======================================

        if risk_score >= 75:
            risk_level = "Critical"

        elif risk_score >= 50:
            risk_level = "High"

        elif risk_score >= 25:
            risk_level = "Medium"

        else:
            risk_level = "Low"

        # ======================================
        # Security recommendations
        # ======================================

        recommendations = []

        if severity_counter["Critical"] > 0:
            recommendations.append(
                "Immediately investigate critical security events."
            )

        if severity_counter["High"] > 0:
            recommendations.append(
                "Review high-severity events and block suspicious sources if confirmed."
            )

        if failed_login_count >= 3:
            recommendations.append(
                "Consider enabling account lockout, MFA, and rate limiting."
            )

        if len(detected_ips) > 0:
            recommendations.append(
                "Investigate the detected IP addresses and verify whether they are trusted."
            )

        if error_count > 0:
            recommendations.append(
                "Review server errors and check application/system health."
            )

        if not findings:
            recommendations.append(
                "No suspicious patterns were detected by the current rules. Continue monitoring."
            )

        # ======================================
        # API Response
        # ======================================

        return {
            "success": True,
            "analysis_type": "Security Log Analysis",
            "total_logs": len(lines),
            "total_findings": len(findings),
            "risk_score": risk_score,
            "risk_level": risk_level,
            "severity_summary": {
                "critical": severity_counter["Critical"],
                "high": severity_counter["High"],
                "medium": severity_counter["Medium"],
                "low": severity_counter["Low"]
            },
            "failed_login_attempts": failed_login_count,
            "error_count": error_count,
            "unique_ip_count": len(detected_ips),
            "detected_ips": sorted(detected_ips),
            "findings": findings,
            "recommendations": recommendations,
            "analyzer": "CyberShieldAI Security Rule Engine"
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Log analysis failed: {str(error)}"
        )