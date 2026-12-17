
import React, {
  useEffect,
  useState,
  useCallback
} from "react";

import { useNavigate, useParams } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import { apiFetch } from "../../api/api";

const cardStyle = {
  background: "var(--bg-surface)",
  border: "1px solid var(--border-light)",
  borderRadius: "12px",
  padding: "24px"
};

const sectionDefinitions = [
  {
    key: "checkIns",
    title: "Recovery Check-Ins",
    endpoint: id => `/checkin/mother/${id}`,
    dateField: "checkInDate",
    columns: [
      ["Date", "checkInDate"],
      ["Pain (0–10)", "painLevel"],
      ["Bleeding", "bleeding"],
      ["Sleep (hours)", "sleepHours"],
      ["Mood", "mood"],
      ["Temperature (°F)", "temperature"],
      ["Notes", "notes"]
    ]
  },
  {
    key: "assessments",
    title: "Clinical Assessments",
    endpoint: id => `/assessment/mother/${id}`,
    dateField: "assessmentDate",
    columns: [
      ["Date", "assessmentDate"],
      ["Physical Recovery", "physicalRecovery"],
      ["Mental Wellbeing", "mentalWellbeing"],
      ["Wound Healing", "woundHealing"],
      ["Breastfeeding", "breastfeedingStatus"],
      ["Overall Recovery", "overallRecovery"],
      ["Remarks", "remarks"]
    ]
  },

{
    key: "carePlans",
    title: "Care Plans",
    endpoint: id => `/careplan/mother/${id}`,
    dateField: "nextFollowUpDate",
    columns: [
        ["Plan Title", "planTitle"],
        ["Exercise Plan", "exercisePlan"],
        ["Nutrition Plan", "nutritionPlan"],
        ["Medication Guidance", "medicationPlan"],
        ["Lifestyle Recommendations", "lifestyleRecommendations"],
        ["Next Follow-Up", "nextFollowUpDate"],
        ["Status", "status"]
    ]
},

  {
    key: "medications",
    title: "Medications",
    endpoint: id => `/medication/mother/${id}`,
    dateField: "startDate",
    columns: [
      ["Medication", "medicationName"],
      ["Dosage", "dosage"],
      ["Frequency", "frequency"],
      ["Start Date", "startDate"],
      ["End Date", "endDate"],
      ["Instructions", "instructions"],
      ["Status", "status"]
    ]
  },
  {
    key: "appointments",
    title: "Appointments",
    endpoint: id => `/appointment/mother/${id}`,
    dateField: "appointmentDate",
    columns: [
      ["Date", "appointmentDate"],
      ["Time", "appointmentTime"],
      ["Type", "appointmentType"],
      ["Status", "status"]
    ]
  }
];

function sortRecords(records, dateField) {

  return [...records].sort((a, b) =>

    String(b[dateField] || "")
      .localeCompare(String(a[dateField] || "")) ||

    Number(b.id || 0) - Number(a.id || 0)
  );
}

function displayValue(value) {

  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return "—";
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  if (typeof value === "object") {
    return "—";
  }

  return String(value);
}

function getRecordValue(record, key) {

  if (key === "medicationName") {
    return record.medicationName ??
      record.name;
  }

  if (key === "title") {
    return record.title ??
      record.planTitle ??
      record.carePlanTitle;
  }

  if (key === "description") {
    return record.description ??
      record.planDescription ??
      record.instructions;
  }

  return record[key];
}

function RecordTable({ records, columns }) {

  if (!records.length) {
    return <p>No records available.</p>;
  }

  return (

    <div style={{ overflowX: "auto" }}>

      <table style={{ width: "100%" }}>

        <thead>
          <tr>
            {columns.map(([label, key]) => (
              <th key={key}>{label}</th>
            ))}
          </tr>
        </thead>

        <tbody>

          {records.map((record, index) => (

            <tr key={record.id ?? index}>

              {columns.map(([label, key]) => (

                <td
                  key={key}
                  style={{
                    whiteSpace: "pre-wrap",
                    overflowWrap: "anywhere",
                    minWidth: "90px"
                  }}
                >
                  {displayValue(
                    getRecordValue(record, key)
                  )}
                </td>

              ))}

            </tr>

          ))}

        </tbody>

      </table>

    </div>
  );
}

