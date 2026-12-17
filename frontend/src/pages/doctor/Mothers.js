
import React, { useState, useEffect } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import MotherTable from "../../components/MotherTable";
import MotherEnrollment from "../../components/MotherEnrollment";
import { apiFetch } from "../../api/api";

function Mothers() {
  const [mothers, setMothers] = useState([]);
  const [showEnrollment, setShowEnrollment] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState("");

  const loadMothers = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await apiFetch("/mother/my");
      setMothers(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMothers();
  }, []);

  return (
    <DashboardLayout>
      <div style={{
        display: "flex",
        flexDirection: "column",
        gap: "24px"
      }}>

        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "16px"
        }}>
          <div>
            <h1>Patient Roster</h1>
            <p style={{ color: "var(--text-secondary)" }}>
              Manage and monitor your assigned mothers.
            </p>
          </div>

          <button
            onClick={() => {
              setSuccess("");
              setShowEnrollment(true);
            }}
            style={{
              background: "var(--primary-blue)",
              color: "white",
              padding: "12px 20px",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer"
            }}
          >
            + Add New Patient
          </button>
        </div>

        {error && (
          <p role="alert" style={{ color: "#b91c1c" }}>
            {error}
          </p>
        )}

        {success && (
          <p role="status" style={{ color: "#15803d" }}>
            {success}
          </p>
        )}

        {loading ? (
          <p>Loading patients...</p>
        ) : (
          <MotherTable mothers={mothers} />
        )}

        {showEnrollment && (
          <MotherEnrollment
            role="DOCTOR"
            onClose={() => setShowEnrollment(false)}
            onSuccess={() => {
              setShowEnrollment(false);
              setSuccess("Patient registered successfully.");
              loadMothers();
            }}
          />
        )}

      </div>
    </DashboardLayout>
  );
}

export default Mothers;
