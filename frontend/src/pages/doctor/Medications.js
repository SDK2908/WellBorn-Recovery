
import React, { useState, useEffect } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import InfoCard from "../../components/InfoCard";
import { apiFetch } from "../../api/api";

const initialForm = {
  motherId: "",
  medicationName: "",
  dosage: "",
  frequency: "",
  startDate: "",
  endDate: "",
  instructions: ""
};

const cardStyle = {
  background: "var(--bg-surface)",
  border: "1px solid var(--border-light)",
  borderRadius: "12px",
  padding: "24px"
};

const inputStyle = {
  display: "block",
  width: "100%",
  padding: "10px",
  marginTop: "6px",
  border: "1px solid var(--border-light)",
  borderRadius: "8px",
  boxSizing: "border-box"
};

const buttonStyle = {
  background: "var(--primary-blue)",
  color: "white",
  padding: "10px 18px",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer"
};

const overlayStyle = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,0.45)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "20px",
  zIndex: 1000
};

function Medications() {
  const [medications, setMedications] = useState([]);
  const [mothers, setMothers] = useState([]);
  const [filter, setFilter] = useState("");
  const [form, setForm] = useState(initialForm);
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState(null);
  const [logs, setLogs] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [motherData, medicationData] = await Promise.all([
        apiFetch("/mother/my"),
        apiFetch("/medication/doctor")
      ]);

      setMothers(motherData || []);
      setMedications(medicationData || []);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const openForm = () => {
    setForm({
      ...initialForm,
      motherId: filter
    });

    setFormError("");
    setSuccess("");
    setShowForm(true);
  };

  const prescribeMedication = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");

    try {
      await apiFetch("/medication", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          motherId: Number(form.motherId),
          endDate: form.endDate || null
        })
      });

      setShowForm(false);
      setForm(initialForm);
      setSuccess("Medication prescribed successfully.");

      await loadData();

    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const viewHistory = async (medication) => {
    setSelected(medication);
    setLogs([]);
    setHistoryError("");
    setHistoryLoading(true);

    try {
      const data = await apiFetch(
        `/medication/${medication.id}/logs`
      );

      setLogs(data || []);

    } catch (err) {
      setHistoryError(err.message);
    } finally {
      setHistoryLoading(false);
    }
  };

  const discontinueMedication = async (medication) => {
    const confirmed = window.confirm(
      `Discontinue ${medication.medicationName} for ` +
      `${medication.motherName}? Existing dose history ` +
      `will be retained.`
    );

    if (!confirmed) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await apiFetch(
        `/medication/${medication.id}/discontinue`,
        { method: "PATCH" }
      );

      setSuccess("Prescription discontinued.");
      await loadData();

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const filtered = medications.filter(
    (medication) =>
      !filter || String(medication.motherId) === filter
  );

  const activeCount = filtered.filter(
    (item) => item.status === "ACTIVE"
  ).length;

  const discontinuedCount = filtered.filter(
    (item) => item.status === "DISCONTINUED"
  ).length;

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
            <h1>Medication Management</h1>

            <p style={{ color: "var(--text-secondary)" }}>
              Manage prescriptions and review patient dose records.
            </p>
          </div>

          <button
            style={buttonStyle}
            onClick={openForm}
            disabled={loading || saving || mothers.length === 0}
          >
            + Prescribe Medication
          </button>
        </div>

        {error && (
          <div role="alert" style={{ color: "#b91c1c" }}>
            <p>{error}</p>
            <button onClick={loadData}>Refresh</button>
          </div>
        )}

        {success && (
          <p role="status" style={{ color: "#15803d" }}>
            {success}
          </p>
        )}

        {!loading && !error && mothers.length === 0 && (
          <p>No assigned patients are available.</p>
        )}

        <div style={cardStyle}>
          <label>
            Filter by Patient
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              style={inputStyle}
            >
              <option value="">All Assigned Patients</option>

              {mothers.map((mother) => (
                <option key={mother.id} value={mother.id}>
                  {mother.fullName}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "20px",
          alignItems: "start"
        }}>
          <InfoCard
            title="Total Prescriptions"
            value={loading || error ? "—" : filtered.length}
          />

          <InfoCard
            title="Active Prescriptions"
            value={loading || error ? "—" : activeCount}
          />

          <InfoCard
            title="Discontinued"
            value={loading || error ? "—" : discontinuedCount}
          />
        </div>

        <section style={cardStyle}>
          <h2>Patient Prescriptions</h2>

          {loading ? (
            <p>Loading prescriptions...</p>
          ) : error ? (
            <p>Refresh to retrieve prescription records.</p>
          ) : filtered.length === 0 ? (
            <p>No prescriptions found.</p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%" }}>
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Medication</th>
                    <th>Dosage</th>
                    <th>Frequency</th>
                    <th>Status</th>
                    <th>Recorded Adherence</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filtered.map((medication) => (
                    <tr key={medication.id}>
                      <td>{medication.motherName}</td>
                      <td>{medication.medicationName}</td>
                      <td>{medication.dosage}</td>
                      <td>{medication.frequency}</td>
                      <td>{medication.status}</td>

                      <td>
                        {medication.adherencePercentage == null
                          ? "N/A"
                          : `${medication.adherencePercentage}%`}
                      </td>

                      <td>
                        <div style={{
                          display: "flex",
                          gap: "8px",
                          flexWrap: "wrap"
                        }}>
                          <button
                            onClick={() => viewHistory(medication)}
                          >
                            View History
                          </button>

                          {["ACTIVE", "SCHEDULED"].includes(
                            medication.status
                          ) && (
                            <button
                              disabled={saving}
                              onClick={() =>
                                discontinueMedication(medication)
                              }
                              style={{
                                color: "#b91c1c",
                                cursor: "pointer"
                              }}
                            >
                              Discontinue
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <small style={{ color: "var(--text-secondary)" }}>
            Adherence is based on patient-reported records.
            Unrecorded doses are excluded.
          </small>
        </section>

        {showForm && (
          <div style={overlayStyle}>
            <form
              onSubmit={prescribeMedication}
              role="dialog"
              aria-modal="true"
              aria-labelledby="prescription-title"
              style={{
                ...cardStyle,
                width: "100%",
                maxWidth: "600px",
                maxHeight: "85vh",
                overflowY: "auto",
                display: "flex",
                flexDirection: "column",
                gap: "16px"
              }}
            >
              <h2 id="prescription-title">
                New Medication Prescription
              </h2>

              {formError && (
                <p role="alert" style={{ color: "#b91c1c" }}>
                  {formError}
                </p>
              )}

              <label>
                Patient
                <select
                  name="motherId"
                  value={form.motherId}
                  onChange={handleChange}
                  required
                  disabled={saving}
                  style={inputStyle}
                >
                  <option value="">Select Patient</option>

                  {mothers.map((mother) => (
                    <option key={mother.id} value={mother.id}>
                      {mother.fullName}
                    </option>
                  ))}
                </select>
              </label>

              {[
                ["medicationName", "Medication Name"],
                ["dosage", "Prescribed Dosage"],
                ["frequency", "Prescribed Frequency"]
              ].map(([name, label]) => (
                <label key={name}>
                  {label}
                  <input
                    name={name}
                    value={form[name]}
                    onChange={handleChange}
                    maxLength={255}
                    required
                    disabled={saving}
                    style={inputStyle}
                  />
                </label>
              ))}

              <label>
                Start Date
                <input
                  type="date"
                  name="startDate"
                  value={form.startDate}
                  onChange={handleChange}
                  required
                  disabled={saving}
                  style={inputStyle}
                />
              </label>

              <label>
                End Date (Optional)
                <input
                  type="date"
                  name="endDate"
                  min={form.startDate || undefined}
                  value={form.endDate}
                  onChange={handleChange}
                  disabled={saving}
                  style={inputStyle}
                />
              </label>

              <label>
                Additional Instructions
                <textarea
                  name="instructions"
                  value={form.instructions}
                  onChange={handleChange}
                  rows={4}
                  maxLength={2000}
                  disabled={saving}
                  style={inputStyle}
                />
              </label>

              <small>
                Confirm all medication details before saving.
                This application does not validate drug
                interactions or prescription suitability.
              </small>

              <div style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "12px"
              }}>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  style={buttonStyle}
                >
                  {saving ? "Saving..." : "Save Prescription"}
                </button>
              </div>
            </form>
          </div>
        )}

        {selected && (
          <div style={overlayStyle}>
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="history-title"
              style={{
                ...cardStyle,
                width: "100%",
                maxWidth: "800px",
                maxHeight: "85vh",
                overflowY: "auto"
              }}
            >
              <h2 id="history-title">Medication History</h2>

              <p>
                <strong>Patient:</strong> {selected.motherName}
              </p>

              <p>
                <strong>Medication:</strong>{" "}
                {selected.medicationName}
              </p>

              <p>
                <strong>Dosage:</strong> {selected.dosage}
              </p>

              <p>
                <strong>Frequency:</strong> {selected.frequency}
              </p>

              <p>
                <strong>Prescribed by:</strong>{" "}
                {selected.doctorName}
              </p>

              <p>
                <strong>Prescription period:</strong>{" "}
                {selected.startDate} to{" "}
                {selected.endDate || "Not specified"}
              </p>

              <p>
                <strong>Instructions:</strong>{" "}
                {selected.instructions || "None recorded"}
              </p>

              <p>
                <strong>Taken:</strong> {selected.takenCount}
                {" | "}
                <strong>Missed:</strong> {selected.missedCount}
              </p>

              {historyLoading ? (
                <p>Loading dose records...</p>
              ) : historyError ? (
                <p role="alert" style={{ color: "#b91c1c" }}>
                  {historyError}
                </p>
              ) : logs.length === 0 ? (
                <p>No dose records available.</p>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%" }}>
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Status</th>
                        <th>Notes</th>
                      </tr>
                    </thead>

                    <tbody>
                      {logs.map((log) => (
                        <tr key={log.id}>
                          <td>{log.scheduledDate}</td>
                          <td>{log.scheduledTime?.slice(0, 5)}</td>
                          <td>{log.status}</td>
                          <td>{log.notes || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <button
                style={{ ...buttonStyle, marginTop: "20px" }}
                onClick={() => setSelected(null)}
                disabled={historyLoading}
              >
                Close
              </button>
            </section>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
}

export default Medications;
