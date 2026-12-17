
import React, { useState, useEffect } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { apiFetch } from "../../api/api";

const initialForm = {
  doctorName: "",
  specialization: "",
  email: "",
  phoneNumber: ""
};

function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadDoctors = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await apiFetch("/clinic/doctors");
      setDoctors(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDoctors();
  }, []);

  const openForm = (doctor = null) => {
    setEditingDoctor(doctor);
    setFormError("");
    setSuccess("");

    setForm(doctor ? {
      doctorName: doctor.doctorName || "",
      specialization: doctor.specialization || "",
      email: doctor.email || "",
      phoneNumber: doctor.phoneNumber || ""
    } : initialForm);

    setShowModal(true);
  };

  const handleChange = (e) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError("");
    setSaving(true);

    try {
      await apiFetch(
        editingDoctor
          ? `/doctor/${editingDoctor.id}`
          : "/doctor",
        {
          method: editingDoctor ? "PUT" : "POST",
          body: JSON.stringify(form)
        }
      );

      setSuccess(
        editingDoctor
          ? "Doctor details updated successfully."
          : "Doctor registered. Credential delivery depends on the configured email service."
      );

      setShowModal(false);
      loadDoctors();

    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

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
            <h1>Medical Staff</h1>
            <p>Manage doctors registered with your clinic.</p>
          </div>

          <button
            onClick={() => openForm()}
            style={{
              background: "var(--primary-blue)",
              color: "white",
              border: "none",
              borderRadius: "8px",
              padding: "12px 20px",
              cursor: "pointer"
            }}
          >
            + Add Doctor
          </button>
        </div>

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

        <div style={{
          overflowX: "auto",
          background: "var(--bg-surface)",
          border: "1px solid var(--border-light)",
          borderRadius: "12px"
        }}>
          <table>
            <thead>
              <tr>
                <th>Doctor</th>
                <th>Specialization</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6">Loading doctors...</td>
                </tr>
              ) : doctors.length === 0 ? (
                <tr>
                  <td colSpan="6">No doctors registered.</td>
                </tr>
              ) : doctors.map((doctor) => (
                <tr key={doctor.id}>
                  <td>{doctor.doctorName}</td>
                  <td>{doctor.specialization}</td>
                  <td>{doctor.email}</td>
                  <td>{doctor.phoneNumber}</td>
                  <td>{doctor.status}</td>
                  <td>
                    <button onClick={() => openForm(doctor)}>
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showModal && (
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
              onSubmit={handleSave}
              style={{
                background: "white",
                padding: "28px",
                borderRadius: "12px",
                width: "100%",
                maxWidth: "500px",
                display: "flex",
                flexDirection: "column",
                gap: "16px"
              }}
            >
              <h2>
                {editingDoctor ? "Edit Doctor" : "Register Doctor"}
              </h2>

              {formError && (
                <p role="alert" style={{ color: "#b91c1c" }}>
                  {formError}
                </p>
              )}

              {[
                { name: "doctorName", label: "Doctor Name" },
                { name: "specialization", label: "Specialization" },
                { name: "email", label: "Email", type: "email" },
                { name: "phoneNumber", label: "Phone Number", type: "tel" }
              ].map((field) => (
                <label key={field.name}>
                  {field.label}
                  <input
                    name={field.name}
                    type={field.type || "text"}
                    value={form[field.name]}
                    onChange={handleChange}
                    required
                    disabled={
                      saving ||
                      (editingDoctor && field.name === "email")
                    }
                    style={{
                      display: "block",
                      width: "100%",
                      boxSizing: "border-box",
                      padding: "10px",
                      borderRadius: "8px",
                      border: "1px solid var(--border-light)"
                    }}
                  />
                </label>
              ))}

              {!editingDoctor && (
                <small>
                  The doctor's email will be used as the login username.
                </small>
              )}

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

                <button type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save Doctor"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default Doctors;
