
import React, {
  useState,
  useEffect,
  useCallback
} from "react";

import DashboardLayout from "../../layouts/DashboardLayout";
import InfoCard from "../../components/InfoCard";
import { apiFetch } from "../../api/api";

const emptyForm = {
  name: "",
  relationship: "",
  email: "",
  username: "",
  password: ""
};

const cardStyle = {
  background: "white",
  borderRadius: "12px",
  padding: "24px",
  border: "1px solid var(--border-light, #e5e7eb)",
  boxShadow: "0 2px 8px rgba(0,0,0,0.04)"
};

const gridStyle = {
  display: "grid",
  gridTemplateColumns:
    "repeat(auto-fit, minmax(min(100%, 220px), 1fr))",
  gap: "20px",
  alignItems: "start"
};

const inputStyle = {
  width: "100%",
  padding: "12px",
  border: "1px solid #d1d5db",
  borderRadius: "8px",
  boxSizing: "border-box",
  fontSize: "14px",
  background: "white"
};

const buttonStyle = {
  background: "var(--primary-blue, #2563eb)",
  color: "white",
  border: "none",
  padding: "11px 18px",
  borderRadius: "8px",
  fontWeight: "600",
  cursor: "pointer"
};

const secondaryButton = {
  ...buttonStyle,
  background: "#f1f5f9",
  color: "#334155"
};

const dangerButton = {
  ...buttonStyle,
  background: "#fff1f2",
  color: "#be123c",
  border: "1px solid #fecdd3"
};

function ConsentBadge({ status }) {
  const styles = {
    ACTIVE: {
      background: "#dcfce7",
      color: "#166534"
    },
    PENDING: {
      background: "#fef3c7",
      color: "#92400e"
    },
    REVOKED: {
      background: "#fee2e2",
      color: "#991b1b"
    }
  };

  return (
    <span
      style={{
        ...(styles[status] || styles.PENDING),
        padding: "6px 12px",
        borderRadius: "20px",
        fontSize: "12px",
        fontWeight: "600"
      }}
    >
      {status || "PENDING"}
    </span>
  );
}

function formatDate(value) {
  if (!value) return "Not recorded";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "Not recorded"
    : date.toLocaleString();
}

