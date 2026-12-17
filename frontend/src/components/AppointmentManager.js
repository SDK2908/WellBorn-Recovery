
import React, { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { apiFetch } from "../api/api";
import InfoCard from "./InfoCard";
import AppointmentTable, {
    isOpenAppointment,
    getAppointmentDate,
    isUpcomingAppointment
} from "./AppointmentTable";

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

function today() {
    const date = new Date();

    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0")
    ].join("-");
}

function emptyForm(motherId = "", doctorId = "") {
    return {
        motherId,
        doctorId,
        appointmentDate: today(),
        appointmentTime: "",
        appointmentType: "Follow-up",
        notes: ""
    };
}

function AppointmentManager({ role }) {

    const isClinic = role === "CLINIC";

    const [searchParams] = useSearchParams();

    const requestedMother =
        searchParams.get("motherId") || "";

    const [appointments, setAppointments] = useState([]);
    const [mothers, setMothers] = useState([]);
    const [doctors, setDoctors] = useState([]);

    const [form, setForm] = useState(
        () => emptyForm(requestedMother)
    );

    const [editing, setEditing] = useState(null);
    const [showForm, setShowForm] = useState(
        Boolean(requestedMother)
    );

    const [patientFilter, setPatientFilter] =
        useState(requestedMother);

    const [view, setView] = useState("upcoming");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [formError, setFormError] = useState("");
    const [success, setSuccess] = useState("");

    const loadData = useCallback(async () => {

        setLoading(true);
        setError("");

        try {

            const [appointmentData, motherData, doctorData] =
                await Promise.all([
                    apiFetch(
                        isClinic
                            ? "/appointment/clinic"
                            : "/appointment/doctor"
                    ),
                    apiFetch(
                        isClinic
                            ? "/clinic/mothers"
                            : "/mother/my"
                    ),
                    apiFetch(
                        isClinic
                            ? "/clinic/doctors"
                            : "/doctor/me"
                    )
                ]);

            setAppointments(
                Array.isArray(appointmentData)
                    ? appointmentData
                    : []
            );

            setMothers(
                Array.isArray(motherData)
                    ? motherData
                    : []
            );

            setDoctors(
                isClinic
                    ? Array.isArray(doctorData)
                        ? doctorData
                        : []
                    : doctorData?.id
                        ? [doctorData]
                        : []
            );

        } catch (err) {

            setError(
                err.message || "Unable to load appointments."
            );

        } finally {

            setLoading(false);
        }

    }, [isClinic]);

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

        setEditing(null);

        setForm(
            emptyForm(
                patientFilter,
                isClinic
                    ? ""
                    : String(doctors[0]?.id || "")
            )
        );

        setFormError("");
        setSuccess("");
        setShowForm(true);
    };

    const startEdit = appointment => {

        setEditing(appointment);

        setForm({
            motherId: String(
                appointment.mother?.id || ""
            ),
            doctorId: String(
                appointment.doctorReference?.id ||
                appointment.doctor?.id ||
                ""
            ),
            appointmentDate:
                appointment.appointmentDate || today(),
            appointmentTime:
                String(
                    appointment.appointmentTime || ""
                ).slice(0, 5),
            appointmentType:
                appointment.appointmentType || "",
            notes: appointment.notes || ""
        });

        setFormError("");
        setSuccess("");
        setShowForm(true);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    const saveAppointment = async event => {

        event.preventDefault();

        if (saving) return;

        setFormError("");
        setSuccess("");

        const doctorId = isClinic
            ? form.doctorId
            : String(doctors[0]?.id || "");

        if (!editing) {

            if (!mothers.some(
                mother =>
                    String(mother.id) === form.motherId
            )) {
                setFormError("Select a valid patient.");
                return;
            }

            if (!doctors.some(
                doctor => String(doctor.id) === doctorId
            )) {
                setFormError("Select a valid doctor.");
                return;
            }
        }

        const requestedDate = new Date(
            `${form.appointmentDate}T${form.appointmentTime}`
        );

        if (Number.isNaN(requestedDate.getTime())) {
            setFormError("Enter a valid date and time.");
            return;
        }

        const previousDate = editing
            ? getAppointmentDate(editing)
            : null;

        const changedSchedule =
            !previousDate ||
            Math.floor(previousDate.getTime() / 60000) !==
            Math.floor(requestedDate.getTime() / 60000);

        if (
            changedSchedule &&
            requestedDate.getTime() <= Date.now()
        ) {
            setFormError(
                "Appointment must be scheduled in the future."
            );
            return;
        }

        if (!form.appointmentType.trim()) {
            setFormError("Appointment type is required.");
            return;
        }

        const payload = {
            appointmentDate: form.appointmentDate,
            appointmentTime: form.appointmentTime,
            appointmentType: form.appointmentType.trim(),
            notes: form.notes.trim()
        };

        setSaving(true);

        try {

            await apiFetch(
                editing
                    ? `/appointment/${editing.id}`
                    : `/appointment/${form.motherId}/${doctorId}`,
                {
                    method: editing ? "PUT" : "POST",
                    body: JSON.stringify(payload)
                }
            );

            setSuccess(
                editing
                    ? "Appointment updated successfully."
                    : "Appointment booked successfully."
            );

            setShowForm(false);
            setEditing(null);
            setForm(emptyForm());

            await loadData();

        } catch (err) {

            setFormError(
                err.message || "Unable to save appointment."
            );

        } finally {

            setSaving(false);
        }
    };

    const changeStatus = async (appointment, status) => {

        if (saving) return;

        if (!window.confirm(
            `Mark appointment #${appointment.id} as ${status}?`
        )) {
            return;
        }

        setSaving(true);
        setError("");
        setSuccess("");

        try {

            await apiFetch(
                `/appointment/${appointment.id}/status`,
                {
                    method: "PATCH",
                    body: JSON.stringify({ status })
                }
            );

            if (editing?.id === appointment.id) {
                setEditing(null);
                setShowForm(false);
            }

            setSuccess(
                `Appointment marked as ${status.toLowerCase()}.`
            );

            await loadData();

        } catch (err) {

            setError(
                err.message || "Unable to update appointment."
            );

        } finally {

            setSaving(false);
        }
    };

    const upcoming = appointments.filter(
        isUpcomingAppointment
    );

    const pastOpen = appointments.filter(appointment =>
        isOpenAppointment(appointment) &&
        !isUpcomingAppointment(appointment)
    );

    const closed = appointments.filter(appointment =>
        !isOpenAppointment(appointment)
    );

    const visibleAppointments = appointments.filter(
        appointment => {

            if (
                patientFilter &&
                String(appointment.mother?.id) !== patientFilter
            ) {
                return false;
            }

            switch (view) {

                case "upcoming":
                    return isUpcomingAppointment(appointment);

                case "past":
                    return isOpenAppointment(appointment) &&
                        !isUpcomingAppointment(appointment);

                case "history":
                    return !isOpenAppointment(appointment);

                default:
                    return true;
            }
        }
    );

    const renderActions = appointment => {

        if (!isOpenAppointment(appointment)) {
            return <span>Closed</span>;
        }

        const upcomingAppointment =
            isUpcomingAppointment(appointment);

        const date = getAppointmentDate(appointment);

        const started =
            date && date.getTime() <= Date.now();

        const confirmed =
            String(appointment.status || "")
                .toLowerCase() === "confirmed";

        return (

            <div style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "8px"
            }}>

                <button
                    disabled={saving}
                    onClick={() => startEdit(appointment)}
                >
                    Edit / Reschedule
                </button>

                {upcomingAppointment && !confirmed && (

                    <button
                        disabled={saving}
                        onClick={() =>
                            changeStatus(
                                appointment,
                                "Confirmed"
                            )
                        }
                    >
                        Confirm
                    </button>

                )}

                {!isClinic && started && (

                    <>

                        <button
                            disabled={saving}
                            onClick={() =>
                                changeStatus(
                                    appointment,
                                    "Completed"
                                )
                            }
                        >
                            Complete
                        </button>

                        <button
                            disabled={saving}
                            onClick={() =>
                                changeStatus(
                                    appointment,
                                    "Missed"
                                )
                            }
                        >
                            Mark Missed
                        </button>

                    </>

                )}

                <button
                    disabled={saving}
                    onClick={() =>
                        changeStatus(
                            appointment,
                            "Cancelled"
                        )
                    }
                >
                    Cancel
                </button>

            </div>
        );
    };

    return (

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

                    <h1>
                        {isClinic
                            ? "Facility Appointments"
                            : "Appointments"}
                    </h1>

                    <p style={{
                        color: "var(--text-secondary)"
                    }}>
                        Manage patient consultations and
                        postpartum follow-up visits.
                    </p>

                </div>

                <button
                    disabled={loading || saving || !!error}
                    onClick={startCreate}
                >
                    + Book Appointment
                </button>

            </header>

            {success && (

                <p role="status" style={{
                    color: "#15803d"
                }}>
                    {success}
                </p>

            )}

            {error && (

                <div role="alert" style={cardStyle}>

                    <p style={{ color: "#b91c1c" }}>
                        {error}
                    </p>

                    <button onClick={loadData}>
                        Try Again
                    </button>

                </div>

            )}

            <div style={{
                display: "grid",
                gridTemplateColumns:
                    "repeat(auto-fit, minmax(180px, 1fr))",
                gap: "20px",
                alignItems: "start"
            }}>

                {[
                    ["Total Appointments", appointments.length],
                    ["Upcoming", upcoming.length],
                    ["Past / Needs Review", pastOpen.length],
                    ["Closed", closed.length]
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

            {showForm && !loading && !error && (

                <form
                    onSubmit={saveAppointment}
                    style={cardStyle}
                >

                    <h2 style={{ marginTop: 0 }}>
                        {editing
                            ? "Edit Appointment"
                            : "Book Appointment"}
                    </h2>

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

                                Patient

                                <select
                                    required
                                    disabled={!!editing}
                                    value={form.motherId}
                                    onChange={e =>
                                        updateField(
                                            "motherId",
                                            e.target.value
                                        )
                                    }
                                    style={inputStyle}
                                >

                                    <option value="">
                                        Select patient
                                    </option>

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

                                Doctor

                                <select
                                    required
                                    disabled={!isClinic || !!editing}
                                    value={
                                        isClinic
                                            ? form.doctorId
                                            : String(doctors[0]?.id || "")
                                    }
                                    onChange={e =>
                                        updateField(
                                            "doctorId",
                                            e.target.value
                                        )
                                    }
                                    style={inputStyle}
                                >

                                    <option value="">
                                        Select doctor
                                    </option>

                                    {doctors.map(doctor => (

                                        <option
                                            key={doctor.id}
                                            value={String(doctor.id)}
                                        >
                                            {doctor.doctorName}
                                        </option>

                                    ))}

                                </select>

                            </label>

                            <label>

                                Appointment Date

                                <input
                                    required
                                    type="date"
                                    min={editing ? undefined : today()}
                                    value={form.appointmentDate}
                                    onChange={e =>
                                        updateField(
                                            "appointmentDate",
                                            e.target.value
                                        )
                                    }
                                    style={inputStyle}
                                />

                            </label>

                            <label>

                                Appointment Time

                                <input
                                    required
                                    type="time"
                                    value={form.appointmentTime}
                                    onChange={e =>
                                        updateField(
                                            "appointmentTime",
                                            e.target.value
                                        )
                                    }
                                    style={inputStyle}
                                />

                            </label>

                            <label>

                                Appointment Type

                                <input
                                    required
                                    maxLength={255}
                                    value={form.appointmentType}
                                    onChange={e =>
                                        updateField(
                                            "appointmentType",
                                            e.target.value
                                        )
                                    }
                                    placeholder="e.g. Follow-up"
                                    style={inputStyle}
                                />

                            </label>

                        </div>

                        {isClinic && !editing && (

                            <p>
                                Select the patient's assigned doctor.
                                The backend will verify the assignment.
                            </p>

                        )}

                        <label style={{
                            display: "block",
                            marginTop: "20px"
                        }}>

                            Appointment Notes

                            <textarea
                                rows={4}
                                maxLength={255}
                                value={form.notes}
                                onChange={e =>
                                    updateField(
                                        "notes",
                                        e.target.value
                                    )
                                }
                                style={inputStyle}
                            />

                        </label>

                        <small>
                            {form.notes.length}/255 characters.
                            Notes are visible to the patient.
                        </small>

                        {formError && (

                            <p role="alert" style={{
                                color: "#b91c1c"
                            }}>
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
                                    : editing
                                        ? "Save Changes"
                                        : "Book Appointment"}
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    setShowForm(false);
                                    setEditing(null);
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
                    Appointment Schedule
                </h2>

                <div style={{
                    display: "grid",
                    gridTemplateColumns:
                        "repeat(auto-fit, minmax(200px, 1fr))",
                    gap: "16px",
                    marginBottom: "24px"
                }}>

                    <label>

                        Filter by Patient

                        <select
                            value={patientFilter}
                            onChange={e =>
                                setPatientFilter(e.target.value)
                            }
                            style={inputStyle}
                        >

                            <option value="">
                                All patients
                            </option>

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

                        Appointment View

                        <select
                            value={view}
                            onChange={e =>
                                setView(e.target.value)
                            }
                            style={inputStyle}
                        >

                            <option value="upcoming">
                                Upcoming
                            </option>

                            <option value="past">
                                Past / Needs Review
                            </option>

                            <option value="history">
                                Closed History
                            </option>

                            <option value="all">
                                All Appointments
                            </option>

                        </select>

                    </label>

                </div>

                {loading ? (

                    <p role="status">
                        Loading appointments...
                    </p>

                ) : error ? (

                    <p>Appointment records unavailable.</p>

                ) : (

                    <AppointmentTable
                        appointments={visibleAppointments}
                        role={role}
                        showNotes={true}
                        renderActions={renderActions}
                    />

                )}

            </section>

        </div>
    );
}

export default AppointmentManager;
