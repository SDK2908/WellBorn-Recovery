
import React, { useEffect, useState, useCallback } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import { apiFetch } from "../../api/api";

const cardStyle = {
  background: "var(--bg-surface)",
  border: "1px solid var(--border-light)",
  borderRadius: "12px",
  padding: "24px"
};

const inputStyle = {
  width: "100%",
  padding: "10px",
  borderRadius: "8px",
  border: "1px solid var(--border-light)",
  boxSizing: "border-box"
};

const fields = [
  [
    "physicalRecovery",
    "Physical Recovery",
    ["Excellent", "Good", "Moderate", "Poor"]
  ],
  [
    "mentalWellbeing",
    "Mental Wellbeing",
    ["Stable", "Mild Anxiety", "Needs Support", "Critical"]
  ],
  [
    "woundHealing",
    "Wound Healing",
    ["Normal", "Improving", "Delayed",
      "Requires Attention", "Not Applicable"]
  ],
  [
    "breastfeedingStatus",
    "Breastfeeding Status",
    ["Successful", "Needs Guidance",
      "Not Applicable", "Experiencing Difficulty"]
  ],
  [
    "overallRecovery",
    "Overall Recovery",
    ["Excellent", "Good", "Needs Attention", "Critical"]
  ]
];

function today() {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
}

function emptyForm(motherId = "") {
  return {
    motherId,
    assessmentDate: today(),
    physicalRecovery: "",
    mentalWellbeing: "",
    woundHealing: "",
    breastfeedingStatus: "",
    overallRecovery: "",
    remarks: ""
  };
}

