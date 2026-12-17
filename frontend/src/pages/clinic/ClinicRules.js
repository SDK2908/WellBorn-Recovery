
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import DashboardLayout from "../../layouts/DashboardLayout";
import { apiFetch } from "../../api/api";

const rules = [
  {
    symptom: "Severe Pain",
    condition: "Pain level 8 or above",
    severity: "CRITICAL"
  },
  {
    symptom: "High Temperature",
    condition: "Temperature 100.4°F or above",
    severity: "CRITICAL"
  },
  {
    symptom: "Heavy Bleeding",
    condition: "Bleeding reported as Heavy",
    severity: "CRITICAL"
  },
  {
    symptom: "Very Low Sleep",
    condition: "Sleep duration 3 hours or less",
    severity: "WARNING"
  },
  {
    symptom: "Very Low Mood",
    condition: "Mood reported as Very Low",
    severity: "WARNING"
  }
];

const cardStyle = {
  background: "white",
  borderRadius: "12px",
  border: "1px solid #e5e7eb",
  padding: "24px",
  marginBottom: "24px"
};

function ClinicRules() {
  const [clinic, setClinic] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch("/clinic/me")
      .then(setClinic)
      .catch((err) =>
        setError(
          err.message || "Unable to load clinic settings."
        )
      );
  }, []);

  const configuredHours = clinic?.escalationHours;

  const escalationHours =
    Number(configuredHours) > 0
      ? configuredHours
      : 24;

  return (
    <DashboardLayout role="CLINIC">
      <h1>Red Flag Rules</h1>

      <p style={{ color: "#64748b" }}>
        Review the current recovery screening and
        escalation configuration.
      </p>

      <div
        style={{
          ...cardStyle,
          background: "#fff7ed",
          borderColor: "#fed7aa"
        }}
      >
        <strong>Prototype Screening Rules</strong>

        <p style={{ lineHeight: "1.7" }}>
          These thresholds are development rules,
          not clinically validated triage criteria.
          They do not replace medical judgement or
          emergency services.
        </p>
      </div>

      {error && (
        <p role="alert" style={{ color: "#991b1b" }}>
          {error}
        </p>
      )}

      <div style={cardStyle}>
        <h2>Escalation Configuration</h2>

        <h3>
          Warning alert deadline:{" "}
          {clinic ? `${escalationHours} hours` : "Unavailable"}
        </h3>

        <p>
          Unresolved warning alerts are escalated after
          the configured deadline. Critical screening
          alerts enter the escalation queue immediately.
        </p>

        <p>
          Changes to the escalation duration apply to
          newly created alerts.
        </p>

        <Link to="/clinic/settings">
          Manage Clinic Settings
        </Link>
      </div>

      <div
        style={{
          ...cardStyle,
          overflowX: "auto"
        }}
      >
        <h2>Active Screening Rules</h2>

        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            textAlign: "left"
          }}
        >
          <thead>
            <tr style={{ background: "#f8fafc" }}>
              {[
                "Screening Category",
                "Condition",
                "Severity"
              ].map((heading) => (
                <th
                  key={heading}
                  style={{ padding: "14px" }}
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rules.map((rule) => (
              <tr key={rule.symptom}>
                <td style={{ padding: "14px" }}>
                  {rule.symptom}
                </td>

                <td style={{ padding: "14px" }}>
                  {rule.condition}
                </td>

                <td
                  style={{
                    padding: "14px",
                    color:
                      rule.severity === "CRITICAL"
                        ? "#b91c1c"
                        : "#92400e",
                    fontWeight: "600"
                  }}
                >
                  {rule.severity}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <p style={{ color: "#64748b" }}>
          Screening thresholds are read-only in this
          version of WellBorn Recovery.
        </p>
      </div>

      <div style={cardStyle}>
        <h2>Alert Management</h2>

        <p>
          Doctors and assigned nurses can acknowledge
          alerts. Only the assigned doctor can resolve
          clinical alerts.
        </p>

        <Link to="/clinic/alerts">
          Open Clinic Alert Oversight
        </Link>
      </div>
    </DashboardLayout>
  );
}

export default ClinicRules;