function MotherDetails() {

  const { id } = useParams();
  const navigate = useNavigate();

  const role =
    localStorage.getItem("role") || "";

  const isDoctor = role === "DOCTOR";
  const isClinic = role === "CLINIC";

  const [mother, setMother] = useState(null);
  const [sections, setSections] = useState({});
  const [activeTab, setActiveTab] = useState("checkIns");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => {
    setRefreshKey(previous => previous + 1);
  }, []);

  useEffect(() => {

    let cancelled = false;

    const loadData = async () => {

      setLoading(true);
      setError("");
      setMother(null);
      setSections({});

      try {

        if (!isDoctor && !isClinic) {
          throw new Error("Access denied.");
        }

        if (!/^\d+$/.test(id || "")) {
          throw new Error("Invalid patient identifier.");
        }

        const motherData = await apiFetch(
          `/mother/${id}`
        );

        if (cancelled) return;

        if (
          !motherData ||
          String(motherData.id) !== String(id)
        ) {
          throw new Error("Patient record unavailable.");
        }

        setMother(motherData);

        if (isDoctor) {

          const results = await Promise.allSettled(

            sectionDefinitions.map(section =>
              apiFetch(section.endpoint(id))
            )

          );

          if (cancelled) return;

          const nextSections = {};

          sectionDefinitions.forEach((section, index) => {

            const result = results[index];

            if (
              result.status === "fulfilled" &&
              Array.isArray(result.value)
            ) {

              nextSections[section.key] = {
                records: sortRecords(
                  result.value,
                  section.dateField
                ),
                error: ""
              };

            } else {

              nextSections[section.key] = {
                records: [],
                error:
                  result.reason?.message ||
                  "Unable to load this section."
              };
            }
          });

          setSections(nextSections);
        }

      } catch (err) {

        if (!cancelled) {
          setError(
            err.message || "Unable to load patient."
          );
        }

      } finally {

        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      cancelled = true;
    };

  }, [id, isDoctor, isClinic, refreshKey]);

  const goBack = () => {

    navigate(
      isClinic
        ? "/clinic/mothers"
        : "/doctor/mothers"
    );
  };

  if (loading) {

    return (
      <DashboardLayout>
        <p role="status">Loading patient records...</p>
      </DashboardLayout>
    );
  }

  if (error || !mother) {

    return (
      <DashboardLayout>

        <div style={cardStyle}>

          <h2>Patient Record Unavailable</h2>

          <p role="alert" style={{ color: "#b91c1c" }}>
            {error || "Patient not found."}
          </p>

          <div style={{
            display: "flex",
            gap: "12px"
          }}>

            <button onClick={goBack}>
              Back to Patients
            </button>

            <button onClick={refresh}>
              Try Again
            </button>

          </div>

        </div>

      </DashboardLayout>
    );
  }

  const latestCheckIn =
    sections.checkIns?.records?.[0];

  const latestAssessment =
    sections.assessments?.records?.[0];

  const selectedSection =
    sectionDefinitions.find(
      section => section.key === activeTab
    );

  const selectedData = sections[activeTab];

  return (

    <DashboardLayout>

      <div style={{
        display: "flex",
        flexDirection: "column",
        gap: "24px"
      }}>

        <header>

          <button onClick={goBack}>
            ← Back to Patients
          </button>

          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
            marginTop: "16px"
          }}>

            <div>

              <h1>{mother.fullName}</h1>

              <p style={{
                color: "var(--text-secondary)"
              }}>
                Patient ID: #{mother.id}
              </p>

            </div>

            <button onClick={refresh}>
              Refresh Records
            </button>

          </div>

        </header>

        <section style={cardStyle}>

          <h2 style={{ marginTop: 0 }}>
            Patient Information
          </h2>

          <div style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "20px"
          }}>

            {[
              ["Full Name", mother.fullName],
              ["Age", mother.age],
              ["Phone Number", mother.phoneNumber],
              ["Email", mother.email],
              ["Address", mother.address],
              ["Delivery Date", mother.deliveryDate],
              ["Delivery Type", mother.deliveryType],
              ["Recorded Recovery Status", mother.recoveryStatus]
            ].map(([label, value]) => (

              <div key={label}>

                <small style={{
                  color: "var(--text-secondary)"
                }}>
                  {label}
                </small>

                <p style={{
                  fontWeight: "600",
                  overflowWrap: "anywhere"
                }}>
                  {displayValue(value)}
                </p>

              </div>

            ))}

          </div>

        </section>

        {isClinic && (

          <section style={cardStyle}>

            <h3>Administrative Patient Profile</h3>

            <p>
              Detailed clinical records are restricted
              to authorized healthcare providers.
            </p>

          </section>

        )}

        {isDoctor && (

          <>

            <div style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "12px"
            }}>

              <button
                onClick={() =>
                  navigate(
                    `/doctor/assessments?motherId=${mother.id}`
                  )
                }
              >
                + New Assessment
              </button>


