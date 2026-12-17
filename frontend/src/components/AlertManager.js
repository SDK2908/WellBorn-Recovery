
import React, {
  useState,
  useEffect,
  useCallback
} from "react";

import DashboardLayout from "../layouts/DashboardLayout";
import InfoCard from "./InfoCard";
import { apiFetch } from "../api/api";

const cardStyle = {
  background: "white",
  border: "1px solid #e5e7eb",
  borderRadius: "12px",
  padding: "24px",
  boxShadow: "0 2px 8px rgba(0,0,0,0.04)"
};

const gridStyle = {
  display: "grid",
  gridTemplateColumns:
    "repeat(auto-fit, minmax(min(100%, 210px), 1fr))",
  gap: "20px"
};

const inputStyle = {
  padding: "12px",
  border: "1px solid #d1d5db",
  borderRadius: "8px",
  boxSizing: "border-box",
  width: "100%",
  fontSize: "14px"
};

const buttonStyle = {
  padding: "10px 16px",
  background: "var(--primary-blue, #2563eb)",
  color: "white",
  border: "none",
  borderRadius: "8px",
  fontWeight: "600",
  cursor: "pointer"
};

const secondaryButton = {
  ...buttonStyle,
  background: "#f1f5f9",
  color: "#334155"
};

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString();
}

function AlertBadge({ value }) {
  const colors = {
    CRITICAL: ["#fee2e2", "#991b1b"],
    WARNING: ["#fef3c7", "#92400e"],
    OPEN: ["#dbeafe", "#1e40af"],
    ACKNOWLEDGED: ["#e0e7ff", "#3730a3"],
    ESCALATED: ["#ffe4e6", "#be123c"],
    RESOLVED: ["#dcfce7", "#166534"]
  };

  const [background, color] =
    colors[value] || ["#f1f5f9", "#475569"];

  return (
    <span
      style={{
        background,
        color,
        borderRadius: "20px",
        padding: "6px 12px",
        fontWeight: "600",
        fontSize: "12px"
      }}
    >
      {value}
    </span>
  );
}

