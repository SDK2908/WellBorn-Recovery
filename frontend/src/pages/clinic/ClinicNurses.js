
import React, {
    useEffect,
    useState,
    useCallback
} from "react";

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
    width: "100%",
    padding: "10px",
    marginTop: "8px",
    border: "1px solid var(--border-light)",
    borderRadius: "8px",
    boxSizing: "border-box"
};

const gridStyle = {
    display: "grid",
    gridTemplateColumns:
        "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "20px",
    alignItems: "start"
};

const emptyForm = {
    nurseName: "",
    email: "",
    phoneNumber: "",
    qualification: "",
    registrationNumber: "",
    username: "",
    password: ""
};

function ClinicNurses() {

    const [nurses, setNurses] = useState([]);
    const [mothers, setMothers] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");
    const [success, setSuccess] = useState("");

    const [search, setSearch] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState(null);

    const [form, setForm] = useState({
        ...emptyForm
    });

    const [selectedNurseId, setSelectedNurseId] =
        useState(null);

    const [assignments, setAssignments] =
        useState([]);

    const [assignmentLoading, setAssignmentLoading] =
        useState(false);

    const [assignmentError, setAssignmentError] =
        useState("");

    const [selectedMother, setSelectedMother] =
        useState("");

    const selectedNurse = nurses.find(
        nurse => nurse.id === selectedNurseId
    );

    const loadData = useCallback(async () => {

        setLoading(true);
        setError("");

        try {

            const [nurseData, motherData] =
                await Promise.all([

                    apiFetch("/nurse/clinic"),

                    apiFetch("/clinic/mothers")

                ]);

            if (
                !Array.isArray(nurseData) ||
                !Array.isArray(motherData)
            ) {
                throw new Error(
                    "Invalid clinic data received."
                );
            }

            setNurses(nurseData);
            setMothers(motherData);

        } catch (err) {

            setError(
                err.message ||
                "Unable to load nurse management."
            );

        } finally {

            setLoading(false);
        }

    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const loadAssignments = useCallback(
        async nurseId => {

            setAssignmentLoading(true);
            setAssignmentError("");
            setAssignments([]);

            try {

                const data = await apiFetch(
                    `/nurse/${nurseId}/assignments`
                );

                if (!Array.isArray(data)) {
                    throw new Error(
                        "Invalid assignment response."
                    );
                }

                setAssignments(data);

            } catch (err) {

                setAssignmentError(
                    err.message ||
                    "Unable to load assignments."
                );

            } finally {

                setAssignmentLoading(false);
            }
        },
        []
    );

    const updateField = (key, value) => {

        setForm(previous => ({
            ...previous,
            [key]: value
        }));
    };

    const openCreate = () => {

        setEditing(null);
        setForm({ ...emptyForm });
        setActionError("");
        setSuccess("");
        setShowForm(true);
    };

    const openEdit = nurse => {

        setEditing(nurse.id);

        setForm({
            nurseName: nurse.nurseName || "",
            email: nurse.email || "",
            phoneNumber: nurse.phoneNumber || "",
            qualification: nurse.qualification || "",
            registrationNumber:
                nurse.registrationNumber || "",
            username: nurse.username || "",
            password: ""
        });

        setActionError("");
        setSuccess("");
        setShowForm(true);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    const closeForm = () => {

        setShowForm(false);
        setEditing(null);
        setForm({ ...emptyForm });
        setActionError("");
    };

    const saveNurse = async event => {

        event.preventDefault();

        if (saving) return;

        setActionError("");
        setSuccess("");

        const requiredFields = [
            "nurseName",
            "email",
            "qualification",
            "registrationNumber"
        ];

        if (!editing) {
            requiredFields.push("username");
        }

        if (requiredFields.some(
            key => !form[key].trim()
        )) {

            setActionError(
                "Complete all required fields."
            );

            return;
        }

        if (!editing) {

            const passwordBytes =
                new TextEncoder()
                    .encode(form.password).length;

            if (
                form.password.trim().length === 0 ||
                form.password.length < 12 ||
                passwordBytes > 72
            ) {

                setActionError(
                    "Password must contain at least " +
                    "12 characters and no more than " +
                    "72 UTF-8 bytes."
                );

                return;
            }
        }

        const payload = {

            nurseName: form.nurseName.trim(),

            email: form.email.trim(),

            phoneNumber: form.phoneNumber.trim(),

            qualification: form.qualification.trim(),

            registrationNumber:
                form.registrationNumber.trim()

        };

        if (!editing) {

            payload.username = form.username.trim();

            payload.password = form.password;
        }

        setSaving(true);

        try {

            await apiFetch(
                editing
                    ? `/nurse/${editing}`
                    : "/nurse",
                {
                    method: editing ? "PUT" : "POST",
                    body: JSON.stringify(payload)
                }
            );

            setSuccess(
                editing
                    ? "Nurse profile updated."
                    : "Nurse account created successfully."
            );

            closeForm();

            await loadData();

        } catch (err) {

            setActionError(
                err.message ||
                "Unable to save nurse profile."
            );

        } finally {

            setSaving(false);
        }
    };

    const changeStatus = async nurse => {

        if (saving || assignmentLoading) return;

        const nextStatus =
            nurse.status === "ACTIVE"
                ? "INACTIVE"
                : "ACTIVE";

        const message =
            nextStatus === "INACTIVE"
                ? "Deactivate this nurse? All active " +
                  "patient assignments will be ended."
                : "Reactivate this nurse? Previous " +
                  "assignments will not be restored.";

        if (!window.confirm(message)) return;

        setSaving(true);
        setActionError("");
        setSuccess("");

        try {

            await apiFetch(
                `/nurse/${nurse.id}/status`,
                {
                    method: "PATCH",
                    body: JSON.stringify({
                        status: nextStatus
                    })
                }
            );

            setSuccess(
                nextStatus === "ACTIVE"
                    ? "Nurse account activated."
                    : "Nurse account deactivated."
            );

            await loadData();

            if (selectedNurseId === nurse.id) {

                await loadAssignments(nurse.id);
            }

        } catch (err) {

            setActionError(
                err.message ||
                "Unable to change nurse status."
            );

        } finally {

            setSaving(false);
        }
    };

    const openAssignments = async nurse => {

        if (saving || assignmentLoading) return;

        setSelectedNurseId(nurse.id);
        setSelectedMother("");
        setActionError("");
        setSuccess("");

        await loadAssignments(nurse.id);
    };

    const assignPatient = async event => {

        event.preventDefault();

        if (
            saving ||
            assignmentLoading ||
            assignmentError ||
            !selectedNurse ||
            !selectedMother
        ) return;

        setSaving(true);
        setActionError("");
        setSuccess("");

        try {

            await apiFetch(
                "/nurse/assignments",
                {
                    method: "POST",
                    body: JSON.stringify({
                        nurseId: selectedNurse.id,
                        motherId: Number(selectedMother)
                    })
                }
            );

            setSuccess(
                "Patient assigned successfully."
            );

            setSelectedMother("");

            await loadData();

            await loadAssignments(selectedNurse.id);

        } catch (err) {

            setActionError(
                err.message ||
                "Unable to assign patient."
            );

        } finally {

            setSaving(false);
        }
    };

    const endAssignment = async assignment => {

        if (
            saving ||
            assignmentLoading ||
            !selectedNurse
        ) return;

        if (!window.confirm(
            `End the assignment for ${assignment.motherName}?`
        )) return;

        setSaving(true);
        setActionError("");
        setSuccess("");

        try {

            await apiFetch(
                `/nurse/assignments/${assignment.id}/end`,
                {
                    method: "PATCH"
                }
            );

            setSuccess("Patient assignment ended.");

            await loadData();

            await loadAssignments(selectedNurse.id);

        } catch (err) {

            setActionError(
                err.message ||
                "Unable to end assignment."
            );

        } finally {

            setSaving(false);
        }
    };

    const activeNurses = nurses.filter(
        nurse => nurse.status === "ACTIVE"
    );

    const totalAssignments = nurses.reduce(
        (total, nurse) =>
            total + Number(nurse.assignedPatients || 0),
        0
    );

    const activeMotherIds = new Set(
        assignments
            .filter(item => item.status === "ACTIVE")
            .map(item => String(item.motherId))
    );

    const availableMothers = mothers.filter(
        mother =>
            !activeMotherIds.has(String(mother.id))
    );

    const visibleNurses = nurses.filter(nurse => {

        const query = search.trim().toLowerCase();

        return [
            nurse.nurseName,
            nurse.email,
            nurse.qualification,
            nurse.registrationNumber,
            nurse.status
        ].some(value =>
            String(value || "")
                .toLowerCase()
                .includes(query)
        );
    });

    const fields = [

        ["nurseName", "Full Name", "text", true],

        ["email", "Email Address", "email", true],

        ["phoneNumber", "Phone Number", "tel", false],

        ["qualification", "Qualification", "text", true],

        [
            "registrationNumber",
            "Nursing Registration Number",
            "text",
            true
        ],

        ["username", "Login Username", "text", true]

    ];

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
                    gap: "16px"
                }}>

                    <div>

                        <h1>Nurse Management</h1>

                        <p style={{
                            color: "var(--text-secondary)"
                        }}>
                            Manage nursing staff and
                            patient assignments.
                        </p>

                    </div>

                    <button
                        onClick={openCreate}
                        disabled={
                            loading || saving || !!error
                        }
                    >
                        + Register Nurse
                    </button>

                </header>

                {success && (

                    <p role="status" style={{
                        color: "#15803d"
                    }}>
                        {success}
                    </p>

                )}

                {actionError && (

                    <p role="alert" style={{
                        color: "#b91c1c"
                    }}>
                        {actionError}
                    </p>

                )}

                {error && (

                    <section style={cardStyle}>

                        <p role="alert">{error}</p>

                        <button onClick={loadData}>
                            Try Again
                        </button>

                    </section>

                )}

                <div style={gridStyle}>

                    {[
                        ["Registered Nurses", nurses.length],
                        ["Active Nurses", activeNurses.length],
                        [
                            "Inactive Nurses",
                            nurses.filter(
                                n => n.status === "INACTIVE"
                            ).length
                        ],
                        ["Active Assignments", totalAssignments]
                    ].map(([title, value]) => (

                        <InfoCard
                            key={title}
                            title={title}
                            value={
                                loading || error ? "—" : value
                            }
                        />

                    ))}

                </div>

                {showForm && !error && (

                    <form
                        style={cardStyle}
                        onSubmit={saveNurse}
                    >

                        <h2 style={{ marginTop: 0 }}>
                            {editing
                                ? "Edit Nurse Profile"
                                : "Register New Nurse"}
                        </h2>

                        <fieldset
                            disabled={saving}
                            style={{
                                border: 0,
                                margin: 0,
                                padding: 0,
                                minWidth: 0
                            }}
                        >

                            <div style={gridStyle}>

                                {fields.map(
                                    ([key, label, type, required]) => (

                                        <label key={key}>

                                            {label}
                                            {required ? " *" : ""}

                                            <input
                                                type={type}
                                                required={required}
                                                maxLength={255}
                                                disabled={
                                                    !!editing &&
                                                    key === "username"
                                                }
                                                value={form[key]}
                                                onChange={event =>
                                                    updateField(
                                                        key,
                                                        event.target.value
                                                    )
                                                }
                                                style={inputStyle}
                                            />

                                        </label>

                                    )
                                )}

                                {!editing && (

                                    <label>

                                        Initial Password *

                                        <input
                                            type="password"
                                            required
                                            minLength={12}
                                            maxLength={72}
                                            autoComplete="new-password"
                                            value={form.password}
                                            onChange={event =>
                                                updateField(
                                                    "password",
                                                    event.target.value
                                                )
                                            }
                                            style={inputStyle}
                                        />

                                    </label>

                                )}

                            </div>

                            {!editing && (

                                <p style={{
                                    color: "var(--text-secondary)",
                                    fontSize: "13px"
                                }}>
                                    Use a unique initial password
                                    with at least 12 characters.
                                    Share credentials securely with
                                    the nurse. Verify professional
                                    registration before granting
                                    access to patient records.
                                </p>

                            )}

                            {actionError && (

                                <p role="alert" style={{
                                    color: "#b91c1c"
                                }}>
                                    {actionError}
                                </p>

                            )}

                            <div style={{
                                display: "flex",
                                gap: "12px",
                                marginTop: "24px"
                            }}>

                                <button type="submit">

                                    {saving
                                        ? "Saving..."
                                        : editing
                                            ? "Save Changes"
                                            : "Create Nurse Account"}

                                </button>

                                <button
                                    type="button"
                                    onClick={closeForm}
                                >
                                    Cancel
                                </button>

                            </div>

                        </fieldset>

                    </form>

                )}

                <section style={cardStyle}>

                    <h2 style={{ marginTop: 0 }}>
                        Nurse Directory
                    </h2>

                    <input
                        type="search"
                        placeholder="Search nurses..."
                        aria-label="Search nurses"
                        value={search}
                        onChange={event =>
                            setSearch(event.target.value)
                        }
                        style={{
                            ...inputStyle,
                            maxWidth: "350px",
                            marginBottom: "24px"
                        }}
                    />

                    {loading ? (

                        <p role="status">
                            Loading nurses...
                        </p>

                    ) : error ? (

                        <p>Nurse records unavailable.</p>

                    ) : (

                        <div style={{ overflowX: "auto" }}>

                            <table style={{ width: "100%" }}>

                                <thead>

                                    <tr>

                                        <th>Nurse</th>
                                        <th>Qualification</th>
                                        <th>Registration</th>
                                        <th>Assignments</th>
                                        <th>Status</th>
                                        <th>Actions</th>

                                    </tr>

                                </thead>

                                <tbody>

                                    {visibleNurses.length === 0 ? (

                                        <tr>

                                            <td colSpan={6}>
                                                No matching nurses.
                                            </td>

                                        </tr>

                                    ) : visibleNurses.map(nurse => (

                                        <tr key={nurse.id}>

                                            <td>

                                                <strong>
                                                    {nurse.nurseName}
                                                </strong>

                                                <div style={{
                                                    fontSize: "12px",
                                                    color:
                                                        "var(--text-secondary)"
                                                }}>
                                                    {nurse.email}
                                                </div>

                                            </td>

                                            <td>
                                                {nurse.qualification}
                                            </td>

                                            <td>
                                                {nurse.registrationNumber}
                                            </td>

                                            <td>
                                                {nurse.assignedPatients}
                                            </td>

                                            <td>

                                                <span style={{
                                                    padding: "6px 12px",
                                                    borderRadius: "20px",
                                                    fontSize: "12px",
                                                    background:
                                                        nurse.status === "ACTIVE"
                                                            ? "#dcfce7"
                                                            : "#f1f5f9",
                                                    color:
                                                        nurse.status === "ACTIVE"
                                                            ? "#166534"
                                                            : "#475569"
                                                }}>
                                                    {nurse.status}
                                                </span>

                                            </td>

                                            <td>

                                                <div style={{
                                                    display: "flex",
                                                    flexWrap: "wrap",
                                                    gap: "8px"
                                                }}>

                                                    <button
                                                        disabled={saving}
                                                        onClick={() =>
                                                            openEdit(nurse)
                                                        }
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        disabled={
                                                            saving ||
                                                            assignmentLoading
                                                        }
                                                        onClick={() =>
                                                            openAssignments(nurse)
                                                        }
                                                    >
                                                        Assignments
                                                    </button>

                                                    <button
                                                        disabled={
                                                            saving ||
                                                            assignmentLoading
                                                        }
                                                        onClick={() =>
                                                            changeStatus(nurse)
                                                        }
                                                    >
                                                        {nurse.status === "ACTIVE"
                                                            ? "Deactivate"
                                                            : "Activate"}
                                                    </button>

                                                </div>

                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                </section>

                {selectedNurse && !error && (

                    <section style={cardStyle}>

                        <div style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            flexWrap: "wrap",
                            gap: "12px"
                        }}>

                            <h2>
                                Assignments — {selectedNurse.nurseName}
                            </h2>

                            <button
                                disabled={
                                    saving || assignmentLoading
                                }
                                onClick={() => {
                                    setSelectedNurseId(null);
                                    setAssignments([]);
                                    setSelectedMother("");
                                    setAssignmentError("");
                                }}
                            >
                                Close
                            </button>

                        </div>

                        {assignmentLoading ? (

                            <p role="status">
                                Loading assignments...
                            </p>

                        ) : assignmentError ? (

                            <div role="alert">

                                <p>{assignmentError}</p>

                                <button
                                    onClick={() =>
                                        loadAssignments(
                                            selectedNurse.id
                                        )
                                    }
                                >
                                    Try Again
                                </button>

                            </div>

                        ) : (

                            <>

                                {selectedNurse.status === "ACTIVE" ? (

                                    <form
                                        onSubmit={assignPatient}
                                        style={{
                                            background: "var(--bg-main)",
                                            padding: "20px",
                                            borderRadius: "10px",
                                            marginBottom: "24px"
                                        }}
                                    >

                                        <h3 style={{ marginTop: 0 }}>
                                            Assign Patient
                                        </h3>

                                        <label>

                                            Select Enrolled Mother

                                            <select
                                                required
                                                disabled={saving}
                                                value={selectedMother}
                                                onChange={event =>
                                                    setSelectedMother(
                                                        event.target.value
                                                    )
                                                }
                                                style={inputStyle}
                                            >

                                                <option value="">
                                                    Select patient
                                                </option>

                                                {availableMothers.map(mother => (

                                                    <option
                                                        key={mother.id}
                                                        value={String(mother.id)}
                                                    >
                                                        {mother.fullName}
                                                        {" — #"}
                                                        {mother.id}
                                                    </option>

                                                ))}

                                            </select>

                                        </label>

                                        {availableMothers.length === 0 && (

                                            <p>
                                                No additional patients
                                                available for assignment.
                                            </p>

                                        )}

                                        <button
                                            type="submit"
                                            disabled={
                                                saving ||
                                                !selectedMother
                                            }
                                            style={{ marginTop: "16px" }}
                                        >
                                            Assign Patient
                                        </button>

                                    </form>

                                ) : (

                                    <p>
                                        Activate this nurse before
                                        assigning new patients.
                                    </p>

                                )}

                                <h3>Assignment History</h3>

                                <div style={{
                                    overflowX: "auto"
                                }}>

                                    <table style={{ width: "100%" }}>

                                        <thead>

                                            <tr>

                                                <th>Patient</th>
                                                <th>Assigned At</th>
                                                <th>Ended At</th>
                                                <th>Status</th>
                                                <th>Action</th>

                                            </tr>

                                        </thead>

                                        <tbody>

                                            {assignments.length === 0 ? (

                                                <tr>

                                                    <td colSpan={5}>
                                                        No assignments yet.
                                                    </td>

                                                </tr>

                                            ) : assignments.map(item => (

                                                <tr key={item.id}>

                                                    <td>
                                                        {item.motherName}
                                                    </td>

                                                    <td>
                                                        {item.assignedAt
                                                            ? item.assignedAt
                                                                .replace("T", " ")
                                                                .slice(0, 16)
                                                            : "—"}
                                                    </td>

                                                    <td>
                                                        {item.endedAt
                                                            ? item.endedAt
                                                                .replace("T", " ")
                                                                .slice(0, 16)
                                                            : "—"}
                                                    </td>

                                                    <td>{item.status}</td>

                                                    <td>

                                                        {item.status === "ACTIVE" ? (

                                                            <button
                                                                disabled={saving}
                                                                onClick={() =>
                                                                    endAssignment(item)
                                                                }
                                                            >
                                                                End Assignment
                                                            </button>

                                                        ) : "Ended"}

                                                    </td>

                                                </tr>

                                            ))}

                                        </tbody>

                                    </table>

                                </div>

                            </>

                        )}

                    </section>

                )}

            </div>

        </DashboardLayout>
    );
}

export default ClinicNurses;
