
import React, {
  useState,
  useEffect,
  useCallback
} from "react";

import { Link } from "react-router-dom";

import DashboardLayout from "../../layouts/DashboardLayout";
import InfoCard from "../../components/InfoCard";
import AlertDashboardMetrics from "../../components/AlertDashboardMetrics";

import AppointmentTable, {
  getAppointmentDate,
  isUpcomingAppointment
} from "../../components/AppointmentTable";

import { apiFetch } from "../../api/api";

const cardStyle = {
  background: "var(--bg-surface)",
  border: "1px solid var(--border-light)",
  borderRadius: "12px",
  padding: "24px"
};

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

function getRecoveryStatus(checkIn) {

  if (!checkIn) {
    return {
      label: "No Check-Ins",
      urgent: false,
      wellbeing: false
    };
  }

  const urgent =
    checkIn.painLevel >= 8 ||
    checkIn.temperature >= 100.4 ||
    String(checkIn.bleeding || "")
      .trim()
      .toLowerCase() === "heavy";

  const wellbeing =
    (
      checkIn.sleepHours != null &&
      checkIn.sleepHours <= 3
    ) ||
    String(checkIn.mood || "")
      .trim()
      .toLowerCase() === "very low";

  return {
    label: urgent
      ? "Urgent Attention"
      : wellbeing
      ? "Needs Attention"
      : "No Flags Detected",
    urgent,
    wellbeing
  };
}