function MotherFamily() {
  const [members, setMembers] = useState([]);
  const [consents, setConsents] = useState([]);
  const [drafts, setDrafts] = useState({});

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ ...emptyForm });

  // Load registered family members and consent records

  const loadFamily = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [familyData, consentData] =
        await Promise.all([
          apiFetch("/family/my-members"),
          apiFetch("/family/consent/my")
        ]);

      const familyList = Array.isArray(familyData)
        ? familyData
        : [];

      const consentList = Array.isArray(consentData)
        ? consentData
        : [];

      setMembers(familyList);
      setConsents(consentList);

      const initialDrafts = {};

      familyList.forEach((member) => {
        const consent = consentList.find(
          (item) => item.familyId === member.id
        );

        initialDrafts[member.id] = {
          appointmentsAllowed: Boolean(
            consent?.appointmentsAllowed
          ),
          carePlansAllowed: Boolean(
            consent?.carePlansAllowed
          )
        };
      });

      setDrafts(initialDrafts);
    } catch (err) {
      setError(
        err.message || "Unable to load family members."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFamily();
  }, [loadFamily]);

  const updateForm = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const closeForm = () => {
    setForm({ ...emptyForm });
    setShowForm(false);
  };

  // Register family account

  const registerFamily = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (
      form.password.length < 12 ||
      new TextEncoder().encode(form.password).length > 72
    ) {
      setError(
        "Password must contain at least 12 characters " +
        "and must not exceed 72 UTF-8 bytes."
      );
      return;
    }

    setSaving(true);

    try {
      await apiFetch("/family/register", {
        method: "POST",
        body: JSON.stringify({
          name: form.name.trim(),
          relationship: form.relationship.trim(),
          email: form.email.trim(),
          username: form.username.trim(),
          password: form.password
        })
      });

      closeForm();

      setSuccess(
        "Family member registered successfully. " +
        "Clinical information access is disabled by default."
      );

      await loadFamily();
    } catch (err) {
      setError(
        err.message || "Registration failed."
      );
    } finally {
      setSaving(false);
    }
  };

  // Edit local permission selections

  const updateDraft = (familyId, field, value) => {
    setDrafts((previous) => ({
      ...previous,
      [familyId]: {
        appointmentsAllowed: false,
        carePlansAllowed: false,
        ...previous[familyId],
        [field]: value
      }
    }));
  };

  // Save consent permissions

  const saveConsent = async (familyId) => {
    const permissions = drafts[familyId];

    if (!permissions) return;

    const confirmed = window.confirm(
      permissions.appointmentsAllowed ||
      permissions.carePlansAllowed
        ? "Save these sharing permissions? " +
          "The selected categories may include historical records."
        : "Disable all clinical information access " +
          "for this family member?"
    );

    if (!confirmed) return;

    setBusyId(familyId);
    setError("");
    setSuccess("");

    try {
      await apiFetch(`/family/consent/${familyId}`, {
        method: "PUT",
        body: JSON.stringify({
          appointmentsAllowed:
            permissions.appointmentsAllowed,
          carePlansAllowed:
            permissions.carePlansAllowed
        })
      });

      setSuccess("Sharing permissions updated.");

      await loadFamily();
    } catch (err) {
      setError(
        err.message || "Unable to update consent."
      );
    } finally {
      setBusyId(null);
    }
  };

  // Revoke all access

  const revokeConsent = async (familyId) => {
    const confirmed = window.confirm(
      "Revoke all clinical information access " +
      "for this family member? " +
      "Their login account will remain available."
    );

    if (!confirmed) return;

    setBusyId(familyId);
    setError("");
    setSuccess("");

    try {
      await apiFetch(
        `/family/consent/${familyId}/revoke`,
        { method: "PATCH" }
      );

      setSuccess(
        "Consent revoked. Future clinical information " +
        "requests will be denied."
      );

      await loadFamily();
    } catch (err) {
      setError(
        err.message || "Unable to revoke consent."
      );
    } finally {
      setBusyId(null);
    }
  };

  const activeCount = members.filter(
    (member) => member.consentStatus === "ACTIVE"
  ).length;

  const pendingCount = members.filter(
    (member) => member.consentStatus === "PENDING"
  ).length;

  const revokedCount = members.filter(
    (member) => member.consentStatus === "REVOKED"
  ).length;

  const isBusy = saving || busyId !== null || loading;

  return (
    <DashboardLayout role="MOTHER">
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "24px"
        }}
      >
        {/* Page header */}

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "16px"
          }}
        >
          <div>
            <h1 style={{ margin: "0 0 8px" }}>
              Family & Consent
            </h1>

            <p style={{ margin: 0, color: "#64748b" }}>
              Manage your family support network and
              control access to your recovery information.
            </p>
          </div>

          <div
            style={{
              display: "flex",
              gap: "10px",
              flexWrap: "wrap"
            }}
          >
            <button
              style={secondaryButton}
              onClick={loadFamily}
              disabled={isBusy}
            >
              Refresh
            </button>

            <button
              style={buttonStyle}
              onClick={() => setShowForm(true)}
              disabled={isBusy}
            >
              + Add Family Member
            </button>
          </div>
        </div>

        {/* Feedback messages */}

        {error && (
          <div
            role="alert"
            style={{
              padding: "14px",
              background: "#fee2e2",
              color: "#991b1b",
              borderRadius: "8px"
            }}
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            style={{
              padding: "14px",
              background: "#dcfce7",
              color: "#166534",
              borderRadius: "8px"
            }}
          >
            {success}
          </div>
        )}

        {/* Summary cards */}

        <div style={gridStyle}>
          <InfoCard
            title="Family Members"
            value={members.length}
          />

          <InfoCard
            title="Active Consent"
            value={activeCount}
          />

          <InfoCard
            title="Pending Consent"
            value={pendingCount}
          />

          <InfoCard
            title="Revoked Consent"
            value={revokedCount}
          />
        </div>

        {/* Privacy notice */}

        <div
          style={{
            ...cardStyle,
            background: "#eff6ff",
            borderColor: "#bfdbfe"
          }}
        >
          <h3 style={{ marginTop: 0, color: "#1e40af" }}>
            Your Information, Your Choice
          </h3>

          <p style={{ lineHeight: "1.7", marginBottom: 0 }}>
            Family members cannot access your clinical
            information unless you grant permission.
            You can independently share appointments
            and selected care plan information, including
            historical records.
            Your private check-ins, assessments, medication
            logs and clinical alerts are not shared through
            this family portal. Revoking consent prevents
            future access but cannot remove information
            already viewed or copied.
          </p>
        </div>

        {/* Registration form */}

        {showForm && (
          <div style={cardStyle}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}
            >
              <h2 style={{ marginTop: 0 }}>
                Register Family Member
              </h2>

              <button
                style={secondaryButton}
                onClick={closeForm}
                disabled={saving}
              >
                Close
              </button>
            </div>

            <form onSubmit={registerFamily}>
              <div style={gridStyle}>
                <label>
                  Full Name
                  <input
                    style={inputStyle}
                    name="name"
                    value={form.name}
                    onChange={updateForm}
                    maxLength={100}
                    disabled={saving}
                    required
                  />
                </label>

                <label>
                  Relationship
                  <select
                    style={inputStyle}
                    name="relationship"
                    value={form.relationship}
                    onChange={updateForm}
                    disabled={saving}
                    required
                  >
                    <option value="">
                      Select relationship
                    </option>
                    <option value="Spouse">Spouse</option>
                    <option value="Partner">Partner</option>
                    <option value="Parent">Parent</option>
                    <option value="Sibling">Sibling</option>
                    <option value="Relative">Relative</option>
                    <option value="Caregiver">Caregiver</option>
                    <option value="Other">Other</option>
                  </select>
                </label>

                <label>
                  Email Address
                  <input
                    style={inputStyle}
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={updateForm}
                    maxLength={255}
                    disabled={saving}
                    required
                  />
                </label>

                <label>
                  Login Username
                  <input
                    style={inputStyle}
                    name="username"
                    value={form.username}
                    onChange={updateForm}
                    autoComplete="off"
                    minLength={3}
                    maxLength={100}
                    pattern="[a-zA-Z0-9._@\\-]{3,100}"
                    disabled={saving}
                    required
                  />
                </label>

                <label>
                  Initial Password
                  <input
                    style={inputStyle}
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={updateForm}
                    autoComplete="new-password"
                    minLength={12}
                    maxLength={72}
                    disabled={saving}
                    required
                  />
                </label>
              </div>

              <p
                style={{
                  color: "#64748b",
                  fontSize: "13px",
                  lineHeight: "1.6"
                }}
              >
                Use a unique password of at least 12
                characters. Share the login credentials
                privately with your family member.
                Registration does not automatically grant
                access to clinical records.
              </p>

              <div
                style={{
                  display: "flex",
                  gap: "12px",
                  flexWrap: "wrap"
                }}
              >
                <button
                  type="submit"
                  style={buttonStyle}
                  disabled={saving}
                >
                  {saving
                    ? "Registering..."
                    : "Register Family Member"}
                </button>

                <button
                  type="button"
                  style={secondaryButton}
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Registered family members */}

        <h2 style={{ marginBottom: 0 }}>
          Registered Family Members
        </h2>

        {loading ? (
          <div style={cardStyle}>
            Loading family members...
          </div>
        ) : members.length === 0 ? (
          <div
            style={{
              ...cardStyle,
              textAlign: "center"
            }}
          >
            <h3>No family members registered</h3>

            <p style={{ color: "#64748b" }}>
              Add a trusted family member to your
              recovery support network.
            </p>

            <button
              style={buttonStyle}
              onClick={() => setShowForm(true)}
              disabled={isBusy}
            >
              Add Family Member
            </button>
          </div>
        ) : (
          <div style={gridStyle}>
            {members.map((member) => {
              const consent = consents.find(
                (item) => item.familyId === member.id
              );

              const permissions = drafts[member.id] || {
                appointmentsAllowed: false,
                carePlansAllowed: false
              };

              const changed =
                permissions.appointmentsAllowed !==
                  Boolean(consent?.appointmentsAllowed) ||
                permissions.carePlansAllowed !==
                  Boolean(consent?.carePlansAllowed);

              return (
                <div
                  key={member.id}
                  style={{
                    ...cardStyle,
                    display: "flex",
                    flexDirection: "column",
                    gap: "16px",
                    overflowWrap: "anywhere"
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: "10px",
                      flexWrap: "wrap"
                    }}
                  >
                    <div>
                      <h3 style={{ margin: "0 0 6px" }}>
                        {member.name}
                      </h3>

                      <span style={{ color: "#64748b" }}>
                        {member.relationship}
                      </span>
                    </div>

                    <ConsentBadge
                      status={member.consentStatus}
                    />
                  </div>

                  <div
                    style={{
                      fontSize: "14px",
                      lineHeight: "1.8",
                      color: "#475569"
                    }}
                  >
                    <div>
                      <strong>Email:</strong>{" "}
                      {member.email || "Not provided"}
                    </div>

                    <div>
                      <strong>Username:</strong>{" "}
                      {member.username || "Not available"}
                    </div>
                  </div>

                  <hr
                    style={{
                      width: "100%",
                      border: 0,
                      borderTop: "1px solid #e5e7eb"
                    }}
                  />

                  <strong>Sharing Permissions</strong>

                  <label
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "10px"
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={permissions.appointmentsAllowed}
                      disabled={isBusy}
                      onChange={(event) =>
                        updateDraft(
                          member.id,
                          "appointmentsAllowed",
                          event.target.checked
                        )
                      }
                    />

                    <div>
                      <strong>Appointments</strong>

                      <div
                        style={{
                          fontSize: "13px",
                          color: "#64748b",
                          marginTop: "4px"
                        }}
                      >
                        Appointment dates, times,
                        types, doctor names and status.
                      </div>
                    </div>
                  </label>

                  <label
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "10px"
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={permissions.carePlansAllowed}
                      disabled={isBusy}
                      onChange={(event) =>
                        updateDraft(
                          member.id,
                          "carePlansAllowed",
                          event.target.checked
                        )
                      }
                    />

                    <div>
                      <strong>Care Plans</strong>

                      <div
                        style={{
                          fontSize: "13px",
                          color: "#64748b",
                          marginTop: "4px"
                        }}
                      >
                        Plan titles, exercise, nutrition,
                        lifestyle recommendations,
                        follow-up dates and status.
                        These may contain sensitive details.
                      </div>
                    </div>
                  </label>

                  {changed && (
                    <div
                      style={{
                        fontSize: "13px",
                        color: "#92400e"
                      }}
                    >
                      You have unsaved permission changes.
                    </div>
                  )}

                  <div
                    style={{
                      background: "#f8fafc",
                      padding: "12px",
                      borderRadius: "8px",
                      fontSize: "12px",
                      color: "#64748b",
                      lineHeight: "1.8"
                    }}
                  >
                    <div>
                      Granted: {formatDate(consent?.grantedAt)}
                    </div>

                    <div>
                      Revoked: {formatDate(consent?.revokedAt)}
                    </div>

                    <div>
                      Updated: {formatDate(consent?.updatedAt)}
                    </div>
                  </div>

                  <button
                    style={{
                      ...buttonStyle,
                      opacity: changed ? 1 : 0.6
                    }}
                    disabled={isBusy || !changed}
                    onClick={() => saveConsent(member.id)}
                  >
                    {busyId === member.id
                      ? "Updating..."
                      : "Save Permissions"}
                  </button>

                  <button
                    style={dangerButton}
                    disabled={
                      isBusy ||
                      member.consentStatus === "REVOKED"
                    }
                    onClick={() => revokeConsent(member.id)}
                  >
                    Revoke All Access
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default MotherFamily;
