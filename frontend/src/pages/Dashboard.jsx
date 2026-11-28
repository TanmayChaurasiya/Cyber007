
import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import ThreatMonitoring from "./ThreatMonitoring";
import AIPhishing from "./AIPhishing";
import SecurityAlerts from "./SecurityAlerts";
import SecurityReports from "./SecurityReports";
import LogAnalyzer from "./LogAnalyzer";

import {
  ShieldAlert,
  ShieldCheck,
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Clock,
} from "lucide-react";

// Demo chart data
const activityData = [
  { day: "Mon", value: 45 },
  { day: "Tue", value: 70 },
  { day: "Wed", value: 55 },
  { day: "Thu", value: 90 },
  { day: "Fri", value: 65 },
  { day: "Sat", value: 35 },
  { day: "Sun", value: 80 },
];

// Convert date into readable time
function getTimeAgo(date) {
  if (!date) return "Recently";

  const seconds = Math.floor(
    (Date.now() - new Date(date).getTime()) / 1000
  );

  if (isNaN(seconds) || seconds < 0) return "Recently";

  if (seconds < 60) return `${seconds} seconds ago`;

  const minutes = Math.floor(seconds / 60);

  if (minutes < 60) return `${minutes} minutes ago`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) return `${hours} hours ago`;

  const days = Math.floor(hours / 24);

  return `${days} days ago`;
}

// =====================================
// DASHBOARD OVERVIEW
// =====================================

function Overview({ threats }) {
  const totalThreats = threats.length;

  const openThreats = threats.filter(
    (threat) => threat.status === "Open"
  ).length;

  const criticalThreats = threats.filter(
    (threat) => threat.severity === "Critical"
  ).length;

  const resolvedThreats = threats.filter(
    (threat) => threat.status === "Resolved"
  ).length;

  const severityLevels = ["Critical", "High", "Medium", "Low"];

  const severityColors = {
    Critical: "critical",
    High: "high",
    Medium: "medium",
    Low: "low",
  };

  const severityCounts = severityLevels.map((level) => {
    const count = threats.filter(
      (threat) => threat.severity === level
    ).length;

    const percentage =
      totalThreats === 0
        ? 0
        : Math.round((count / totalThreats) * 100);

    return {
      label: level,
      count,
      percentage,
      color: severityColors[level],
    };
  });

  const stats = [
    {
      title: "Total Threats",
      value: totalThreats,
      icon: ShieldAlert,
      color: "blue",
    },
    {
      title: "Open Threats",
      value: openThreats,
      icon: AlertTriangle,
      color: "orange",
    },
    {
      title: "Critical Threats",
      value: criticalThreats,
      icon: ShieldAlert,
      color: "purple",
    },
    {
      title: "Resolved Threats",
      value: resolvedThreats,
      icon: ShieldCheck,
      color: "green",
    },
  ];

  return (
    <>
      {/* Dashboard Heading */}
      <div className="dashboard-heading">
        <div>
          <h1>Security Overview</h1>
          <p>Monitor your security environment in real time.</p>
        </div>

        <div className="system-status">
          <span className="status-dot"></span>
          Dashboard Connected
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="stat-card" key={stat.title}>
              <div className="stat-top">
                <span>{stat.title}</span>

                <div className={`stat-icon ${stat.color}`}>
                  <Icon size={20} />
                </div>
              </div>

              <h2>{stat.value}</h2>

              <div className="stat-change positive">
                <ArrowUpRight size={15} />
                Live MongoDB Data
              </div>
            </div>
          );
        })}
      </div>

      {/* Chart and Severity */}
      <div className="dashboard-content-grid">
        {/* Threat Activity Chart */}
        <div className="panel threat-chart-panel">
          <div className="panel-header">
            <div>
              <h3>Threat Activity</h3>
              <p>Sample activity visualization</p>
            </div>

            <select defaultValue="7days">
              <option value="7days">Last 7 days</option>
              <option value="30days">Last 30 days</option>
            </select>
          </div>

          <div className="chart-area">
            <div className="chart-y-labels">
              <span>100</span>
              <span>75</span>
              <span>50</span>
              <span>25</span>
              <span>0</span>
            </div>

            <div className="chart-bars">
              {activityData.map((item) => (
                <div className="chart-column" key={item.day}>
                  <div className="chart-bar-container">
                    <div
                      className="chart-bar"
                      style={{ height: `${item.value}%` }}
                    ></div>
                  </div>

                  <span>{item.day}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Threat Severity */}
        <div className="panel severity-panel">
          <div className="panel-header">
            <div>
              <h3>Threat Severity</h3>
              <p>Distribution by risk level</p>
            </div>
          </div>

          <div className="severity-list">
            {severityCounts.map((item) => (
              <SeverityItem
                key={item.label}
                label={item.label}
                count={item.count}
                percentage={item.percentage}
                color={item.color}
              />
            ))}
          </div>

          <div className="severity-total">
            <strong>{totalThreats}</strong>
            <span>Detected incidents</span>
          </div>
        </div>
      </div>

      {/* Recent Threats */}
      <ThreatTable threats={threats} />
    </>
  );
}

