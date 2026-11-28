
import { useEffect, useState } from "react";
import {
  FileText,
  ShieldAlert,
  ShieldCheck,
  Activity,
  Download,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";

function SecurityReports() {
  const [threats, setThreats] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  const fetchReportData = async () => {
    setLoading(true);
    setError("");

    try {
      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [threatResponse, alertResponse] = await Promise.all([
      fetch("https://cyber007-backend.onrender.com/api/threats", { headers }),
      fetch("https://cyber007-backend.onrender.com/api/alerts", { headers }),
      ]);

      if (!threatResponse.ok || !alertResponse.ok) {
        throw new Error("Failed to load security report data.");
      }

      const threatData = await threatResponse.json();
      const alertData = await alertResponse.json();

      setThreats(
        Array.isArray(threatData)
          ? threatData
          : threatData.threats || []
      );

      setAlerts(alertData.alerts || []);
    } catch (err) {
      setError(err.message || "Unable to load report data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData();
  }, []);

  const totalThreats = threats.length;

  const phishingThreats = threats.filter(
    (threat) =>
      threat.type?.toLowerCase().includes("phishing") ||
      threat.name?.toLowerCase().includes("phishing")
  ).length;

  const criticalThreats = threats.filter(
    (threat) => threat.severity?.toLowerCase() === "critical"
  ).length;

  const highThreats = threats.filter(
    (threat) => threat.severity?.toLowerCase() === "high"
  ).length;

  const unreadAlerts = alerts.filter(
    (alert) => alert.status?.toLowerCase() === "unread"
  ).length;

  const severityCounts = {
    Critical: threats.filter((t) => t.severity === "Critical").length,
    High: threats.filter((t) => t.severity === "High").length,
    Medium: threats.filter((t) => t.severity === "Medium").length,
    Low: threats.filter((t) => t.severity === "Low").length,
  };

  const downloadReport = () => {
    const report = {
      project: "CyberShieldAI Security Report",
      generatedAt: new Date().toLocaleString(),
      summary: {
        totalThreats,
        phishingThreats,
        criticalThreats,
        highThreats,
        totalAlerts: alerts.length,
        unreadAlerts,
      },
      severityBreakdown: severityCounts,
      threats,
      alerts,
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: "application/json",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "CyberShieldAI-Security-Report.json";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="security-reports-page">
      {/* Header */}
      <div className="security-reports-header">
        <div>
          <h1>Security Reports</h1>
          <p>Security overview and threat analysis reports.</p>
        </div>

        <button
          className="security-report-refresh"
          onClick={fetchReportData}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="security-report-error">
          <AlertTriangle size={18} />
          {error}
        </div>
      )}

      {loading ? (
        <div className="security-report-loading">
          Loading security reports...
        </div>
      ) : (
        <>
          {/* Statistics Cards */}
          <div className="security-report-stats">
            <div className="security-report-card">
              <div className="security-report-icon blue">
                <Activity size={22} />
              </div>
              <h3>Total Threats</h3>
              <h2>{totalThreats}</h2>
            </div>

            <div className="security-report-card">
              <div className="security-report-icon red">
                <ShieldAlert size={22} />
              </div>
              <h3>Phishing Threats</h3>
              <h2>{phishingThreats}</h2>
            </div>

            <div className="security-report-card">
              <div className="security-report-icon orange">
                <AlertTriangle size={22} />
              </div>
              <h3>Critical Threats</h3>
              <h2>{criticalThreats}</h2>
            </div>

            <div className="security-report-card">
              <div className="security-report-icon green">
                <ShieldCheck size={22} />
              </div>
              <h3>Security Alerts</h3>
              <h2>{alerts.length}</h2>
            </div>
          </div>

          {/* Report Content */}
          <div className="security-report-content">
            {/* Severity Breakdown */}
            <div className="security-report-panel">
              <h2>
                <Activity size={20} />
                Threat Severity Breakdown
              </h2>

              {Object.entries(severityCounts).map(([severity, count]) => (
                <div className="severity-row" key={severity}>
                  <div className="severity-label">
                    <span>{severity}</span>
                    <strong>{count}</strong>
                  </div>

                  <div className="severity-progress">
                    <div
                      className={`severity-fill ${severity.toLowerCase()}`}
                      style={{
                        width: `${
                          totalThreats
                            ? (count / totalThreats) * 100
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Summary */}
            <div className="security-report-panel">
              <h2>
                <FileText size={20} />
                Report Summary
              </h2>

              <div className="report-summary-row">
                <span>Total Threats Detected</span>
                <strong>{totalThreats}</strong>
              </div>

              <div className="report-summary-row">
                <span>Phishing Detections</span>
                <strong>{phishingThreats}</strong>
              </div>

              <div className="report-summary-row">
                <span>High Severity</span>
                <strong>{highThreats}</strong>
              </div>

              <div className="report-summary-row">
                <span>Unread Alerts</span>
                <strong>{unreadAlerts}</strong>
              </div>

              <button
                className="security-report-download"
                onClick={downloadReport}
              >
                <Download size={18} />
                Download JSON Report
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default SecurityReports;