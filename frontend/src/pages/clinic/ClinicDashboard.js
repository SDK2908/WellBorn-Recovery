
import React, {
  useState,
  useEffect,
  useCallback
} from "react";

import DashboardLayout from "../../layouts/DashboardLayout";
import InfoCard from "../../components/InfoCard";
import AlertDashboardMetrics from "../../components/AlertDashboardMetrics";
import { apiFetch } from "../../api/api";

function ClinicDashboard() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadMetrics = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await apiFetch("/clinic/metrics");
      setMetrics(data);
    } catch (err) {
      setMetrics(null);
      setError(
        err.message || "Unable to load clinic metrics."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMetrics();
  }, [loadMetrics]);

  return (
    <DashboardLayout role="CLINIC">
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
            gap: "12px"
          }}
        >
          <div>
            <h1 style={{ margin: "0 0 8px" }}>
              Clinic Dashboard
            </h1>

            <p style={{ color: "#64748b", margin: 0 }}>
              Manage your clinic and monitor recovery services.
            </p>
          </div>

          <button
            onClick={loadMetrics}
            disabled={loading}
            style={{
              background: "var(--primary-blue, #2563eb)",
              color: "white",
              border: "none",
              borderRadius: "8px",
              padding: "11px 18px",
              cursor: "pointer"
            }}
          >
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>

        {error && (
          <p role="alert" style={{ color: "#991b1b" }}>
            {error}
          </p>
        )}

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(min(100%, 220px), 1fr))",
            gap: "20px"
          }}
        >
          <InfoCard
            title="Total Doctors"
            value={metrics?.totalDoctors ?? "—"}
          />

          <InfoCard
            title="Total Mothers"
            value={metrics?.totalMothers ?? "—"}
          />

          <InfoCard
            title="Total Appointments"
            value={metrics?.totalAppointments ?? "—"}
          />
        </div>

        <AlertDashboardMetrics role="CLINIC" />
      </div>
    </DashboardLayout>
  );
}

export default ClinicDashboard;