function AlertManager({
  role,
  title = "Recovery Alerts"
}) {
  const [alerts, setAlerts] = useState([]);
  const [summary, setSummary] = useState(null);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [severity, setSeverity] = useState("ALL");

  const [resolveId, setResolveId] = useState(null);
  const [resolutionNotes, setResolutionNotes] = useState("");

  const [historyId, setHistoryId] = useState(null);
  const [history, setHistory] = useState([]);

  const isDoctor = role === "DOCTOR";
  const isNurse = role === "NURSE";
  const isMother = role === "MOTHER";
  const canAcknowledge = isDoctor || isNurse;

  const loadAlerts = useCallback(async () => {
    setLoading(true);
    setError("");
    setAlerts([]);
    setSummary(null);
    setHistory([]);
    setHistoryId(null);

    try {
      const [records, metrics] = await Promise.all([
        apiFetch("/alerts/my"),
        apiFetch("/alerts/summary")
      ]);

      setAlerts(
        Array.isArray(records) ? records : []
      );

      setSummary(metrics);
    } catch (err) {
      setError(
        err.message || "Unable to load alerts."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAlerts();
  }, [loadAlerts]);

  const acknowledgeAlert = async (id) => {
    if (!window.confirm(
      "Confirm that you have reviewed this alert?"
    )) {
      return;
    }

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      await apiFetch(`/alerts/${id}/acknowledge`, {
        method: "PATCH"
      });

      setSuccess("Alert acknowledged.");

      await loadAlerts();
    } catch (err) {
      setError(
        err.message || "Unable to acknowledge alert."
      );
    } finally {
      setBusy(false);
    }
  };

  const resolveAlert = async (event) => {
    event.preventDefault();

    if (!resolutionNotes.trim()) {
      setError("Enter the clinical action taken.");
      return;
    }

    if (!window.confirm(
      "Confirm that clinical review is complete and resolve this alert?"
    )) {
      return;
    }

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      await apiFetch(`/alerts/${resolveId}/resolve`, {
        method: "PATCH",
        body: JSON.stringify({
          notes: resolutionNotes.trim()
        })
      });

      setResolveId(null);
      setResolutionNotes("");
      setSuccess("Alert resolved successfully.");

      await loadAlerts();
    } catch (err) {
      setError(
        err.message || "Unable to resolve alert."
      );
    } finally {
      setBusy(false);
    }
  };

  const viewHistory = async (id) => {
    setBusy(true);
    setError("");
    setHistory([]);
    setHistoryId(null);

    try {
      const records = await apiFetch(
        `/alerts/${id}/history`
      );

      setHistory(
        Array.isArray(records) ? records : []
      );

      setHistoryId(id);
    } catch (err) {
      setError(
        err.message || "Unable to load alert history."
      );
    } finally {
      setBusy(false);
    }
  };

  const filteredAlerts = alerts
    .filter((alert) => {
      const matchesSearch = [
        alert.motherName,
        alert.symptoms,
        alert.id
      ].join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

      return matchesSearch &&
        (status === "ALL" || alert.status === status) &&
        (severity === "ALL" || alert.severity === severity);
    })
    .sort((first, second) => {
      const priority = (alert) => {
        if (alert.status === "RESOLVED") return 3;
        if (alert.severity === "CRITICAL") return 0;
        if (alert.status === "ESCALATED") return 1;
        return 2;
      };

      return priority(first) - priority(second) ||
        new Date(second.createdAt) -
        new Date(first.createdAt);
    });

  const disabled = loading || busy;

  return (
    <DashboardLayout role={role}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "24px"
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "16px"
          }}
        >
          <div>
            <h1 style={{ margin: "0 0 8px" }}>
              {title}
            </h1>

            <p style={{ margin: 0, color: "#64748b" }}>
              {isMother
                ? "View screening alerts from your recovery check-ins."
                : "Monitor and review recovery screening alerts."}
            </p>
          </div>

          <button
            style={buttonStyle}
            disabled={disabled}
            onClick={loadAlerts}
          >
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>

        <div
          style={{
            ...cardStyle,
            background: "#fff7ed",
            borderColor: "#fed7aa"
          }}
        >
          <strong style={{ color: "#9a3412" }}>
            Important Safety Information
          </strong>

          <p
            style={{
              lineHeight: "1.7",
              marginBottom: 0
            }}
          >
            These alerts are generated from prototype
            screening rules and are not medical diagnoses.
            This application is not an emergency response
            service. Severe symptoms, heavy bleeding,
            breathing difficulties or thoughts of self-harm
            require immediate professional help.
            Do not wait for an application alert or response.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            style={{
              padding: "14px",
              background: "#fee2e2",
              color: "#991b1b",
              borderRadius: "8px"
            }}
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            style={{
              padding: "14px",
              background: "#dcfce7",
              color: "#166534",
              borderRadius: "8px"
            }}
          >
            {success}
          </div>
        )}

        <div style={gridStyle}>
          <InfoCard
            title="Total Alerts"
            value={summary?.totalAlerts ?? "—"}
          />

          <InfoCard
            title="Open Alerts"
            value={summary?.openAlerts ?? "—"}
          />

          <InfoCard
            title="Acknowledged"
            value={summary?.acknowledgedAlerts ?? "—"}
          />

          <InfoCard
            title="Escalated"
            value={summary?.escalatedAlerts ?? "—"}
          />

          <InfoCard
            title="Critical Unresolved"
            value={summary?.criticalAlerts ?? "—"}
          />

          <InfoCard
            title="Resolved"
            value={summary?.resolvedAlerts ?? "—"}
          />
        </div>

        <div style={cardStyle}>
          <h3 style={{ marginTop: 0 }}>
            Filter Alerts
          </h3>

          <div style={gridStyle}>
            <input
              style={inputStyle}
              placeholder="Search alerts..."
              aria-label="Search alerts"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

            <select
              style={inputStyle}
              aria-label="Alert status"
              value={status}
              onChange={(event) =>
                setStatus(event.target.value)
              }
            >
              <option value="ALL">All Statuses</option>
              <option value="OPEN">Open</option>
              <option value="ACKNOWLEDGED">
                Acknowledged
              </option>
              <option value="ESCALATED">
                Escalated
              </option>
              <option value="RESOLVED">
                Resolved
              </option>
            </select>

            <select
              style={inputStyle}
              aria-label="Alert severity"
              value={severity}
              onChange={(event) =>
                setSeverity(event.target.value)
              }
            >
              <option value="ALL">All Severities</option>
              <option value="CRITICAL">Critical</option>
              <option value="WARNING">Warning</option>
            </select>
          </div>
        </div>

        {resolveId !== null && isDoctor && (
          <div style={cardStyle}>
            <h2 style={{ marginTop: 0 }}>
              Resolve Alert #{resolveId}
            </h2>

            <form onSubmit={resolveAlert}>
              <label>
                Clinical Action Taken

                <textarea
                  style={{
                    ...inputStyle,
                    minHeight: "120px",
                    marginTop: "8px"
                  }}
                  value={resolutionNotes}
                  maxLength={2000}
                  required
                  disabled={busy}
                  onChange={(event) =>
                    setResolutionNotes(event.target.value)
                  }
                  placeholder="Document the clinical review and action taken..."
                />
              </label>

              <p style={{ color: "#64748b" }}>
                Resolving an alert records completion of
                review. It does not certify that the
                patient has fully recovered.
              </p>

              <div style={{ display: "flex", gap: "12px" }}>
                <button
                  type="submit"
                  style={buttonStyle}
                  disabled={disabled}
                >
                  Confirm Resolution
                </button>

                <button
                  type="button"
                  style={secondaryButton}
                  disabled={busy}
                  onClick={() => {
                    setResolveId(null);
                    setResolutionNotes("");
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {historyId !== null && canAcknowledge && (
          <div style={cardStyle}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}
            >
              <h2>Alert #{historyId} History</h2>

              <button
                style={secondaryButton}
                onClick={() => {
                  setHistoryId(null);
                  setHistory([]);
                }}
              >
                Close
              </button>
            </div>

            {history.map((activity) => (
              <div
                key={activity.id}
                style={{
                  borderLeft: "3px solid #cbd5e1",
                  padding: "12px 16px",
                  marginBottom: "12px"
                }}
              >
                <strong>{activity.action}</strong>

                <p style={{ color: "#64748b" }}>
                  {activity.performedBy} ·{" "}
                  {formatDate(activity.createdAt)}
                </p>

                <p style={{ whiteSpace: "pre-wrap" }}>
                  {activity.notes}
                </p>
              </div>
            ))}
          </div>
        )}

        <h2 style={{ marginBottom: 0 }}>
          Alert Records
        </h2>

        {loading ? (
          <div style={cardStyle}>
            Loading recovery alerts...
          </div>
        ) : error && !summary ? (
          <div style={cardStyle}>
            Alert records are currently unavailable.
          </div>
        ) : filteredAlerts.length === 0 ? (
          <div style={cardStyle}>
            No matching alerts found.
          </div>
        ) : (
          filteredAlerts.map((alert) => (
            <div
              key={alert.id}
              style={{
                ...cardStyle,
                borderLeft:
                  alert.status === "RESOLVED"
                    ? "5px solid #16a34a"
                    : alert.severity === "CRITICAL"
                    ? "5px solid #dc2626"
                    : "5px solid #f59e0b"
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "12px"
                }}
              >
                <h3 style={{ margin: 0 }}>
                  Alert #{alert.id}
                  {!isMother && ` — ${alert.motherName}`}
                </h3>

                <div
                  style={{
                    display: "flex",
                    gap: "8px",
                    flexWrap: "wrap"
                  }}
                >
                  <AlertBadge value={alert.severity} />
                  <AlertBadge value={alert.status} />
                </div>
              </div>

              <p
                style={{
                  fontSize: "16px",
                  lineHeight: "1.7"
                }}
              >
                {alert.symptoms}
              </p>

              <div
                style={{
                  ...gridStyle,
                  fontSize: "13px",
                  color: "#64748b"
                }}
              >
                <div>
                  <strong>Created</strong>
                  <p>{formatDate(alert.createdAt)}</p>
                </div>

                {!isMother && (
                  <div>
                    <strong>Escalation Deadline</strong>
                    <p>
                      {formatDate(alert.escalationDueAt)}
                    </p>
                  </div>
                )}

                <div>
                  <strong>Acknowledged</strong>
                  <p>{formatDate(alert.acknowledgedAt)}</p>
                </div>

                <div>
                  <strong>Escalated</strong>
                  <p>{formatDate(alert.escalatedAt)}</p>
                </div>

                <div>
                  <strong>Resolved</strong>
                  <p>{formatDate(alert.resolvedAt)}</p>
                </div>
              </div>

              {alert.resolutionNotes && canAcknowledge && (
                <div
                  style={{
                    background: "#f0fdf4",
                    padding: "14px",
                    borderRadius: "8px",
                    marginBottom: "16px"
                  }}
                >
                  <strong>Resolution Notes</strong>

                  <p style={{ whiteSpace: "pre-wrap" }}>
                    {alert.resolutionNotes}
                  </p>
                </div>
              )}

              {isMother &&
                alert.status !== "RESOLVED" && (
                  <p style={{ color: "#991b1b" }}>
                    Contact your healthcare team for
                    guidance. Seek urgent care for
                    severe or worsening symptoms.
                  </p>
              )}

              {canAcknowledge && (
                <div
                  style={{
                    display: "flex",
                    gap: "12px",
                    flexWrap: "wrap"
                  }}
                >
                  {!alert.acknowledgedAt &&
                    alert.status !== "RESOLVED" && (
                      <button
                        style={buttonStyle}
                        disabled={disabled}
                        onClick={() =>
                          acknowledgeAlert(alert.id)
                        }
                      >
                        Acknowledge
                      </button>
                    )}

                  {isDoctor &&
                    alert.status !== "RESOLVED" && (
                      <button
                        style={{
                          ...buttonStyle,
                          background: "#15803d"
                        }}
                        disabled={disabled}
                        onClick={() => {
                          setResolveId(alert.id);
                          setResolutionNotes("");
                        }}
                      >
                        Resolve Alert
                      </button>
                    )}

                  <button
                    style={secondaryButton}
                    disabled={disabled}
                    onClick={() => viewHistory(alert.id)}
                  >
                    View History
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </DashboardLayout>
  );
}

export default AlertManager;
