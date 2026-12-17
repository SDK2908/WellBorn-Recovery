
import React, { useState, useEffect } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import MotherTable from "../../components/MotherTable";
import MotherEnrollment from "../../components/MotherEnrollment";
import { apiFetch } from "../../api/api";

function ClinicMothers() {
  const [mothers, setMothers] = useState([]);
  const [showEnrollment, setShowEnrollment] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState("");

  const loadMothers = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await apiFetch("/clinic/mothers");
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
            <h1>Facility Patients</h1>
            <p style={{ color: "var(--text-secondary)" }}>
              Manage mothers enrolled in your clinic.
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
            + Enroll Mother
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
            role="CLINIC"
            onClose={() => setShowEnrollment(false)}
            onSuccess={() => {
              setShowEnrollment(false);
              setSuccess("Mother enrolled successfully.");
              loadMothers();
            }}
          />
        )}

      </div>
    </DashboardLayout>
  );
}

export default ClinicMothers;
