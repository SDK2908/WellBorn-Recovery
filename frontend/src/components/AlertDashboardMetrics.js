
import React, {
  useState,
  useEffect,
  useCallback
} from "react";

import { Link } from "react-router-dom";
import InfoCard from "./InfoCard";
import { apiFetch } from "../api/api";

function AlertDashboardMetrics({ role }) {

  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadSummary = useCallback(async () => {

    setLoading(true);
    setError("");
    setSummary(null);

    try {
      const data = await apiFetch("/alerts/summary");
      setSummary(data);
    } catch (err) {
      setError("Alert metrics unavailable.");
    } finally {
      setLoading(false);
    }

  }, []);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  const paths = {
    DOCTOR: "/doctor/alerts",
    NURSE: "/nurse/alerts",
    CLINIC: "/clinic/alerts",
    MOTHER: "/mother/notifications"
  };

  if (!paths[role]) return null;

  const unresolved = summary
    ? summary.openAlerts +
      summary.acknowledgedAlerts +
      summary.escalatedAlerts
    : "—";

  return (

    <section
      aria-busy={loading}
      style={{
        background: "white",
        border: "1px solid #e1e7ef",
        borderRadius: "14px",
        padding: "24px",
        marginBottom: "24px",
        boxShadow: "var(--shadow)"
      }}
    >

      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "12px",
        marginBottom: "20px"
      }}>

        <h2 style={{ margin: 0 }}>
          Recovery Alert Overview
        </h2>

        <button
          type="button"
          onClick={loadSummary}
          disabled={loading}
          style={{
            border: "1px solid #cbd5e1",
            borderRadius: "8px",
            padding: "10px 14px",
            background: "#e8f1fa",
            color: "#345779",
            fontWeight: "600"
          }}
        >
          {loading ? "Loading..." : "Refresh"}
        </button>

      </div>

      {error && (
        <p role="alert" style={{
          color: "#991b1b",
          background: "#fee2e2",
          padding: "12px",
          borderRadius: "8px"
        }}>
          {error}
        </p>
      )}

      <div style={{
        display: "grid",
        gridTemplateColumns:
          "repeat(auto-fit, minmax(min(100%, 180px), 1fr))",
        gap: "16px"
      }}>

        <InfoCard
          title="Unresolved Alerts"
          value={unresolved}
        />

        <InfoCard
          title="Critical Alerts"
          value={summary?.criticalAlerts ?? "—"}
        />

        <InfoCard
          title="Escalated Alerts"
          value={summary?.escalatedAlerts ?? "—"}
        />

        <InfoCard
          title="Resolved Alerts"
          value={summary?.resolvedAlerts ?? "—"}
        />

      </div>

      <Link
        to={paths[role]}
        style={{
          display: "inline-block",
          marginTop: "20px",
          padding: "11px 18px",
          background: "var(--primary-blue, #426b96)",
          color: "white",
          borderRadius: "8px",
          textDecoration: "none",
          fontWeight: "600"
        }}
      >
        View Recovery Alerts
      </Link>

    </section>

  );
}

export default AlertDashboardMetrics;
