
import React, {
  useEffect,
  useState,
  useCallback
} from "react";

import DashboardLayout from "../../layouts/DashboardLayout";
import InfoCard from "../../components/InfoCard";
import AlertDashboardMetrics from "../../components/AlertDashboardMetrics";
import { apiFetch } from "../../api/api";
import { Link } from "react-router-dom";

import {
  cardStyle,
  gridStyle,
  latestByMother,
  getScreeningFlags,
  getScreeningStatus,
  ScreeningBadge,
  MonitoringNotice
} from "./NurseCheckIns";

function NurseDashboard() {

  const [profile, setProfile] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [patients, setPatients] = useState([]);
  const [checkIns, setCheckIns] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {

    setLoading(true);
    setError("");

    try {

      const [
        nurse,
        dashboard,
        mothers,
        records
      ] = await Promise.all([
        apiFetch("/nurse/me"),
        apiFetch("/nurse/dashboard"),
        apiFetch("/nurse/patients"),
        apiFetch("/nurse/checkins")
      ]);

      if (
        !nurse ||
        !dashboard ||
        !Array.isArray(mothers) ||
        !Array.isArray(records)
      ) {
        throw new Error(
          "Invalid dashboard response."
        );
      }

      setProfile(nurse);
      setMetrics(dashboard);
      setPatients(mothers);
      setCheckIns(records);

    } catch (err) {

      setProfile(null);
      setMetrics(null);
      setPatients([]);
      setCheckIns([]);

      setError(
        err.message ||
        "Unable to load nurse dashboard."
      );

    } finally {

      setLoading(false);

    }

  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const latestRecords = latestByMother(checkIns);

  const flaggedPatients = patients

    .map(patient => ({
      ...patient,
      latestCheckIn:
        latestRecords.get(String(patient.id))
    }))

    .filter(patient =>
      patient.latestCheckIn &&
      getScreeningFlags(
        patient.latestCheckIn
      ).length > 0
    )

    .sort((a, b) => {

      const priority = patient =>
        getScreeningStatus(
          patient.latestCheckIn
        ).label === "Urgent Review" ? 0 : 1;

      return priority(a) - priority(b);
    });

  const withoutCheckIns = patients.filter(
    patient =>
      !latestRecords.has(String(patient.id))
  );

  const buttonStyle = {
    display: "inline-block",
    background: "var(--primary-blue, #2563eb)",
    color: "white",
    border: "none",
    borderRadius: "8px",
    padding: "11px 18px",
    cursor: "pointer",
    fontWeight: "600",
    textDecoration: "none"
  };

  return (

    <DashboardLayout>

      <div style={{
        display: "flex",
        flexDirection: "column",
        gap: "24px"
      }}>

        {/* Dashboard Header */}

        <header style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "16px"
        }}>

          <div>

            <h1>
              {profile
                ? `Welcome, ${profile.nurseName}`
                : "Nurse Dashboard"}
            </h1>

            <p style={{
              color: "var(--text-secondary)"
            }}>
              Monitor assigned mothers, review recovery
              check-ins and manage patient alerts.
            </p>

          </div>

          <button
            style={buttonStyle}
            onClick={loadDashboard}
            disabled={loading}
          >
            {loading
              ? "Loading..."
              : "Refresh Dashboard"}
          </button>

        </header>

        {loading ? (

          <p role="status">
            Loading dashboard...
          </p>

        ) : error ? (

          <section style={cardStyle}>

            <p role="alert" style={{
              color: "#b91c1c"
            }}>
              {error}
            </p>

            <button
              style={buttonStyle}
              onClick={loadDashboard}
            >
              Try Again
            </button>

          </section>

        ) : (

          <>

            {/* Patient Overview */}

            <div style={gridStyle}>

              {[
                [
                  "Assigned Patients",
                  metrics?.assignedPatients
                ],
                [
                  "Patients With Check-Ins",
                  metrics?.patientsWithCheckIns
                ],
                [
                  "Patients Without Check-Ins",
                  metrics?.patientsWithoutCheckIns
                ],
                [
                  "Latest Screening Flags",
                  metrics?.patientsWithLatestFlags
                ]
              ].map(([title, value]) => (

                <InfoCard
                  key={title}
                  title={title}
                  value={value ?? "—"}
                />

              ))}

            </div>

            {/* Phase 7 Alert Metrics */}

            <AlertDashboardMetrics role="NURSE" />

            <MonitoringNotice />

            {/* Flagged Patients */}

            <section style={cardStyle}>

              <h2 style={{ marginTop: 0 }}>
                Patients Requiring Review
              </h2>

              <p style={{
                color: "var(--text-secondary)"
              }}>
                Based on each patient's latest recorded
                check-in. These are screening results,
                not unresolved alert counts.
              </p>

              {flaggedPatients.length === 0 ? (

                <p>
                  No screening flags detected in
                  available latest check-ins.
                </p>

              ) : (

                <div style={{
                  display: "grid",
                  gap: "16px"
                }}>

                  {flaggedPatients.map(patient => (

                    <div
                      key={patient.id}
                      style={{
                        border:
                          "1px solid var(--border-light)",
                        borderRadius: "10px",
                        padding: "16px"
                      }}
                    >

                      <h3 style={{ marginTop: 0 }}>
                        {patient.fullName}
                      </h3>

                      <ScreeningBadge
                        checkIn={patient.latestCheckIn}
                      />

                      <p>
                        Latest check-in: {
                          patient.latestCheckIn.checkInDate
                        }
                      </p>

                      <p>
                        {getScreeningFlags(
                          patient.latestCheckIn
                        ).join(", ")}
                      </p>

                      <p>
                        Assigned doctor: {
                          patient.doctorName ||
                          "Not available"
                        }
                      </p>

                      <Link
                        style={buttonStyle}
                        to={`/nurse/patients/${patient.id}`}
                      >
                        Review Patient
                      </Link>

                    </div>

                  ))}

                </div>

              )}

              <p style={{
                color: "var(--text-secondary)",
                fontSize: "13px"
              }}>
                Previous alerts may still require review.
                Use Patient Alerts to view and acknowledge
                alerts for your assigned patients.
              </p>

              <Link
                style={buttonStyle}
                to="/nurse/alerts"
              >
                View Patient Alerts
              </Link>

            </section>

            {/* Patients Without Check-Ins */}

            <section style={cardStyle}>

              <h2 style={{ marginTop: 0 }}>
                Patients Without Check-Ins
              </h2>

              {withoutCheckIns.length === 0 ? (

                <p>
                  No assigned patients without
                  recorded check-ins.
                </p>

              ) : withoutCheckIns.map(patient => (

                <div
                  key={patient.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "12px",
                    padding: "16px 0",
                    borderBottom:
                      "1px solid var(--border-light)"
                  }}
                >

                  <div>

                    <strong>
                      {patient.fullName}
                    </strong>

                    <p style={{
                      color: "var(--text-secondary)"
                    }}>
                      Assigned doctor: {
                        patient.doctorName ||
                        "Not available"
                      }
                    </p>

                  </div>

                  <Link
                    style={buttonStyle}
                    to={`/nurse/patients/${patient.id}`}
                  >
                    View Patient
                  </Link>

                </div>

              ))}

            </section>

            {/* Quick Access */}

            <section style={cardStyle}>

              <h2 style={{ marginTop: 0 }}>
                Quick Access
              </h2>

              <div style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "12px"
              }}>

                <Link
                  style={buttonStyle}
                  to="/nurse/patients"
                >
                  Assigned Patients
                </Link>

                <Link
                  style={buttonStyle}
                  to="/nurse/checkins"
                >
                  Recovery Monitoring
                </Link>

                <Link
                  style={buttonStyle}
                  to="/nurse/alerts"
                >
                  Patient Alerts
                </Link>

              </div>

            </section>

          </>

        )}

      </div>

    </DashboardLayout>

  );
}

export default NurseDashboard;