function MotherDashboard() {

  const [mother, setMother] = useState(null);

  const [latestCheckIn, setLatestCheckIn] =
    useState(null);

  const [appointments, setAppointments] =
    useState([]);

  const [carePlans, setCarePlans] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const loadDashboardData = useCallback(async () => {

    setLoading(true);
    setError("");

    try {

      const [
        motherData,
        checkInData,
        appointmentData,
        carePlanData
      ] = await Promise.all([
        apiFetch("/mother/me"),
        apiFetch("/checkin/my/latest"),
        apiFetch("/appointment/my"),
        apiFetch("/careplan/my")
      ]);

      setMother(motherData || null);

      setLatestCheckIn(
        checkInData &&
        typeof checkInData === "object" &&
        checkInData.id != null
          ? checkInData
          : null
      );

      setAppointments(
        Array.isArray(appointmentData)
          ? appointmentData
          : []
      );

      setCarePlans(
        Array.isArray(carePlanData)
          ? carePlanData
          : []
      );

    } catch (err) {

      setMother(null);
      setLatestCheckIn(null);
      setAppointments([]);
      setCarePlans([]);

      setError(
        err.message ||
        "Unable to load your dashboard."
      );

    } finally {

      setLoading(false);

    }

  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const recovery =
    getRecoveryStatus(latestCheckIn);

  const upcomingAppointments = appointments

    .filter(isUpcomingAppointment)

    .sort(
      (a, b) =>
        getAppointmentDate(a) -
        getAppointmentDate(b)
    );

  const activeCarePlans = carePlans.filter(
    plan =>
      String(plan.status || "")
        .trim()
        .toLowerCase() === "active"
  );

  const unavailable =
    loading || Boolean(error);

  const healthMetrics = [

    {
      title: "Pain Level",
      value:
        latestCheckIn?.painLevel != null
          ? `${latestCheckIn.painLevel}/10`
          : "—"
    },

    {
      title: "Sleep Duration",
      value:
        latestCheckIn?.sleepHours != null
          ? `${latestCheckIn.sleepHours} hrs`
          : "—"
    },

    {
      title: "Temperature",
      value:
        latestCheckIn?.temperature != null
          ? `${latestCheckIn.temperature}°F`
          : "—"
    },

    {
      title: "Mood",
      value: latestCheckIn?.mood || "—"
    },

    {
      title: "Bleeding",
      value: latestCheckIn?.bleeding || "—"
    }

  ];

  return (

    <DashboardLayout>

      <div style={{
        display: "flex",
        flexDirection: "column",
        gap: "28px"
      }}>

        {/* Welcome Header */}

        <header style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "16px"
        }}>

          <div>

            <h1 style={{
              margin: "0 0 8px 0",
              color: "var(--text-primary)",
              fontSize: "26px"
            }}>
              Welcome, {mother?.fullName || "Mother"}
            </h1>

            <p style={{
              margin: 0,
              color: "var(--text-secondary)"
            }}>
              Track your postpartum recovery,
              appointments, recovery alerts and
              personalized care plans.
            </p>

          </div>

          <button
            style={buttonStyle}
            onClick={loadDashboardData}
            disabled={loading}
          >
            {loading
              ? "Loading..."
              : "Refresh Dashboard"}
          </button>

        </header>

        {/* Loading State */}

        {loading && (

          <p role="status">
            Loading your recovery dashboard...
          </p>

        )}

        {/* Error State */}

        {error && (

          <div
            role="alert"
            style={{
              background: "#fee2e2",
              color: "#991b1b",
              padding: "16px",
              borderRadius: "10px"
            }}
          >

            <p>{error}</p>

            <button
              style={buttonStyle}
              onClick={loadDashboardData}
            >
              Try Again
            </button>

          </div>

        )}

        {/* Urgent Safety Alert */}

        {!unavailable && recovery.urgent && (

          <div
            role="alert"
            style={{
              background: "#fee2e2",
              border: "1px solid #fca5a5",
              color: "#991b1b",
              borderRadius: "12px",
              padding: "20px"
            }}
          >

            <h3 style={{ marginTop: 0 }}>
              Urgent Medical Attention
            </h3>

            <p>
              Your latest recorded check-in contains
              potentially concerning symptoms.
            </p>

            <p>
              If you are currently experiencing
              severe pain, heavy bleeding or fever,
              seek immediate medical attention.
            </p>

            <strong>
              Do not wait for a response through WellBorn.
            </strong>

          </div>

        )}

        {/* Emotional Wellbeing Alert */}

        {!unavailable && recovery.wellbeing && (

          <div
            role="alert"
            style={{
              background: "#fff7ed",
              border: "1px solid #fdba74",
              color: "#9a3412",
              borderRadius: "12px",
              padding: "20px"
            }}
          >

            <h3 style={{ marginTop: 0 }}>
              Emotional Wellbeing and Rest
            </h3>

            <p>
              Your latest check-in indicates very
              low mood or limited sleep. Please
              contact your healthcare provider
              for support.
            </p>

            <p>
              If you have thoughts of harming yourself
              or your baby, seek emergency help
              immediately.
            </p>

          </div>

        )}

        {/* Overview Cards */}

        <div style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(min(100%, 220px), 1fr))",
          gap: "20px",
          alignItems: "start"
        }}>

          <InfoCard
            title="Latest Check-In Status"
            value={
              unavailable
                ? "—"
                : recovery.label
            }
          />

          <InfoCard
            title="Upcoming Appointments"
            value={
              unavailable
                ? "—"
                : upcomingAppointments.length
            }
          />

          <InfoCard
            title="Active Care Plans"
            value={
              unavailable
                ? "—"
                : activeCarePlans.length
            }
          />

        </div>

        {/* Safety Disclaimer */}

        <p style={{
          color: "var(--text-secondary)",
          fontSize: "13px",
          margin: 0
        }}>
          Check-in status reflects only recorded
          symptoms and basic prototype screening rules.
          It is not a medical diagnosis or confirmation
          of healthy recovery. WellBorn is not an
          emergency monitoring service.
        </p>

        {/* Phase 7 Alert Metrics */}

        <AlertDashboardMetrics role="MOTHER" />

        {/* Latest Health Metrics */}

        <section style={cardStyle}>

          <h2 style={{ marginTop: 0 }}>
            Latest Health Check-In
          </h2>

          {loading ? (

            <p>
              Loading health information...
            </p>

          ) : error ? (

            <p>
              Health information is unavailable.
            </p>

          ) : !latestCheckIn ? (

            <div>

              <p>
                You haven't submitted a recovery
                check-in yet.
              </p>

              <p style={{
                color: "var(--text-secondary)"
              }}>
                Begin tracking your symptoms and
                emotional wellbeing by submitting
                your first check-in.
              </p>

            </div>

          ) : (

            <>

              <p style={{
                color: "var(--text-secondary)"
              }}>
                Recorded on: {latestCheckIn.checkInDate}
              </p>

              <div style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(min(100%, 160px), 1fr))",
                gap: "16px",
                alignItems: "start"
              }}>

                {healthMetrics.map(metric => (

                  <InfoCard
                    key={metric.title}
                    title={metric.title}
                    value={metric.value}
                  />

                ))}

              </div>

              {latestCheckIn.notes && (

                <div style={{ marginTop: "20px" }}>

                  <strong>
                    Recorded Notes
                  </strong>

                  <p style={{
                    overflowWrap: "anywhere",
                    whiteSpace: "pre-wrap"
                  }}>
                    {latestCheckIn.notes}
                  </p>

                </div>

              )}

            </>

          )}

          <Link
            to="/mother/checkins"
            style={{
              ...buttonStyle,
              marginTop: "20px"
            }}
          >
            Daily Check-Ins
          </Link>

        </section>

        {/* Recovery Summary */}

        {!unavailable && mother && (

          <section style={cardStyle}>

            <h2 style={{ marginTop: 0 }}>
              Recovery Summary
            </h2>

            <div style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(min(100%, 180px), 1fr))",
              gap: "20px"
            }}>

              <div>

                <p style={{
                  color: "var(--text-secondary)"
                }}>
                  Delivery Type
                </p>

                <strong>
                  {mother.deliveryType || "Not recorded"}
                </strong>

              </div>

              <div>

                <p style={{
                  color: "var(--text-secondary)"
                }}>
                  Delivery Date
                </p>

                <strong>
                  {mother.deliveryDate || "Not recorded"}
                </strong>

              </div>

              <div>

                <p style={{
                  color: "var(--text-secondary)"
                }}>
                  Recorded Recovery Status
                </p>

                <strong>
                  {mother.recoveryStatus || "Not recorded"}
                </strong>

              </div>

            </div>

          </section>

        )}

        {/* Upcoming Appointments */}

        <section style={cardStyle}>

          <h2 style={{ marginTop: 0 }}>
            Upcoming Appointments
          </h2>

          {loading ? (

            <p>
              Loading appointments...
            </p>

          ) : error ? (

            <p>
              Appointments are currently unavailable.
            </p>

          ) : upcomingAppointments.length === 0 ? (

            <p style={{
              color: "var(--text-secondary)"
            }}>
              You have no upcoming appointments.
            </p>

          ) : (

            <div style={{
              overflowX: "auto"
            }}>

              <AppointmentTable
                appointments={upcomingAppointments}
              />

            </div>

          )}

          <Link
            to="/mother/appointments"
            style={{
              ...buttonStyle,
              marginTop: "20px"
            }}
          >
            View All Appointments
          </Link>

        </section>

        {/* Recovery Support */}

        <section style={cardStyle}>

          <h2 style={{ marginTop: 0 }}>
            Your Recovery Journey
          </h2>

          <p>
            Continue recording your daily check-ins,
            following your prescribed care plans and
            attending scheduled medical appointments.
          </p>

          <p style={{
            color: "var(--text-secondary)"
          }}>
            Contact your healthcare provider whenever
            you have concerns about your recovery.
          </p>

          <div style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "12px",
            marginTop: "20px"
          }}>

            <Link
              to="/mother/careplans"
              style={buttonStyle}
            >
              My Care Plans
            </Link>

            <Link
              to="/mother/medications"
              style={buttonStyle}
            >
              My Medications
            </Link>

            <Link
              to="/mother/health"
              style={buttonStyle}
            >
              Health Education
            </Link>

            <Link
              to="/mother/family"
              style={buttonStyle}
            >
              Family & Consent
            </Link>

          </div>

        </section>

      </div>

    </DashboardLayout>

  );
}

export default MotherDashboard;
