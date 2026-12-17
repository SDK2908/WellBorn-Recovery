
import React, { useEffect, useState } from "react";
import { apiFetch } from "../api/api";

const initialForm = {
  fullName: "",
  age: "",
  phoneNumber: "",
  email: "",
  address: "",
  deliveryDate: "",
  deliveryType: "Normal",
  username: "",
  password: "",
  doctorId: ""
};

const inputStyle = {
  width: "100%",
  padding: "10px",
  borderRadius: "8px",
  border: "1px solid var(--border-light)",
  boxSizing: "border-box"
};

function MotherEnrollment({ role, onClose, onSuccess }) {
  const [form, setForm] = useState(initialForm);
  const [doctors, setDoctors] = useState([]);
  const [clinicId, setClinicId] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (role === "CLINIC") {
      Promise.all([
        apiFetch("/clinic/me"),
        apiFetch("/clinic/doctors")
      ])
        .then(([clinic, doctorList]) => {
          setClinicId(clinic.id);
          setDoctors(doctorList);
        })
        .catch((err) => setError(err.message));
    }
  }, [role]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password.length < 12) {
      setError("Password must contain at least 12 characters.");
      return;
    }

    if (new TextEncoder().encode(form.password).length > 72) {
      setError("Password must not exceed 72 UTF-8 bytes.");
      return;
    }

    if (role === "CLINIC" && (!clinicId || !form.doctorId)) {
      setError("Please select an assigned doctor.");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        fullName: form.fullName.trim(),
        age: Number(form.age),
        phoneNumber: form.phoneNumber,
        email: form.email,
        address: form.address,
        deliveryDate: form.deliveryDate,
        deliveryType: form.deliveryType,
        user: {
          username: form.username.trim(),
          password: form.password
        }
      };

      const endpoint =
        role === "CLINIC"
          ? `/mother/${clinicId}/${form.doctorId}`
          : "/mother/doctor";

      await apiFetch(endpoint, {
        method: "POST",
        body: JSON.stringify(payload)
      });

      onSuccess();

    } catch (err) {
      setError(err.message || "Unable to enroll patient.");
    } finally {
      setSaving(false);
    }
  };

  const fields = [
    { name: "fullName", label: "Mother's Full Name", required: true },
    { name: "age", label: "Age", type: "number", required: true },
    { name: "phoneNumber", label: "Phone Number", type: "tel" },
    { name: "email", label: "Email", type: "email" },
    { name: "address", label: "Address" },
    { name: "deliveryDate", label: "Delivery Date", type: "date", required: true }
  ];

  return (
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
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="enrollment-title"
        style={{
          background: "white",
          padding: "28px",
          borderRadius: "12px",
          width: "100%",
          maxWidth: "650px",
          maxHeight: "90vh",
          overflowY: "auto"
        }}
      >
        <h2 id="enrollment-title">Enroll New Mother</h2>

        <p style={{ color: "var(--text-secondary)" }}>
          Register a patient and create her WellBorn login account.
        </p>

        {error && (
          <p role="alert" style={{ color: "#b91c1c" }}>
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} style={{
          display: "flex",
          flexDirection: "column",
          gap: "16px"
        }}>

          <h3>Patient Information</h3>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "16px"
          }}>
            {fields.map((field) => (
              <label key={field.name}>
                {field.label}
                <input
                  name={field.name}
                  type={field.type || "text"}
                  value={form[field.name]}
                  onChange={handleChange}
                  required={field.required}
                  min={field.name === "age" ? 1 : undefined}
                  disabled={saving}
                  style={inputStyle}
                />
              </label>
            ))}

            <label>
              Delivery Type
              <select
                name="deliveryType"
                value={form.deliveryType}
                onChange={handleChange}
                disabled={saving}
                style={inputStyle}
              >
                <option value="Normal">Normal</option>
                <option value="C-Section">C-Section</option>
              </select>
            </label>

            {role === "CLINIC" && (
              <label>
                Assigned Doctor
                <select
                  name="doctorId"
                  value={form.doctorId}
                  onChange={handleChange}
                  required
                  disabled={saving}
                  style={inputStyle}
                >
                  <option value="">Select Doctor</option>

                  {doctors.map((doctor) => (
                    <option key={doctor.id} value={doctor.id}>
                      {doctor.doctorName} — {doctor.specialization}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>

          <h3>Login Credentials</h3>

          <label>
            Username
            <input
              name="username"
              value={form.username}
              onChange={handleChange}
              required
              disabled={saving}
              autoComplete="off"
              style={inputStyle}
            />
          </label>

          <label>
            Password
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              required
              minLength={12}
              disabled={saving}
              autoComplete="new-password"
              style={inputStyle}
            />
          </label>

          <small>
            Use a strong password containing at least 12 characters.
            Provide the credentials privately to the mother.
          </small>

          <div style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "12px",
            marginTop: "12px"
          }}>
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              style={{
                background: "var(--primary-blue)",
                color: "white",
                border: "none",
                borderRadius: "8px",
                padding: "12px 20px",
                cursor: saving ? "not-allowed" : "pointer"
              }}
            >
              {saving ? "Enrolling..." : "Enroll Mother"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

export default MotherEnrollment;
