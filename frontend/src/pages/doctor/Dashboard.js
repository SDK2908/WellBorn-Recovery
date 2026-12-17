import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import DashboardLayout from "../../layouts/DashboardLayout";
import InfoCard from "../../components/InfoCard";
import AssessmentTable from "../../components/AssessmentTable";
import AlertDashboardMetrics from "../../components/AlertDashboardMetrics";
import { apiFetch } from "../../api/api";

const cardStyle = {
  background: "var(--bg-surface)",
  border: "1px solid var(--border-light)",
  borderRadius: "12px",
  padding: "24px"
};

function getAppointmentDate(appointment) {
  if (!appointment.appointmentDate ||
      !appointment.appointmentTime) {
    return null;
  }

  const date = new Date(
    `${appointment.appointmentDate}T${appointment.appointmentTime}`
  );

  return Number.isNaN(date.getTime()) ? null : date;
}

function isUpcoming(appointment) {
  const status = String(appointment.status || "")
    .trim()
    .toLowerCase();

  if (!["scheduled", "confirmed", "pending", "booked"]
    .includes(status)) {
    return false;
  }

  const date = getAppointmentDate(appointment);

  return date !== null && date >= new Date();
}

function newestFirst(items, dateField) {
  return [...items].sort((a, b) => {
    const dateOrder = String(b[dateField] || "")
      .localeCompare(String(a[dateField] || ""));

    return dateOrder ||
      Number(b.id || 0) - Number(a.id || 0);
  });
}

function getFlags(checkIn) {
  const flags = [];

  if (checkIn.painLevel >= 8) {
    flags.push("Severe pain");
  }

  if (checkIn.temperature >= 100.4) {
    flags.push("Fever");
  }

  if (String(checkIn.bleeding).toLowerCase() === "heavy") {
    flags.push("Heavy bleeding");
  }

  if (checkIn.sleepHours != null &&
      checkIn.sleepHours <= 3) {
    flags.push("Limited sleep");
  }

  if (String(checkIn.mood).toLowerCase() === "very low") {
    flags.push("Very low mood");
  }

  return flags;
}

