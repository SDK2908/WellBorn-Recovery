
import React, {
  useState,
  useEffect,
  useCallback,
  useRef
} from "react";

import { Link } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import InfoCard from "./InfoCard";
import { apiFetch } from "../api/api";

const cardStyle = {
  background: "white",
  padding: "24px",
  borderRadius: "12px",
  border: "1px solid #e5e7eb",
  boxShadow: "0 2px 8px rgba(0,0,0,0.04)"
};

const gridStyle = {
  display: "grid",
  gridTemplateColumns:
    "repeat(auto-fit, minmax(min(100%, 240px), 1fr))",
  gap: "20px",
  alignItems: "start"
};

const buttonStyle = {
  background: "var(--primary-blue, #2563eb)",
  color: "white",
  padding: "11px 18px",
  border: "none",
  borderRadius: "8px",
  fontWeight: "600",
  cursor: "pointer",
  textDecoration: "none",
  display: "inline-block"
};

const mutedStyle = {
  color: "#64748b",
  lineHeight: "1.7"
};

function ConsentBadge({ status }) {
  const colors = {
    ACTIVE: ["#dcfce7", "#166534"],
    PENDING: ["#fef3c7", "#92400e"],
    REVOKED: ["#fee2e2", "#991b1b"]
  };

  const [background, color] =
    colors[status] || colors.PENDING;

  return (
    <span
      style={{
        background,
        color,
        padding: "6px 12px",
        borderRadius: "20px",
        fontSize: "12px",
        fontWeight: "600"
      }}
    >
      {status || "PENDING"}
    </span>
  );
}

function RestrictedNotice({ category }) {
  return (
    <div
      style={{
        ...cardStyle,
        textAlign: "center",
        padding: "40px 24px"
      }}
    >
      <div style={{ fontSize: "36px" }}>
        🔒
      </div>

      <h2>Access Restricted</h2>

      <p style={mutedStyle}>
        Permission to view {category} has not been
        granted, or has been withdrawn.
      </p>

      <p style={mutedStyle}>
        The mother controls which recovery
        information is shared with you.
      </p>

      <Link
        to="/family/dashboard"
        style={buttonStyle}
      >
        Return to Dashboard
      </Link>
    </div>
  );
}

function PermissionCard({
  title,
  description,
  allowed,
  path
}) {
  return (
    <div style={cardStyle}>
      <h3 style={{ marginTop: 0 }}>
        {title}
      </h3>

      <p style={mutedStyle}>
        {description}
      </p>

      <p
        style={{
          color: allowed ? "#166534" : "#92400e",
          fontWeight: "600"
        }}
      >
        {allowed
          ? "Access granted"
          : "Permission required"}
      </p>

      {allowed ? (
        <Link to={path} style={buttonStyle}>
          View {title}
        </Link>
      ) : (
        <span style={{ color: "#64748b" }}>
          🔒 Not currently shared
        </span>
      )}
    </div>
  );
}

