
import React, { useState, useEffect } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import InfoCard from "../../components/InfoCard";
import { apiFetch } from "../../api/api";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

const getToday = () => {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
};

const initialForm = () => ({
  checkInDate: getToday(),
  painLevel: "",
  bleeding: "",
  sleepHours: "",
  mood: "",
  temperature: "",
  notes: ""
});

const inputStyle = {
  display: "block",
  width: "100%",
  padding: "10px",
  marginTop: "6px",
  boxSizing: "border-box",
  borderRadius: "8px",
  border: "1px solid var(--border-light)"
};

const cardStyle = {
  background: "var(--bg-surface)",
  border: "1px solid var(--border-light)",
  borderRadius: "12px",
  padding: "24px"
};

const buttonStyle = {
  background: "var(--primary-blue)",
  color: "white",
  border: "none",
  padding: "12px 20px",
  borderRadius: "8px",
  fontWeight: "600",
  cursor: "pointer"
};

function MyCheckIns() {
  const [checkIns, setCheckIns] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");

  const loadCheckIns = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await apiFetch("/checkin/my");

      const sorted = [...(data || [])].sort(
        (a, b) =>
          (a.checkInDate || "").localeCompare(
            b.checkInDate || ""
          ) || a.id - b.id
      );

      setCheckIns(sorted);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCheckIns();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const openForm = () => {
    setFormData(initialForm());
    setFormError("");
    setSuccess("");
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setSaving(true);

    try {
      const mother = await apiFetch("/mother/me");

      const payload = {
        ...formData,
        painLevel: Number(formData.painLevel),
        sleepHours: Number(formData.sleepHours),
        temperature: Number(formData.temperature)
      };

      await apiFetch(`/checkin/${mother.id}`, {
        method: "POST",
        body: JSON.stringify(payload)
      });

      setShowModal(false);
      setFormData(initialForm());
      setSuccess("Your recovery check-in has been saved.");

      await loadCheckIns();

    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const latest = checkIns[checkIns.length - 1];

  const urgentSymptoms = latest && (
    latest.painLevel >= 8 ||
    latest.temperature >= 100.4 ||
    latest.bleeding === "Heavy"
  );

  const wellbeingAlert = latest && (
    latest.sleepHours <= 3 ||
    latest.mood === "Very Low"
  );

  const averagePain = checkIns.length
    ? (
        checkIns.reduce(
          (sum, item) => sum + item.painLevel,
          0
        ) / checkIns.length
      ).toFixed(1)
    : "—";

  const chartData = checkIns.map((item) => ({
    date: item.checkInDate,
    painLevel: item.painLevel,
    sleepHours: item.sleepHours,
    temperature: item.temperature
  }));

  const charts = [
    {
      title: "Pain Level Trend",
      key: "painLevel",
      color: "#dc6868",
      domain: [0, 10]
    },
    {
      title: "Sleep Hours Trend",
      key: "sleepHours",
      color: "#6489d4",
      domain: [0, 24]
    },
    {
      title: "Temperature Trend (°F)",
      key: "temperature",
      color: "#d49a48",
      domain: ["auto", "auto"]
    }
  ];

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
            <h1>Daily Check-Ins</h1>

            <p style={{ color: "var(--text-secondary)" }}>
              Track your symptoms, mood and recovery progress.
            </p>
          </div>

          <button onClick={openForm} style={buttonStyle}>
            + Log Check-In
          </button>
        </div>

        <p style={{ color: "var(--text-secondary)" }}>
          This tracker is not an emergency monitoring service.
          Do not wait for an app notification if you need medical care.
        </p>

        {error && (
          <p role="alert" style={{ color: "#b91c1c" }}>
            {error}
          </p>
        )}

        {success && (
          <p role="status" style={{ color: "#15803d" }}>
            {success}
          </p>
        )}

        {urgentSymptoms && (
          <div role="alert" style={{
            background: "#fee2e2",
            color: "#991b1b",
            padding: "20px",
            borderRadius: "12px",
            border: "1px solid #fca5a5"
          }}>
            <strong>Urgent Medical Attention</strong>

            <p>
              Your latest recorded check-in contains concerning
              symptoms. If these symptoms are present now,
              seek immediate medical attention.
            </p>

            <p>
              Heavy bleeding, severe pain and fever after
              childbirth can require urgent evaluation.
              Do not wait for a response through this app.
            </p>
          </div>
        )}

        {wellbeingAlert && (
          <div role="alert" style={{
            background: "#fff7ed",
            color: "#9a3412",
            padding: "20px",
            borderRadius: "12px"
          }}>
            <strong>Wellbeing Support</strong>

            <p>
              Your latest check-in indicates very low mood
              or limited sleep. Please contact your healthcare
              provider for support.
            </p>

            <p>
              If you have thoughts of harming yourself or
              your baby, seek emergency help immediately.
            </p>
          </div>
        )}

        <div style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "20px",
          alignItems: "start"
        }}>
          <InfoCard
            title="Total Check-Ins"
            value={loading || error ? "—" : checkIns.length}
          />

          <InfoCard
            title="Average Pain"
            value={loading || error ? "—" : averagePain}
          />

          <InfoCard
            title="Latest Recorded Mood"
            value={loading || error ? "—" : latest?.mood || "—"}
          />
        </div>

        <section style={cardStyle}>
          <h2>Check-In History</h2>

          {loading ? (
            <p>Loading your check-ins...</p>
          ) : error ? (
            <p>Check-in history is currently unavailable.</p>
          ) : checkIns.length === 0 ? (
            <p>You haven't logged any check-ins yet.</p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%" }}>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Mood</th>
                    <th>Pain</th>
                    <th>Bleeding</th>
                    <th>Sleep</th>
                    <th>Temperature</th>
                    <th>Notes</th>
                  </tr>
                </thead>

                <tbody>
                  {[...checkIns].reverse().map((item) => (
                    <tr key={item.id}>
                      <td>{item.checkInDate}</td>
                      <td>{item.mood}</td>
                      <td>{item.painLevel}/10</td>
                      <td>{item.bleeding}</td>
                      <td>{item.sleepHours} hrs</td>
                      <td>{item.temperature}°F</td>
                      <td>{item.notes || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {!loading && !error && checkIns.length > 0 && (
          <section style={cardStyle}>
            <h2>Recovery Trends</h2>

            {charts.map((chart) => (
              <div
                key={chart.key}
                style={{ marginBottom: "32px" }}
              >
                <h3>{chart.title}</h3>

                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis domain={chart.domain} />
                    <Tooltip />

                    <Line
                      type="linear"
                      dataKey={chart.key}
                      stroke={chart.color}
                      strokeWidth={2}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ))}
          </section>
        )}

        {showModal && (
          <div style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.45)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "20px",
            zIndex: 1000
          }}>
            <form
              onSubmit={handleSubmit}
              role="dialog"
              aria-modal="true"
              aria-labelledby="checkin-title"
              style={{
                background: "white",
                padding: "28px",
                borderRadius: "12px",
                width: "100%",
                maxWidth: "500px",
                maxHeight: "85vh",
                overflowY: "auto",
                display: "flex",
                flexDirection: "column",
                gap: "16px"
              }}
            >
              <h2 id="checkin-title">
                Daily Recovery Check-In
              </h2>

              {formError && (
                <p role="alert" style={{ color: "#b91c1c" }}>
                  {formError}
                </p>
              )}

              <label>
                Date
                <input
                  name="checkInDate"
                  type="date"
                  max={getToday()}
                  value={formData.checkInDate}
                  onChange={handleChange}
                  required
                  disabled={saving}
                  style={inputStyle}
                />
              </label>

              <label>
                Pain Level (0–10)
                <input
                  name="painLevel"
                  type="number"
                  min="0"
                  max="10"
                  step="1"
                  value={formData.painLevel}
                  onChange={handleChange}
                  required
                  disabled={saving}
                  style={inputStyle}
                />
              </label>

              <label>
                Bleeding
                <select
                  name="bleeding"
                  value={formData.bleeding}
                  onChange={handleChange}
                  required
                  disabled={saving}
                  style={inputStyle}
                >
                  <option value="">Select bleeding level</option>

                  {["None", "Light", "Moderate", "Heavy"].map(
                    (value) => (
                      <option key={value} value={value}>
                        {value}
                      </option>
                    )
                  )}
                </select>
              </label>

              <label>
                Sleep Hours (0–24)
                <input
                  name="sleepHours"
                  type="number"
                  min="0"
                  max="24"
                  step="1"
                  value={formData.sleepHours}
                  onChange={handleChange}
                  required
                  disabled={saving}
                  style={inputStyle}
                />
              </label>

              <label>
                Mood
                <select
                  name="mood"
                  value={formData.mood}
                  onChange={handleChange}
                  required
                  disabled={saving}
                  style={inputStyle}
                >
                  <option value="">Select your mood</option>

                  {[
                    "Very Low",
                    "Low",
                    "Neutral",
                    "Good",
                    "Excellent"
                  ].map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Temperature (°F)
                <input
                  name="temperature"
                  type="number"
                  min="95"
                  max="110"
                  step="0.1"
                  value={formData.temperature}
                  onChange={handleChange}
                  required
                  disabled={saving}
                  style={inputStyle}
                />
              </label>

              <label>
                Additional Notes
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  maxLength={2000}
                  rows={4}
                  disabled={saving}
                  placeholder="Describe how you're feeling today..."
                  style={inputStyle}
                />
              </label>

              <div style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "12px"
              }}>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    ...buttonStyle,
                    opacity: saving ? 0.7 : 1
                  }}
                >
                  {saving ? "Saving..." : "Submit Check-In"}
                </button>
              </div>
            </form>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
}

export default MyCheckIns;
