import { useState } from "react";
import {
  ShieldAlert,
  ShieldCheck,
  Search,
  Brain,
  Loader2,
  AlertTriangle,
  CheckCircle,
  XCircle,
} from "lucide-react";

function AIPhishing() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [threatStatus, setThreatStatus] = useState("");
  const [alertStatus, setAlertStatus] = useState("");
  const [threatError, setThreatError] = useState("");
  const [alertError, setAlertError] = useState("");

  const handleAnalyze = async (e) => {
    e.preventDefault();

    if (!url.trim()) {
      setError("Please enter a URL to analyze.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    setThreatStatus("");
    setAlertStatus("");
    setThreatError("");
    setAlertError("");

    try {
      // STEP 1: Analyze URL using the ML model
      let prediction = null;
      try {
        // Try local Python AI service first
        const localAiRes = await fetch("http://127.0.0.1:8000/predict", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ url: url.trim() }),
        });

        if (localAiRes.ok) {
          prediction = await localAiRes.json();
        }
      } catch (localErr) {
        console.warn("Local AI service unreachable, trying cloud endpoint:", localErr);
      }

      if (!prediction) {
        const response = await fetch(
          "https://cybershield-backend-bf81.onrender.com/api/ai/predict",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
            body: JSON.stringify({ url: url.trim() }),
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "AI analysis failed.");
        }

        prediction = data.data || data;
      }

      setResult(prediction);

      // STEP 2: If phishing, save threat and create alert
      if (prediction.prediction === "Phishing") {
        const phishingProbability = Number(
          prediction.phishing_probability
        );

        // Assign severity using phishing probability
        let severity = "Medium";

        if (phishingProbability >= 90) {
          severity = "Critical";
        } else if (phishingProbability >= 75) {
          severity = "High";
        }

        const token = localStorage.getItem("token");

        // Threat information
        const threatData = {
          type: "Phishing URL",
          source: prediction.url || url.trim(),
          severity,
          description: `AI detected a potential phishing URL. Phishing Probability: ${prediction.phishing_probability}%, Legitimate Probability: ${prediction.legitimate_probability}%, Confidence: ${prediction.confidence}%. Detection Model: ${prediction.model}`,
          detectedBy: "AI Phishing Detection",
        };

        let savedThreatId = null;

        // STEP 3: Save threat to Threat Monitoring
        try {
          setThreatStatus("saving");

          const threatResponse = await fetch(
            "https://cybershield-backend-bf81.onrender.com/api/threats",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify(threatData),
            }
          );

          const threatResponseData = await threatResponse.json();

          if (!threatResponse.ok) {
            throw new Error(
              threatResponseData.message || "Failed to save threat."
            );
          }

          // Extract the ID from common response formats
          const savedThreat =
            threatResponseData.threat ||
            threatResponseData.data?.threat ||
            threatResponseData.data ||
            threatResponseData;

          savedThreatId = savedThreat?._id || savedThreat?.id || null;

          setThreatStatus("saved");
        } catch (threatErr) {
          setThreatStatus("failed");
          setThreatError(
            threatErr.message || "Threat could not be saved."
          );
        }

        // STEP 4: Create Security Alert
        try {
          setAlertStatus("saving");

          const alertData = {
            title: "Phishing URL Detected",
            message: `AI detected a potential phishing URL: ${
              prediction.url || url.trim()
            }. Phishing probability: ${
              prediction.phishing_probability
            }%. Confidence: ${prediction.confidence}%.`,
            type: "Phishing",
            severity,
            threatId: savedThreatId,
          };

          const alertResponse = await fetch(
            "https://cybershield-backend-bf81.onrender.com/api/alerts",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify(alertData),
            }
          );

          const alertResponseData = await alertResponse.json();

          if (!alertResponse.ok) {
            throw new Error(
              alertResponseData.message || "Failed to create security alert."
            );
          }

          setAlertStatus("saved");
        } catch (alertErr) {
          setAlertStatus("failed");
          setAlertError(
            alertErr.message || "Security alert could not be created."
          );
        }
      } else {
        setThreatStatus("not-needed");
        setAlertStatus("not-needed");
      }
    } catch (err) {
      setError(err.message || "Unable to connect to AI service.");
    } finally {
      setLoading(false);
    }
  };

  const isPhishing = result?.prediction === "Phishing";

  return (
    <div className="ai-phishing-page">
      <div className="ai-phishing-header">
        <div>
          <h1>AI Phishing Detection</h1>
          <p>
            Analyze suspicious URLs using our Machine Learning model.
          </p>
        </div>

        <div className="ai-model-badge">
          <Brain size={18} />
          <span>ML Powered</span>
        </div>
      </div>

      <div className="ai-phishing-card">
        <div className="ai-input-heading">
          <ShieldAlert size={22} />
          <h2>Website URL Analysis</h2>
        </div>

        <p className="ai-input-description">
          Enter a website URL below. Our trained AI model will analyze
          URL patterns and predict whether it may be phishing. Detected
          phishing URLs will be saved as threats and security alerts.
        </p>

        <form onSubmit={handleAnalyze}>
          <div className="ai-url-input-wrapper">
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              disabled={loading}
            />

            <button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 size={18} className="ai-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Search size={18} />
                  Analyze URL
                </>
              )}
            </button>
          </div>
        </form>

        {error && (
          <div className="ai-error-message">
            <AlertTriangle size={18} />
            <span>{error}</span>
          </div>
        )}
      </div>

      {loading && (
        <div className="ai-loading-card">
          <Loader2 size={30} className="ai-spin" />
          <h3>AI is analyzing the URL...</h3>
          <p>Our machine learning model is processing URL patterns.</p>
        </div>
      )}

      {result && !loading && (
        <div
          className={`ai-result-card ${
            isPhishing ? "phishing-result" : "legitimate-result"
          }`}
        >
          <div className="ai-result-heading">
            {isPhishing ? (
              <ShieldAlert size={35} />
            ) : (
              <ShieldCheck size={35} />
            )}

            <div>
              <h2>
                {isPhishing
                  ? "Potential Phishing Detected"
                  : "URL Classified as Legitimate"}
              </h2>

              <p>
                AI Prediction: <strong>{result.prediction}</strong>
              </p>
            </div>
          </div>

          <div className="ai-analyzed-url">
            <span>Analyzed URL</span>
            <p>{result.url}</p>
          </div>

          <div className="ai-result-stats">
            <div className="ai-stat-box">
              <span>Confidence</span>
              <h3>{result.confidence}%</h3>
            </div>

            <div className="ai-stat-box phishing-stat">
              <span>Phishing Probability</span>
              <h3>{result.phishing_probability}%</h3>
            </div>

            <div className="ai-stat-box legitimate-stat">
              <span>Legitimate Probability</span>
              <h3>{result.legitimate_probability}%</h3>
            </div>
          </div>

          <div className="ai-probability-bar">
            <div
              className="ai-phishing-bar"
              style={{
                width: `${result.phishing_probability}%`,
              }}
            />

            <div
              className="ai-legitimate-bar"
              style={{
                width: `${result.legitimate_probability}%`,
              }}
            />
          </div>

          <div className="ai-result-footer">
            <Brain size={16} />
            <span>Model: {result.model}</span>
          </div>

          {/* Threat saving status */}
          {isPhishing && threatStatus === "saving" && (
            <div className="ai-save-status">
              <Loader2 size={18} className="ai-spin" />
              Saving threat to Threat Monitoring...
            </div>
          )}

          {isPhishing && threatStatus === "saved" && (
            <div className="ai-save-status ai-save-success">
              <CheckCircle size={18} />
              Threat successfully saved to Threat Monitoring!
            </div>
          )}

          {isPhishing && threatStatus === "failed" && (
            <div className="ai-save-status ai-save-failed">
              <XCircle size={18} />
              Threat saving failed: {threatError}
            </div>
          )}

          {/* Security alert status */}
          {isPhishing && alertStatus === "saving" && (
            <div className="ai-save-status">
              <Loader2 size={18} className="ai-spin" />
              Creating security alert...
            </div>
          )}

          {isPhishing && alertStatus === "saved" && (
            <div className="ai-save-status ai-save-success">
              <CheckCircle size={18} />
              Security alert successfully created!
            </div>
          )}

          {isPhishing && alertStatus === "failed" && (
            <div className="ai-save-status ai-save-failed">
              <XCircle size={18} />
              Alert creation failed: {alertError}
            </div>
          )}

          {!isPhishing && (
            <div className="ai-save-status">
              <ShieldCheck size={18} />
              No phishing threat detected. No threat or alert was created.
            </div>
          )}

          <div className="ai-warning">
            <AlertTriangle size={17} />
            <span>
              AI predictions are estimates, not guarantees. Always verify
              suspicious websites before entering sensitive information.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export default AIPhishing;