function AppointmentList({ records }) {
  if (records.length === 0) {
    return (
      <div style={cardStyle}>
        No shared appointments found.
      </div>
    );
  }

  return (
    <div
      style={{
        ...cardStyle,
        overflowX: "auto"
      }}
    >
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          textAlign: "left",
          minWidth: "600px"
        }}
      >
        <thead>
          <tr style={{ background: "#f8fafc" }}>
            {[
              "Date",
              "Time",
              "Appointment Type",
              "Doctor",
              "Status"
            ].map((heading) => (
              <th
                key={heading}
                style={{
                  padding: "14px",
                  borderBottom: "1px solid #e5e7eb"
                }}
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {records.map((appointment) => (
            <tr key={appointment.id}>
              {[
                appointment.appointmentDate,
                appointment.appointmentTime,
                appointment.appointmentType,
                appointment.doctorName,
                appointment.status
              ].map((value, index) => (
                <td
                  key={index}
                  style={{
                    padding: "14px",
                    borderBottom: "1px solid #e5e7eb"
                  }}
                >
                  {value || "—"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CarePlanList({ records }) {
  if (records.length === 0) {
    return (
      <div style={cardStyle}>
        No shared care plans found.
      </div>
    );
  }

  return (
    <div style={gridStyle}>
      {records.map((plan) => (
        <div
          key={plan.id}
          style={{
            ...cardStyle,
            overflowWrap: "anywhere"
          }}
        >
          <h2 style={{ marginTop: 0 }}>
            {plan.planTitle || "Care Plan"}
          </h2>

          <p
            style={{
              color:
                plan.status?.toUpperCase() === "ACTIVE"
                  ? "#166534"
                  : "#64748b",
              fontWeight: "600"
            }}
          >
            {plan.status || "Not specified"}
          </p>

          {[
            ["Exercise Plan", plan.exercisePlan],
            ["Nutrition Plan", plan.nutritionPlan],
            [
              "Lifestyle Recommendations",
              plan.lifestyleRecommendations
            ]
          ].map(([title, value]) => (
            <section key={title}>
              <h4 style={{ marginBottom: "8px" }}>
                {title}
              </h4>

              <p
                style={{
                  ...mutedStyle,
                  whiteSpace: "pre-wrap"
                }}
              >
                {value || "Not specified"}
              </p>
            </section>
          ))}

          <div
            style={{
              background: "#f8fafc",
              padding: "12px",
              borderRadius: "8px"
            }}
          >
            <strong>Next Follow-up:</strong>{" "}
            {plan.nextFollowUpDate || "Not scheduled"}
          </div>
        </div>
      ))}
    </div>
  );
}

function FamilyPortal({ page = "dashboard" }) {
  const [dashboard, setDashboard] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const requestId = useRef(0);

  const loadData = useCallback(async () => {
    const currentRequest = ++requestId.current;

    setLoading(true);
    setError("");
    setDashboard(null);
    setRecords([]);

    try {
      const summary = await apiFetch(
        "/family/dashboard"
      );

      if (currentRequest !== requestId.current) {
        return;
      }

      setDashboard(summary);

      let data = [];

      if (
        page === "appointments" &&
        summary.appointmentsAllowed
      ) {
        data = await apiFetch(
          "/family/appointments"
        );
      }

      if (
        page === "careplans" &&
        summary.carePlansAllowed
      ) {
        data = await apiFetch(
          "/family/careplans"
        );
      }

      if (currentRequest !== requestId.current) {
        return;
      }

      setRecords(
        Array.isArray(data) ? data : []
      );
    } catch (err) {
      if (currentRequest !== requestId.current) {
        return;
      }

      setRecords([]);
      setDashboard(null);

      setError(
        err.message ||
        "Unable to load shared information."
      );
    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
      }
    }
  }, [page]);

  useEffect(() => {
  const requestTracker = requestId;

  loadData();

  // Recheck consent when returning to the tab.
  const handleVisibility = () => {
    if (document.visibilityState === "visible") {
      loadData();
    }
  };

  document.addEventListener(
    "visibilitychange",
    handleVisibility
  );

  return () => {
    requestTracker.current++;

    document.removeEventListener(
      "visibilitychange",
      handleVisibility
    );
  };
}, [loadData]);
  const titles = {
    dashboard: "Family Dashboard",
    appointments: "Shared Appointments",
    careplans: "Shared Care Plans"
  };

  const descriptions = {
    dashboard:
      "Support your loved one's postpartum recovery.",
    appointments:
      "View appointment information shared with you.",
    careplans:
      "View recovery guidance shared with you."
  };

  return (
    <DashboardLayout role="FAMILY">
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "24px"
        }}
      >
        {/* Page header */}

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
              {titles[page]}
            </h1>

            <p style={{ ...mutedStyle, margin: 0 }}>
              {descriptions[page]}
            </p>
          </div>

          <button
            style={buttonStyle}
            onClick={loadData}
            disabled={loading}
          >
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>

        {/* Privacy notice */}

        <div
          style={{
            ...cardStyle,
            background: "#eff6ff",
            borderColor: "#bfdbfe"
          }}
        >
          <strong style={{ color: "#1e40af" }}>
            Privacy & Consent
          </strong>

          <p
            style={{
              ...mutedStyle,
              marginBottom: 0
            }}
          >
            Your access is read-only and controlled
            by the mother. Sharing permissions can
            change at any time. Private recovery
            records are not available through this
            family portal.
          </p>
        </div>

        {loading ? (
          <div style={cardStyle}>
            Checking sharing permissions...
          </div>
        ) : error ? (
          <div style={cardStyle} role="alert">
            <h3 style={{ color: "#991b1b" }}>
              Unable to load information
            </h3>

            <p>{error}</p>

            <button
              style={buttonStyle}
              onClick={loadData}
            >
              Try Again
            </button>
          </div>
        ) : dashboard ? (
          <>
            {/* Current consent */}

            <div style={cardStyle}>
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
                  <h2 style={{ margin: "0 0 8px" }}>
                    Welcome, {dashboard.familyName}
                  </h2>

                  <span style={mutedStyle}>
                    Relationship:{" "}
                    {dashboard.relationship}
                  </span>
                </div>

                <ConsentBadge
                  status={dashboard.consentStatus}
                />
              </div>
            </div>

            {/* Dashboard */}

            {page === "dashboard" && (
              <>
                <div style={gridStyle}>
                  <InfoCard
                    title="Shared Appointments"
                    value={
                      dashboard.appointmentsAllowed
                        ? dashboard.totalAppointments ?? "N/A"
                        : "Restricted"
                    }
                  />

                  <InfoCard
                    title="Active Care Plans"
                    value={
                      dashboard.carePlansAllowed
                        ? dashboard.activeCarePlans ?? "N/A"
                        : "Restricted"
                    }
                  />
                </div>

                <h2 style={{ marginBottom: 0 }}>
                  Sharing Permissions
                </h2>

                <div style={gridStyle}>
                  <PermissionCard
                    title="Appointments"
                    description="View shared appointment schedules and status."
                    allowed={
                      dashboard.appointmentsAllowed
                    }
                    path="/family/appointments"
                  />

                  <PermissionCard
                    title="Care Plans"
                    description="View shared exercise, nutrition and lifestyle guidance."
                    allowed={
                      dashboard.carePlansAllowed
                    }
                    path="/family/careplans"
                  />
                </div>

                <div style={cardStyle}>
                  <h2 style={{ marginTop: 0 }}>
                    Supporting Recovery
                  </h2>

                  <ul
                    style={{
                      ...mutedStyle,
                      paddingLeft: "20px"
                    }}
                  >
                    <li>
                      Help with daily household tasks.
                    </li>
                    <li>
                      Encourage rest and regular meals.
                    </li>
                    <li>
                      Offer emotional support and listen.
                    </li>
                    <li>
                      Help with appointments when requested.
                    </li>
                    <li>
                      Respect personal boundaries and privacy.
                    </li>
                  </ul>

                  <p style={mutedStyle}>
                    Follow guidance from the healthcare
                    team. This portal does not provide
                    emergency monitoring or replace
                    professional medical care.
                  </p>
                </div>
              </>
            )}

            {/* Appointments */}

            {page === "appointments" && (
              dashboard.appointmentsAllowed ? (
                <AppointmentList records={records} />
              ) : (
                <RestrictedNotice
                  category="appointments"
                />
              )
            )}

            {/* Care plans */}

            {page === "careplans" && (
              dashboard.carePlansAllowed ? (
                <CarePlanList records={records} />
              ) : (
                <RestrictedNotice
                  category="care plans"
                />
              )
            )}
          </>
        ) : null}
      </div>
    </DashboardLayout>
  );
}

export default FamilyPortal;