function Dashboard() {
  const navigate = useNavigate();

  const [mothers, setMothers] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [checkIns, setCheckIns] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboardData = async () => {
    setLoading(true);
    setError("");

    try {
      const [
        motherData,
        appointmentData,
        assessmentData,
        checkInData
      ] = await Promise.all([
        apiFetch("/mother/my"),
        apiFetch("/appointment/doctor"),
        apiFetch("/assessment/doctor"),
        apiFetch("/checkin/doctor")
      ]);

      setMothers(motherData || []);
      setAppointments(appointmentData || []);
      setAssessments(assessmentData || []);
      setCheckIns(checkInData || []);

    } catch (err) {
      setError(
        err.message || "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const assignedIds = new Set(
    mothers.map((mother) => String(mother.id))
  );

  const latestByMother = new Map();

  newestFirst(checkIns, "checkInDate")
    .forEach((checkIn) => {
      const motherId = String(checkIn.mother?.id);

      if (
        assignedIds.has(motherId) &&
        !latestByMother.has(motherId)
      ) {
        latestByMother.set(motherId, checkIn);
      }
    });

  const flaggedPatients = mothers
    .map((mother) => {
      const checkIn = latestByMother.get(
        String(mother.id)
      );

      return {
        mother,
        checkIn,
        flags: checkIn ? getFlags(checkIn) : []
      };
    })
    .filter((patient) => patient.flags.length > 0);

  const upcomingAppointments = appointments
    .filter(isUpcoming)
    .sort(
      (a, b) =>
        getAppointmentDate(a) - getAppointmentDate(b)
    );

  const recentAssessments = newestFirst(
    assessments,
    "assessmentDate"
  ).slice(0, 5);

  const unavailable = loading || Boolean(error);

  return (
    <DashboardLayout>
      <div style={{
        display: "flex",
        flexDirection: "column",
        gap: "28px"
      }}>

        <header style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "16px"
        }}>
          <div>
            <h1>Doctor Dashboard</h1>

            <p style={{ color: "var(--text-secondary)" }}>
              Review assigned patients, recovery alerts,
              assessments and upcoming appointments.
            </p>
          </div>

          <button
            onClick={loadDashboardData}
            disabled={loading}
          >
            {loading ? "Loading..." : "Refresh Dashboard"}
          </button>
        </header>

        {error && (
          <div
            role="alert"
            style={{
              background: "#fee2e2",
              color: "#991b1b",
              padding: "16px",
              borderRadius: "8px"
            }}
          >
            {error}
          </div>
        )}

        <div style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(min(100%, 220px), 1fr))",
          gap: "20px",
          alignItems: "start"
        }}>
          {[
            ["My Patients", mothers.length],
            ["Flagged Latest Check-Ins", flaggedPatients.length],
            ["Upcoming Appointments", upcomingAppointments.length],
            [
              "Patients Without Check-Ins",
              mothers.length - latestByMother.size
            ]
          ].map(([title, value]) => (
            <InfoCard
              key={title}
              title={title}
              value={unavailable ? "—" : value}
            />
          ))}
        </div>

        {/* Phase 7 Alert Metrics */}

        <AlertDashboardMetrics role="DOCTOR" />

        <section style={cardStyle}>
          <h2 style={{ marginTop: 0 }}>
            Patients Requiring Review
          </h2>

          <p style={{ color: "var(--text-secondary)" }}>
            Based on each patient's latest recorded check-in.
            These are prototype symptom flags, not confirmed
            diagnoses or unresolved clinical alerts.
          </p>

          {loading ? (
            <p role="status">Loading patient records...</p>
          ) : error ? (
            <p>Patient records are unavailable.</p>
          ) : flaggedPatients.length === 0 ? (
            <p>
              No configured symptom flags were detected in
              the available latest check-ins.
            </p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%" }}>
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Check-In Date</th>
                    <th>Recorded Flags</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {flaggedPatients.map((patient) => (
                    <tr key={patient.mother.id}>
                      <td>{patient.mother.fullName}</td>

                      <td>{patient.checkIn.checkInDate}</td>

                      <td style={{
                        color: "#b91c1c",
                        fontWeight: "600"
                      }}>
                        {patient.flags.join(", ")}
                      </td>

                      <td>
                        <button
                          onClick={() =>
                            navigate(
                              `/doctor/mothers/${patient.mother.id}`
                            )
                          }
                        >
                          Review Patient
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <p style={{
            color: "var(--text-secondary)",
            fontSize: "13px"
          }}>
            Older flags may still require follow-up.
            Use Red Flag Alerts to review, acknowledge
            and resolve recorded alerts. WellBorn is not
            an emergency monitoring service.
          </p>

          <button
            onClick={() => navigate("/doctor/alerts")}
          >
            View Red Flag Alerts
          </button>
        </section>

        <section style={cardStyle}>
          <h2 style={{ marginTop: 0 }}>
            Upcoming Appointments
          </h2>

          {loading ? (
            <p>Loading appointments...</p>
          ) : error ? (
            <p>Appointments are unavailable.</p>
          ) : upcomingAppointments.length === 0 ? (
            <p>No upcoming appointments.</p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%" }}>
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Type</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {upcomingAppointments.slice(0, 5)
                    .map((appointment) => (
                      <tr key={appointment.id}>
                        <td>
                          {appointment.mother?.fullName || "—"}
                        </td>
                        <td>{appointment.appointmentDate}</td>
                        <td>{appointment.appointmentTime}</td>
                        <td>{appointment.appointmentType}</td>
                        <td>{appointment.status}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}

          <button
            style={{ marginTop: "16px" }}
            onClick={() => navigate("/doctor/appointments")}
          >
            View All Appointments
          </button>
        </section>

        <section>
          <h2>Recent Assessments</h2>

          {loading ? (
            <p>Loading assessments...</p>
          ) : error ? (
            <p>Assessments are unavailable.</p>
          ) : (
            <AssessmentTable
              assessments={recentAssessments}
            />
          )}
        </section>

      </div>
    </DashboardLayout>
  );
}

export default Dashboard;