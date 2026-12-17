
import React, { useEffect, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { apiFetch } from "../../api/api";

const cardStyle = {
  background: "var(--bg-surface)",
  border: "1px solid var(--border-light)",
  borderRadius: "12px",
  padding: "24px"
};

function MyAssessments() {
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAssessments = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await apiFetch("/assessment/my");

      setAssessments(
        Array.isArray(data) ? data : []
      );

    } catch (err) {
      setError(
        err.message || "Unable to load assessments."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAssessments();
  }, []);

  return (
    <DashboardLayout>
      <div style={{
        display: "flex",
        flexDirection: "column",
        gap: "24px"
      }}>

        <header>
          <h1>My Assessments</h1>

          <p style={{ color: "var(--text-secondary)" }}>
            Review clinical assessments recorded
            by your healthcare provider.
          </p>
        </header>

        <div style={cardStyle}>
          Assessments reflect your condition at the time
          they were recorded. Contact your healthcare
          provider if your symptoms change or you have
          concerns about your recovery.
        </div>

        {loading ? (
          <p role="status">Loading assessments...</p>
        ) : error ? (
          <div role="alert" style={cardStyle}>
            <p style={{ color: "#b91c1c" }}>
              {error}
            </p>

            <button onClick={loadAssessments}>
              Try Again
            </button>
          </div>
        ) : assessments.length === 0 ? (
          <div style={{
            ...cardStyle,
            textAlign: "center"
          }}>
            <h3>No Assessments Yet</h3>

            <p>
              Your doctor will record assessments
              during your recovery journey.
            </p>
          </div>
        ) : (
          assessments.map((assessment) => (
            <article
              key={assessment.id}
              style={cardStyle}
            >

              <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "12px"
              }}>

                <h3 style={{ margin: 0 }}>
                  Assessment #{assessment.id}
                </h3>

                <span style={{
                  background: "var(--pastel-blue)",
                  color: "var(--primary-blue)",
                  padding: "8px 14px",
                  borderRadius: "20px"
                }}>
                  {assessment.overallRecovery ||
                    "Not recorded"}
                </span>

              </div>

              <p style={{ color: "var(--text-secondary)" }}>
                Recorded on: {assessment.assessmentDate}
              </p>

              <div style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(180px, 1fr))",
                gap: "16px",
                marginTop: "20px"
              }}>

                {[
                  ["Physical Recovery", "physicalRecovery"],
                  ["Mental Wellbeing", "mentalWellbeing"],
                  ["Wound Healing", "woundHealing"],
                  ["Breastfeeding", "breastfeedingStatus"]
                ].map(([label, key]) => (

                  <div
                    key={key}
                    style={{
                      background: "var(--bg-main)",
                      borderRadius: "8px",
                      padding: "16px",
                      overflowWrap: "anywhere"
                    }}
                  >
                    <small style={{
                      color: "var(--text-secondary)"
                    }}>
                      {label}
                    </small>

                    <p style={{ fontWeight: "600" }}>
                      {assessment[key] || "Not recorded"}
                    </p>
                  </div>

                ))}

              </div>

              <div style={{
                marginTop: "24px",
                padding: "16px",
                background: "var(--bg-main)",
                borderRadius: "8px"
              }}>
                <strong>Doctor's Remarks</strong>

                <p style={{
                  whiteSpace: "pre-wrap",
                  overflowWrap: "anywhere"
                }}>
                  {assessment.remarks ||
                    "No additional remarks recorded."}
                </p>
              </div>

            </article>
          ))
        )}

      </div>
    </DashboardLayout>
  );
}

export default MyAssessments;
