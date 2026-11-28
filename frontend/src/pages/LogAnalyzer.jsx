import { useState } from "react";
import {
  FileText,
  Upload,
  Search,
  AlertTriangle,
  ShieldAlert,
  ShieldCheck,
  Activity,
  Trash2,
  Brain,
  Lightbulb,
} from "lucide-react";

import "./LogAnalyzer.css";

const LOCAL_AI_API_URL = "http://127.0.0.1:8000/analyze-logs";
const REMOTE_AI_API_URL = "https://cyber007.onrender.com/analyze-logs";

function LogAnalyzer() {
  const [fileName, setFileName] = useState("");
  const [logText, setLogText] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  // ==========================================
  // File Upload
  // ==========================================

  const handleFileUpload = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedExtensions = [".log", ".txt", ".csv"];

    const fileExtension = file.name
      .substring(file.name.lastIndexOf("."))
      .toLowerCase();

    if (!allowedExtensions.includes(fileExtension)) {
      alert("Please upload a .log, .txt, or .csv file.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = (e) => {
      setFileName(file.name);
      setLogText(String(e.target.result || ""));
      setAnalysis(null);
      setApiError("");
    };

    reader.onerror = () => {
      alert("Unable to read this file.");
    };

    reader.readAsText(file);
  };

  // ==========================================
  // AI Backend Log Analysis
  // ==========================================

  const handleAnalyze = async () => {
    if (!logText.trim()) {
      alert("Please upload a log file or paste log data first.");
      return;
    }

    setLoading(true);
    setAnalysis(null);
    setApiError("");

    try {
      let data = null;
      try {
        const localResponse = await fetch(LOCAL_AI_API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ logs: logText }),
        });
        if (localResponse.ok) {
          data = await localResponse.json();
        }
      } catch (localErr) {
        console.warn("Local log analyzer service unreachable, trying cloud endpoint:", localErr);
      }

      if (!data) {
        const response = await fetch(REMOTE_AI_API_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            logs: logText,
          }),
        });

        data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.detail || "Log analysis failed. Please try again."
          );
        }
      }

      // Convert Python API response into frontend format
      const findings = (data.findings || []).map((finding, index) => ({
        id: index + 1,
        line: finding.line,
        content: finding.log,
        types: [finding.name],
        severity: finding.severity,
        ip: finding.source_ip || "Not detected",
        description: finding.description || "",
      }));

      const severitySummary = data.severity_summary || {};

      setAnalysis({
        totalLines: data.total_logs || 0,
        totalFindings: data.total_findings || 0,
        failedLoginCount: data.failed_login_attempts || 0,
        errorCount: data.error_count || 0,
        uniqueIPs: data.unique_ip_count || 0,

        criticalCount: severitySummary.critical || 0,
        highCount: severitySummary.high || 0,
        mediumCount: severitySummary.medium || 0,
        lowCount: severitySummary.low || 0,

        riskScore: data.risk_score || 0,
        riskLevel: data.risk_level || "Low",

        detectedIPs: data.detected_ips || [],
        recommendations: data.recommendations || [],
        findings,
        analyzer: data.analyzer || "Security Analysis API",
      });
    } catch (error) {
      console.error("Log analysis error:", error);

      setApiError(
        error.message ||
          "Unable to connect to the AI security service. Make sure the Python backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // Clear
  // ==========================================

  const handleClear = () => {
    setFileName("");
    setLogText("");
    setAnalysis(null);
    setApiError("");
    setLoading(false);
  };

  // ==========================================
  // Severity CSS class
  // ==========================================

  const getSeverityClass = (severity) => {
    return String(severity || "Low").toLowerCase();
  };

  const getRiskClass = (risk) => {
    return String(risk || "Low").toLowerCase();
  };

  // ==========================================
  // UI
  // ==========================================

  return (
    <div className="log-analyzer-page">
      {/* Header */}
      <div className="log-analyzer-header">
        <div>
          <h1>Log Analyzer</h1>
          <p>
            Analyze system logs and identify suspicious activities
            using CyberShieldAI security analysis.
          </p>
        </div>
      </div>

      {/* Upload Section */}
      <div className="log-analyzer-upload-card">
        <div className="log-analyzer-upload-heading">
          <FileText size={22} />
          <h2>Upload Log File</h2>
        </div>

        <label className="log-analyzer-upload-area">
          <Upload size={35} />

          <h3>Choose a log file</h3>

          <p>Upload .log, .txt, or .csv files</p>

          <input
            type="file"
            accept=".log,.txt,.csv"
            onChange={handleFileUpload}
          />
        </label>

        {/* Uploaded File */}
        {fileName && (
          <div className="log-analyzer-file-info">
            <FileText size={18} />
            <span>{fileName}</span>
          </div>
        )}

        {/* Paste Logs */}
        <div className="log-analyzer-input-section">
          <label htmlFor="log-text-input">
            Or paste log data below
          </label>

          <textarea
            id="log-text-input"
            placeholder={`Paste logs here...

Example:
192.168.1.10 Failed login attempt for admin
10.0.0.5 SQL injection detected: UNION SELECT
192.168.1.20 Access denied for /admin`}
            value={logText}
            onChange={(e) => {
              setLogText(e.target.value);
              setAnalysis(null);
              setApiError("");
            }}
          />
        </div>

        {/* Actions */}
        <div className="log-analyzer-actions">
          <button
            className="log-analyzer-button primary"
            onClick={handleAnalyze}
            disabled={loading || !logText.trim()}
          >
            <Search size={18} />

            {loading ? "Analyzing Logs..." : "Analyze Logs"}
          </button>

          <button
            className="log-analyzer-button secondary"
            onClick={handleClear}
            disabled={loading}
          >
            <Trash2 size={18} />
            Clear
          </button>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="log-analyzer-loading">
            <Activity size={20} />
            <p>
              CyberShieldAI is analyzing your logs...
            </p>
          </div>
        )}

        {/* API Error */}
        {apiError && (
          <div className="log-analyzer-error">
            <AlertTriangle size={20} />

            <div>
              <h3>Analysis Failed</h3>
              <p>{apiError}</p>
            </div>
          </div>
        )}
      </div>

      {/* Analysis Results */}
      {analysis && (
        <div className="log-analyzer-results">
          {/* Results Header */}
          <div className="log-analyzer-results-header">
            <h2>
              <Activity size={22} />
              Analysis Results
            </h2>

            <span className="log-analyzer-status">
              Analysis Complete
            </span>
          </div>

          {/* Risk Score */}
          <div className={`log-analyzer-risk-card ${getRiskClass(analysis.riskLevel)}`}>
            <div className="log-analyzer-risk-info">
              <ShieldAlert size={28} />

              <div>
                <span>Security Risk Score</span>

                <h2>{analysis.riskScore}/100</h2>

                <p>
                  Risk Level: <strong>{analysis.riskLevel}</strong>
                </p>
              </div>
            </div>

            <div className="log-analyzer-risk-progress">
              <div
                className="log-analyzer-risk-progress-fill"
                style={{
                  width: `${analysis.riskScore}%`,
                }}
              />
            </div>
          </div>

          {/* Statistics */}
          <div className="log-analyzer-stats-grid">
            <div className="log-analyzer-stat-card">
              <FileText size={22} />
              <span>Total Log Lines</span>
              <h3>{analysis.totalLines}</h3>
            </div>

            <div className="log-analyzer-stat-card">
              <ShieldAlert size={22} />
              <span>Suspicious Findings</span>
              <h3>{analysis.totalFindings}</h3>
            </div>

            <div className="log-analyzer-stat-card">
              <AlertTriangle size={22} />
              <span>Failed Logins</span>
              <h3>{analysis.failedLoginCount}</h3>
            </div>

            <div className="log-analyzer-stat-card">
              <Activity size={22} />
              <span>Unique IP Addresses</span>
              <h3>{analysis.uniqueIPs}</h3>
            </div>

            <div className="log-analyzer-stat-card">
              <AlertTriangle size={22} />
              <span>Errors</span>
              <h3>{analysis.errorCount}</h3>
            </div>
          </div>

          {/* Severity Summary */}
          <div className="log-analyzer-severity-grid">
            <div className="log-analyzer-severity-card critical">
              <span>Critical</span>
              <h3>{analysis.criticalCount}</h3>
            </div>

            <div className="log-analyzer-severity-card high">
              <span>High</span>
              <h3>{analysis.highCount}</h3>
            </div>

            <div className="log-analyzer-severity-card medium">
              <span>Medium</span>
              <h3>{analysis.mediumCount}</h3>
            </div>

            <div className="log-analyzer-severity-card low">
              <span>Low</span>
              <h3>{analysis.lowCount}</h3>
            </div>
          </div>

          {/* Detected IP Addresses */}
          {analysis.detectedIPs.length > 0 && (
            <div className="log-analyzer-findings-card">
              <div className="log-analyzer-findings-header">
                <h2>Detected IP Addresses</h2>
                <span>{analysis.detectedIPs.length} IPs</span>
              </div>

              <div className="log-analyzer-ip-list">
                {analysis.detectedIPs.map((ip, index) => (
                  <span key={index} className="log-analyzer-ip-item">
                    {ip}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Security Recommendations */}
          {analysis.recommendations.length > 0 && (
            <div className="log-analyzer-findings-card">
              <div className="log-analyzer-findings-header">
                <h2>
                  <Lightbulb size={20} />
                  Security Recommendations
                </h2>
              </div>

              <div className="log-analyzer-recommendations">
                {analysis.recommendations.map((recommendation, index) => (
                  <div
                    className="log-analyzer-recommendation"
                    key={index}
                  >
                    <ShieldCheck size={18} />
                    <p>{recommendation}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Findings Table */}
          <div className="log-analyzer-findings-card">
            <div className="log-analyzer-findings-header">
              <h2>Suspicious Log Entries</h2>
              <span>{analysis.findings.length} findings</span>
            </div>

            {analysis.findings.length === 0 ? (
              <div className="log-analyzer-empty">
                <ShieldCheck size={42} />

                <h3>No suspicious patterns detected</h3>

                <p>
                  CyberShieldAI did not detect any suspicious
                  patterns in the submitted logs.
                </p>
              </div>
            ) : (
              <div className="log-analyzer-table-wrapper">
                <table className="log-analyzer-table">
                  <thead>
                    <tr>
                      <th>Line</th>
                      <th>IP Address</th>
                      <th>Detection</th>
                      <th>Severity</th>
                      <th>Log Entry</th>
                    </tr>
                  </thead>

                  <tbody>
                    {analysis.findings.map((finding) => (
                      <tr key={finding.id}>
                        <td>#{finding.line}</td>

                        <td>{finding.ip}</td>

                        <td>
                          {finding.types.join(", ")}
                        </td>

                        <td>
                          <span
                            className={`log-analyzer-severity-badge ${getSeverityClass(
                              finding.severity
                            )}`}
                          >
                            {finding.severity}
                          </span>
                        </td>

                        <td className="log-analyzer-log-entry">
                          {finding.content}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Analyzer Info */}
          <div className="log-analyzer-engine-info">
            <Brain size={18} />
            <span>
              Analysis engine: {analysis.analyzer}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export default LogAnalyzer;