import { useEffect, useState } from "react";
import {
  Plus,
  ShieldAlert,
  Trash2,
  RefreshCw,
  Clock,
} from "lucide-react";

const API_URL = "https://cyber007-backend.onrender.com/api/threats";

const emptyForm = {
  type: "",
  source: "",
  severity: "Medium",
  description: "",
};

export default function ThreatMonitoring() {
  const [threats, setThreats] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const getToken = () => localStorage.getItem("token");

  // Fetch threats from MongoDB
  const fetchThreats = async () => {
    setLoading(true);
    setError("");

    try {
      const token = getToken();

      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch threats");
      }

      setThreats(data);
    } catch (err) {
      setError(err.message || "Unable to load threats");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchThreats();
  }, []);

  // Form input changes
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Add new threat
  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const token = getToken();

      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create threat");
      }

      setMessage("Threat added successfully!");
      setForm(emptyForm);

      await fetchThreats();
    } catch (err) {
      setError(err.message || "Unable to add threat");
    } finally {
      setSaving(false);
    }
  };

  // Change threat status
  const handleStatusChange = async (id, status) => {
    setError("");
    setMessage("");

    try {
      const token = getToken();

      const response = await fetch(`${API_URL}/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update status");
      }

      setMessage("Threat status updated!");
      await fetchThreats();
    } catch (err) {
      setError(err.message || "Unable to update threat status");
    }
  };

  // Delete threat
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this threat?"
    );

    if (!confirmDelete) return;

    setError("");
    setMessage("");

    try {
      const token = getToken();

      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete threat");
      }

      setMessage("Threat deleted successfully!");
      await fetchThreats();
    } catch (err) {
      setError(err.message || "Unable to delete threat");
    }
  };

  return (
    <div className="module-page">
      <div className="dashboard-heading">
        <div>
          <h1>Threat Monitoring</h1>
          <p>Add, monitor, investigate, and manage security threats.</p>
        </div>

        <button
          className="view-all-button"
          onClick={fetchThreats}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Add Threat Form */}
      <div className="panel" style={{ padding: "24px", marginBottom: "24px" }}>
        <div className="panel-header">
          <div>
            <h3>Add New Threat</h3>
            <p>Enter security incident details below.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="threat-form-grid">
            <div className="threat-form-field">
              <label>Threat Type</label>
              <input
                type="text"
                name="type"
                placeholder="e.g. Phishing Attack"
                value={form.type}
                onChange={handleChange}
                required
              />
            </div>

            <div className="threat-form-field">
              <label>Threat Source</label>
              <input
                type="text"
                name="source"
                placeholder="e.g. suspicious-site.com or IP address"
                value={form.source}
                onChange={handleChange}
                required
              />
            </div>

            <div className="threat-form-field">
              <label>Severity</label>
              <select
                name="severity"
                value={form.severity}
                onChange={handleChange}
                required
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>

            <div className="threat-form-field">
              <label>Description</label>
              <input
                type="text"
                name="description"
                placeholder="Describe the threat..."
                value={form.description}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <button className="threat-submit-button" type="submit" disabled={saving}>
            <Plus size={17} />
            {saving ? "Saving..." : "Add Threat"}
          </button>
        </form>

        {message && (
          <p style={{ color: "#10b981", marginTop: "16px" }}>{message}</p>
        )}

        {error && (
          <p style={{ color: "#ef4444", marginTop: "16px" }}>{error}</p>
        )}
      </div>

      {/* Threat List */}
      <div className="panel threat-table-panel">
        <div className="panel-header">
          <div>
            <h3>Threat Records</h3>
            <p>{threats.length} threats stored in your database</p>
          </div>
        </div>

        {loading ? (
          <p style={{ padding: "24px" }}>Loading threats...</p>
        ) : threats.length === 0 ? (
          <div style={{ padding: "40px", textAlign: "center" }}>
            <ShieldAlert size={40} />
            <h3>No threats found</h3>
            <p>Add your first threat using the form above.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="threat-table">
              <thead>
                <tr>
                  <th>Threat</th>
                  <th>Source</th>
                  <th>Severity</th>
                  <th>Status</th>
                  <th>Detected</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {threats.map((threat) => (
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
                        className={`severity-badge ${threat.severity.toLowerCase()}`}
                      >
                        {threat.severity}
                      </span>
                    </td>

                    <td>
                      <select
                        value={threat.status}
                        onChange={(e) =>
                          handleStatusChange(threat._id, e.target.value)
                        }
                        className={`status-select ${threat.status.toLowerCase()}`}
                      >
                        <option value="Open">Open</option>
                        <option value="Investigating">Investigating</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </td>

                    <td className="time-cell">
                      <Clock size={14} />
                      {new Date(threat.createdAt).toLocaleString()}
                    </td>

                    <td>
                      <button
                        className="threat-delete-button"
                        onClick={() => handleDelete(threat._id)}
                        title="Delete threat"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}