// =====================================
// SEVERITY ITEM
// =====================================

function SeverityItem({ label, count, percentage, color }) {
  return (
    <div className="severity-item">
      <div className="severity-item-top">
        <span className={`severity-label ${color}`}>
          {label}
        </span>

        <span>{count}</span>
      </div>

      <div className="severity-track">
        <div
          className={`severity-fill ${color}`}
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    </div>
  );
}

// =====================================
// THREAT TABLE
// =====================================

function ThreatTable({ threats }) {
  return (
    <div className="panel threat-table-panel">
      <div className="panel-header">
        <div>
          <h3>Recent Threats</h3>
          <p>Latest security events detected by CyberShield</p>
        </div>
      </div>

      <div className="table-wrapper">
        <table className="threat-table">
          <thead>
            <tr>
              <th>Threat</th>
              <th>Source</th>
              <th>Severity</th>
              <th>Status</th>
              <th>Time</th>
            </tr>
          </thead>

          <tbody>
            {threats.length === 0 ? (
              <tr>
                <td
                  colSpan="5"
                  style={{
                    textAlign: "center",
                    padding: "30px",
                  }}
                >
                  No threats found. Add a threat to see it here.
                </td>
              </tr>
            ) : (
              threats.map((threat) => (
                <tr key={threat._id}>
                  <td>
                    <strong>{threat.type}</strong>

                    <span className="table-subtext">
                      {threat.description}
                    </span>
                  </td>

                  <td>{threat.source}</td>

                  <td>
                    <span
                      className={`severity-badge ${(
                        threat.severity || "Low"
                      ).toLowerCase()}`}
                    >
                      {threat.severity}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`status-badge ${(
                        threat.status || "Open"
                      ).toLowerCase()}`}
                    >
                      {threat.status || "Open"}
                    </span>
                  </td>

                  <td className="time-cell">
                    <Clock size={14} />
                    {getTimeAgo(threat.createdAt)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// =====================================
// OTHER MODULE PLACEHOLDER
// =====================================

function ModulePage({ page, threats }) {
  const pageDetails = {
    logs: {
      title: "Log Analyzer",
      description:
        "Review system logs and investigate suspicious activities.",
      icon: Activity,
    },
  };

  const details = pageDetails[page] || {
    title: "Security Module",
    description: "Security module information.",
    icon: ShieldCheck,
  };

  const Icon = details.icon;

  return (
    <div className="module-page">
      <div className="dashboard-heading">
        <div>
          <h1>{details.title}</h1>
          <p>{details.description}</p>
        </div>
      </div>

      <div className="module-placeholder panel">
        <div className="module-icon">
          <Icon size={34} />
        </div>

        <h2>{details.title}</h2>

        <p>This module is ready for development.</p>

        <span>
          {threats.length} real security events currently available.
        </span>
      </div>
    </div>
  );
}

// =====================================
// MAIN DASHBOARD
// =====================================

export default function Dashboard() {
  const [activePage, setActivePage] = useState("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [threats, setThreats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  // Fetch MongoDB threats
  useEffect(() => {
    const fetchThreats = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          throw new Error(
            "Login session not found. Please log in again."
          );
        }

        const response = await fetch(
"https://cyber007-backend.onrender.com/api/threats",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to fetch threats."
          );
        }

        setThreats(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(
          err.message || "Unable to connect to the backend."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchThreats();
  }, []);

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main Area */}
      <div className="dashboard-main">
        <Topbar user={user} onMenuClick={() => setIsSidebarOpen((prev) => !prev)} />

        <main className="dashboard-body">
          {/* Dashboard Loading */}
          {activePage === "dashboard" && loading && (
            <div className="panel" style={{ padding: "20px" }}>
              Loading threats from MongoDB...
            </div>
          )}

          {/* Dashboard Error */}
          {activePage === "dashboard" && error && (
            <div
              className="panel"
              style={{
                padding: "20px",
                marginBottom: "20px",
                color: "#dc2626",
              }}
            >
              {error}
            </div>
          )}

          {/* Page Rendering */}
          {activePage === "dashboard" ? (
            !loading && !error && <Overview threats={threats} />
          ) : activePage === "threats" ? (
            <ThreatMonitoring />
          ) : activePage === "ai-phishing" ? (
            <AIPhishing />
          ) : activePage === "alerts" ? (
            <SecurityAlerts />
          ) : activePage === "reports" ? (
            <SecurityReports />
          ) : activePage === "logs" ? (
            <LogAnalyzer />
          ) : (
            <ModulePage
              page={activePage}
              threats={threats}
            />
          )}
        </main>
      </div>
    </div>
  );
}