function Assessments() {

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const requestedMother = searchParams.get("motherId") || "";

  const [mothers, setMothers] = useState([]);
  const [assessments, setAssessments] = useState([]);

  const [form, setForm] = useState(
    () => emptyForm(requestedMother)
  );

  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(
    Boolean(requestedMother)
  );

  const [filter, setFilter] = useState(requestedMother);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = useCallback(async () => {

    setLoading(true);
    setError("");

    try {

      const [motherData, assessmentData] =
        await Promise.all([
          apiFetch("/mother/my"),
          apiFetch("/assessment/doctor")
        ]);

      setMothers(
        Array.isArray(motherData) ? motherData : []
      );

      setAssessments(
        Array.isArray(assessmentData)
          ? assessmentData
          : []
      );

    } catch (err) {

      setError(
        err.message || "Unable to load assessments."
      );

    } finally {

      setLoading(false);
    }

  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const updateField = (key, value) => {
    setForm(previous => ({
      ...previous,
      [key]: value
    }));
  };

  const startCreate = () => {

    setEditingId(null);
    setForm(emptyForm(filter));
    setFormError("");
    setSuccess("");
    setShowForm(true);
  };

  const startEdit = (assessment) => {

    const mother =
      assessment.motherReference ||
      assessment.mother;

    setEditingId(assessment.id);

    setForm({
      motherId: String(mother?.id || ""),
      assessmentDate: assessment.assessmentDate || today(),
      physicalRecovery: assessment.physicalRecovery || "",
      mentalWellbeing: assessment.mentalWellbeing || "",
      woundHealing: assessment.woundHealing || "",
      breastfeedingStatus: assessment.breastfeedingStatus || "",
      overallRecovery: assessment.overallRecovery || "",
      remarks: assessment.remarks || ""
    });

    setFormError("");
    setSuccess("");
    setShowForm(true);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (event) => {

    event.preventDefault();

    if (saving) return;

    setFormError("");
    setSuccess("");

    const assignedMother = mothers.some(
      mother => String(mother.id) === form.motherId
    );

    if (!assignedMother) {
      setFormError("Select an assigned patient.");
      return;
    }

    if (
      !form.assessmentDate ||
      form.assessmentDate > today()
    ) {
      setFormError("Enter a valid assessment date.");
      return;
    }

    if (fields.some(([key]) => !form[key]?.trim())) {
      setFormError("Complete all assessment fields.");
      return;
    }

    if (form.remarks.length > 255) {
      setFormError("Remarks cannot exceed 255 characters.");
      return;
    }

    const { motherId, ...payload } = form;

    setSaving(true);

    try {

      const endpoint = editingId
        ? `/assessment/${editingId}`
        : `/assessment/${motherId}`;

      await apiFetch(endpoint, {
        method: editingId ? "PUT" : "POST",
        body: JSON.stringify(payload)
      });

      setSuccess(
        editingId
          ? "Assessment updated successfully."
          : "Assessment created successfully."
      );

      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm());

      await loadData();

    } catch (err) {

      setFormError(
        err.message || "Unable to save assessment."
      );

    } finally {

      setSaving(false);
    }
  };

  const visibleAssessments = assessments
    .filter(assessment => {

      const mother =
        assessment.motherReference ||
        assessment.mother;

      return !filter ||
        String(mother?.id) === filter;
    })
    .sort((a, b) =>
      String(b.assessmentDate || "")
        .localeCompare(String(a.assessmentDate || "")) ||
      Number(b.id) - Number(a.id)
    );

  return (
    <DashboardLayout>

      <div style={{
        display: "flex",
        flexDirection: "column",
        gap: "24px"
      }}>

        <header style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px"
        }}>

          <div>
            <h1>Recovery Assessments</h1>

            <p style={{ color: "var(--text-secondary)" }}>
              Record and review clinical assessments
              for your assigned patients.
            </p>
          </div>

          <button
            onClick={startCreate}
            disabled={loading || saving || !!error}
          >
            + New Assessment
          </button>

        </header>

        {success && (
          <p role="status" style={{ color: "#15803d" }}>
            {success}
          </p>
        )}

        {error && (
          <div role="alert" style={cardStyle}>
            <p style={{ color: "#b91c1c" }}>{error}</p>
            <button onClick={loadData}>Try Again</button>
          </div>
        )}

        {showForm && !loading && !error && (

          <form
            onSubmit={handleSubmit}
            style={cardStyle}
          >

            <h2 style={{ marginTop: 0 }}>
              {editingId
                ? "Edit Assessment"
                : "Create Recovery Assessment"}
            </h2>

            {editingId && (
              <p>
                Updating this assessment replaces its
                existing values. Revision history is
                not yet available.
              </p>
            )}

            <fieldset
              disabled={saving}
              style={{
                border: 0,
                padding: 0,
                margin: 0,
                minWidth: 0
              }}
            >

              <div style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "20px"
              }}>

                <label>
                  Select Patient

                  <select
                    required
                    disabled={editingId !== null}
                    value={form.motherId}
                    onChange={e =>
                      updateField("motherId", e.target.value)
                    }
                    style={inputStyle}
                  >

                    <option value="">Choose a patient</option>

                    {mothers.map(mother => (
                      <option
                        key={mother.id}
                        value={String(mother.id)}
                      >
                        {mother.fullName}
                      </option>
                    ))}

                  </select>
                </label>

                <label>
                  Assessment Date

                  <input
                    required
                    type="date"
                    max={today()}
                    value={form.assessmentDate}
                    onChange={e =>
                      updateField(
                        "assessmentDate",
                        e.target.value
                      )
                    }
                    style={inputStyle}
                  />
                </label>

                {fields.map(([key, label, options]) => {

                  const choices =
                    form[key] && !options.includes(form[key])
                      ? [...options, form[key]]
                      : options;

                  return (
                    <label key={key}>

                      {label}

                      <select
                        required
                        value={form[key]}
                        onChange={e =>
                          updateField(key, e.target.value)
                        }
                        style={inputStyle}
                      >

                        <option value="">
                          Select status
                        </option>

                        {choices.map(option => (
                          <option
                            key={option}
                            value={option}
                          >
                            {option}
                          </option>
                        ))}

                      </select>

                    </label>
                  );
                })}

              </div>

              <label style={{
                display: "block",
                marginTop: "20px"
              }}>

                Clinical Remarks

                <textarea
                  rows={4}
                  maxLength={255}
                  value={form.remarks}
                  onChange={e =>
                    updateField("remarks", e.target.value)
                  }
                  placeholder="Enter clinical observations..."
                  style={inputStyle}
                />

              </label>

              <small>
                {form.remarks.length}/255 characters
              </small>

              {formError && (
                <p role="alert" style={{ color: "#b91c1c" }}>
                  {formError}
                </p>
              )}

              <div style={{
                display: "flex",
                gap: "12px",
                marginTop: "20px"
              }}>

                <button type="submit">
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Assessment"
                      : "Save Assessment"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                    setFormError("");
                  }}
                >
                  Cancel
                </button>

              </div>

            </fieldset>

          </form>
        )}

        <section style={cardStyle}>

          <h2 style={{ marginTop: 0 }}>
            Assessment History
          </h2>

          <label>
            Filter by Patient

            <select
              value={filter}
              onChange={e => setFilter(e.target.value)}
              style={{
                ...inputStyle,
                maxWidth: "320px",
                display: "block",
                margin: "8px 0 20px"
              }}
            >

              <option value="">All assigned patients</option>

              {mothers.map(mother => (
                <option
                  key={mother.id}
                  value={String(mother.id)}
                >
                  {mother.fullName}
                </option>
              ))}

            </select>
          </label>

          {loading ? (

            <p role="status">Loading assessments...</p>

          ) : error ? (

            <p>Assessment history is unavailable.</p>

          ) : visibleAssessments.length === 0 ? (

            <p>No assessments found.</p>

          ) : (

            <div style={{ overflowX: "auto" }}>

              <table style={{ width: "100%" }}>

                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Date</th>
                    <th>Physical Recovery</th>
                    <th>Mental Wellbeing</th>
                    <th>Overall Recovery</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>

                  {visibleAssessments.map(assessment => {

                    const mother =
                      assessment.motherReference ||
                      assessment.mother;

                    return (

                      <tr key={assessment.id}>

                        <td>
                          {mother?.fullName || "Unavailable"}
                        </td>

                        <td>{assessment.assessmentDate}</td>
                        <td>{assessment.physicalRecovery}</td>
                        <td>{assessment.mentalWellbeing}</td>
                        <td>{assessment.overallRecovery}</td>

                        <td>

                          <div style={{
                            display: "flex",
                            gap: "8px",
                            flexWrap: "wrap"
                          }}>

                            <button
                              disabled={!mother?.id || saving}
                              onClick={() =>
                                startEdit(assessment)
                              }
                            >
                              Edit
                            </button>

                            <button
                              disabled={!mother?.id || saving}
                              onClick={() =>
                                navigate(
                                  `/doctor/mothers/${mother.id}`
                                )
                              }
                            >
                              View Patient
                            </button>

                          </div>

                        </td>

                      </tr>
                    );
                  })}

                </tbody>

              </table>

            </div>
          )}

        </section>

      </div>

    </DashboardLayout>
  );
}

export default Assessments;
