
import React, { useEffect, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import InfoCard from "../../components/InfoCard";
import { apiFetch } from "../../api/api";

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

function today() {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
}

function MyMedications() {
  const [medications, setMedications] = useState([]);
  const [logs, setLogs] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    scheduledDate: today(),
    scheduledTime: "",
    status: "TAKEN",
    notes: ""
  });

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [medicationData, logData] = await Promise.all([
        apiFetch("/medication/my"),
        apiFetch("/medication/my/logs")
      ]);

      setMedications(medicationData || []);
      setLogs(logData || []);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openLog = (medication) => {
    setSelected(medication);
    setFormError("");
    setSuccess("");

    setForm({
      scheduledDate: today(),
      scheduledTime: "",
      status: "TAKEN",
      notes: ""
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const recordDose = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");

    try {
      await apiFetch(`/medication/${selected.id}/log`, {
        method: "POST",
        body: JSON.stringify(form)
      });

      setSelected(null);
      setSuccess("Medication record saved successfully.");
      await loadData();

    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const activeCount = medications.filter(
    (item) => item.status === "ACTIVE"
  ).length;

  const takenCount = logs.filter(
    (item) => item.status === "TAKEN"
  ).length;

  const missedCount = logs.filter(
    (item) => item.status === "MISSED"
  ).length;

  const adherence = logs.length
    ? `${(takenCount / logs.length * 100).toFixed(1)}%`
    : "N/A";

  return (
    <DashboardLayout>
      <div style={{
        display: "flex",
        flexDirection: "column",
        gap: "24px"
      }}>

        <div>
          <h1>My Medications</h1>

          <p style={{ color: "var(--text-secondary)" }}>
            View your prescriptions and record your medication history.
          </p>
        </div>

        <div style={cardStyle}>
          Follow your doctor's prescribed instructions.
          If you miss a dose or are unsure what to take,
          contact your healthcare provider or pharmacist.
          Do not change your dosage based on this tracker.
        </div>

        {error && (
          <div role="alert" style={{ color: "#b91c1c" }}>
            <p>{error}</p>
            <button onClick={loadData}>Try Again</button>
          </div>
        )}

        {success && (
          <p role="status" style={{ color: "#15803d" }}>
            {success}
          </p>
        )}

        <div style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "20px",
          alignItems: "start"
        }}>
          {[
            ["Active Prescriptions", activeCount],
            ["Recorded Taken", takenCount],
            ["Recorded Missed", missedCount],
            ["Recorded Adherence", adherence]
          ].map(([title, value]) => (
            <InfoCard
              key={title}
              title={title}
              value={loading || error ? "—" : value}
            />
          ))}
        </div>

        <small style={{ color: "var(--text-secondary)" }}>
          Adherence reflects recorded doses only.
          Unrecorded doses are not included.
        </small>

        <section>
          <h2>My Prescriptions</h2>

          {loading ? (
            <p>Loading medications...</p>
          ) : error ? (
            <p>Prescriptions are currently unavailable.</p>
          ) : medications.length === 0 ? (
            <p>No medications have been prescribed yet.</p>
          ) : (
            <div style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(260px, 1fr))",
              gap: "20px"
            }}>
              {medications.map((medication) => (
                <div key={medication.id} style={cardStyle}>
                  <h3 style={{ marginTop: 0 }}>
                    {medication.medicationName}
                  </h3>

                  <p>
                    <strong>Status:</strong> {medication.status}
                  </p>

                  <p>
                    <strong>Dosage:</strong> {medication.dosage}
                  </p>

                  <p>
                    <strong>Frequency:</strong> {medication.frequency}
                  </p>

                  <p>
                    <strong>Prescribed by:</strong>{" "}
                    {medication.doctorName}
                  </p>

                  <p>
                    <strong>Start date:</strong>{" "}
                    {medication.startDate}
                  </p>

                  <p>
                    <strong>End date:</strong>{" "}
                    {medication.endDate || "Not specified"}
                  </p>

                  <p style={{ overflowWrap: "anywhere" }}>
                    <strong>Instructions:</strong>{" "}
                    {medication.instructions || "None recorded"}
                  </p>

                  <p>
                    <strong>Recorded adherence:</strong>{" "}
                    {medication.adherencePercentage == null
                      ? "N/A"
                      : `${medication.adherencePercentage}%`}
                  </p>

                  {medication.status === "ACTIVE" && (
                    <button
                      style={buttonStyle}
                      onClick={() => openLog(medication)}
                    >
                      Record Dose
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section style={cardStyle}>
          <h2>Medication History</h2>

          {loading ? (
            <p>Loading history...</p>
          ) : error ? (
            <p>Medication history is unavailable.</p>
          ) : logs.length === 0 ? (
            <p>No doses have been recorded yet.</p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%" }}>
                <thead>
                  <tr>
                    <th>Medication</th>
                    <th>Scheduled Date</th>
                    <th>Scheduled Time</th>
                    <th>Status</th>
                    <th>Notes</th>
                  </tr>
                </thead>

                <tbody>
                  {logs.map((log) => (
                    <tr key={log.id}>
                      <td>{log.medicationName}</td>
                      <td>{log.scheduledDate}</td>
                      <td>{log.scheduledTime?.slice(0, 5)}</td>
                      <td style={{
                        color: log.status === "TAKEN"
                          ? "#15803d"
                          : "#b91c1c",
                        fontWeight: "600"
                      }}>
                        {log.status}
                      </td>
                      <td>{log.notes || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {selected && (
          <div style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.45)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
            zIndex: 1000
          }}>
            <form
              onSubmit={recordDose}
              role="dialog"
              aria-modal="true"
              aria-labelledby="dose-title"
              style={{
                ...cardStyle,
                width: "100%",
                maxWidth: "500px",
                maxHeight: "85vh",
                overflowY: "auto",
                display: "flex",
                flexDirection: "column",
                gap: "16px"
              }}
            >
              <h2 id="dose-title">Record Medication Dose</h2>

              <strong>{selected.medicationName}</strong>

              <p>
                {selected.dosage} — {selected.frequency}
              </p>

              {formError && (
                <p role="alert" style={{ color: "#b91c1c" }}>
                  {formError}
                </p>
              )}

              <label>
                Scheduled Date
                <input
                  type="date"
                  name="scheduledDate"
                  min={selected.startDate}
                  max={today()}
                  value={form.scheduledDate}
                  onChange={handleChange}
                  required
                  disabled={saving}
                  style={inputStyle}
                />
              </label>

              <label>
                Scheduled Time
                <input
                  type="time"
                  name="scheduledTime"
                  value={form.scheduledTime}
                  onChange={handleChange}
                  required
                  disabled={saving}
                  style={inputStyle}
                />
              </label>

              <label>
                Dose Status
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  disabled={saving}
                  style={inputStyle}
                >
                  <option value="TAKEN">Taken</option>
                  <option value="MISSED">Missed</option>
                </select>
              </label>

              <label>
                Additional Notes
                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  maxLength={1000}
                  rows={3}
                  disabled={saving}
                  style={inputStyle}
                />
              </label>

              <small>
                Record the scheduled time specified by your
                healthcare provider. This action records history
                and does not provide dosing advice.
              </small>

              <div style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "12px"
              }}>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setSelected(null)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  style={buttonStyle}
                >
                  {saving ? "Saving..." : "Save Record"}
                </button>
              </div>
            </form>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
}

export default MyMedications;