<button
    onClick={() =>
        navigate(
            `/doctor/careplans?motherId=${mother.id}`
        )
    }
>
    Manage Care Plans
</button>



<button
    onClick={() =>
        navigate(
            `/doctor/appointments?motherId=${mother.id}`
        )
    }
>
    Manage Appointments
</button>


            </div>

            <div style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(260px, 1fr))",
              gap: "20px",
              alignItems: "start"
            }}>

              <section style={cardStyle}>

                <h3 style={{ marginTop: 0 }}>
                  Latest Check-In
                </h3>

                {sections.checkIns?.error ? (

                  <p role="alert">
                    Check-in data unavailable.
                  </p>

                ) : latestCheckIn ? (

                  <>

                    <p>
                      Recorded: {latestCheckIn.checkInDate}
                    </p>

                    <p>
                      Pain: {displayValue(latestCheckIn.painLevel)}/10
                    </p>

                    <p>
                      Mood: {displayValue(latestCheckIn.mood)}
                    </p>

                    <p>
                      Bleeding: {displayValue(latestCheckIn.bleeding)}
                    </p>

                    <p>
                      Temperature: {
                        displayValue(latestCheckIn.temperature)
                      } °F
                    </p>

                    <p>
                      Sleep: {
                        displayValue(latestCheckIn.sleepHours)
                      } hours
                    </p>

                  </>

                ) : (

                  <p>No check-ins recorded.</p>

                )}

              </section>

              <section style={cardStyle}>

                <h3 style={{ marginTop: 0 }}>
                  Latest Clinical Assessment
                </h3>

                {sections.assessments?.error ? (

                  <p role="alert">
                    Assessment data unavailable.
                  </p>

                ) : latestAssessment ? (

                  <>

                    <p>
                      Recorded: {
                        latestAssessment.assessmentDate
                      }
                    </p>

                    <p>
                      Overall Recovery: {
                        displayValue(
                          latestAssessment.overallRecovery
                        )
                      }
                    </p>

                    <p>
                      Physical Recovery: {
                        displayValue(
                          latestAssessment.physicalRecovery
                        )
                      }
                    </p>

                    <p>
                      Mental Wellbeing: {
                        displayValue(
                          latestAssessment.mentalWellbeing
                        )
                      }
                    </p>

                  </>

                ) : (

                  <p>No assessments recorded.</p>

                )}

              </section>

            </div>

            <section style={cardStyle}>

              <h2 style={{ marginTop: 0 }}>
                Patient Records
              </h2>

              <div style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "10px",
                marginBottom: "24px"
              }}>

                {sectionDefinitions.map(section => (

                  <button
                    key={section.key}
                    aria-pressed={activeTab === section.key}
                    onClick={() =>
                      setActiveTab(section.key)
                    }
                    style={{
                      padding: "10px 16px",
                      borderRadius: "8px",
                      border: "1px solid var(--border-light)",
                      background:
                        activeTab === section.key
                          ? "var(--primary-blue)"
                          : "var(--bg-main)",
                      color:
                        activeTab === section.key
                          ? "white"
                          : "var(--text-primary)",
                      cursor: "pointer"
                    }}
                  >

                    {section.title}

                    {" ("}

                    {sections[section.key]?.error
                      ? "—"
                      : sections[section.key]?.records?.length || 0}

                    {")"}

                  </button>

                ))}

              </div>

              <h3>{selectedSection?.title}</h3>

              {selectedData?.error ? (

                <div role="alert">

                  <p style={{ color: "#b91c1c" }}>
                    {selectedData.error}
                  </p>

                  <button onClick={refresh}>
                    Retry Loading Records
                  </button>

                </div>

              ) : (

                <RecordTable
                  records={selectedData?.records || []}
                  columns={selectedSection?.columns || []}
                />

              )}

            </section>

            <p style={{
              fontSize: "13px",
              color: "var(--text-secondary)"
            }}>
              These records reflect previously documented
              observations and assessments. They do not
              constitute real-time patient monitoring.
            </p>

          </>

        )}

      </div>

    </DashboardLayout>
  );
}

export default MotherDetails;
