
import React from "react";
import { useNavigate } from "react-router-dom";

export function getAppointmentDate(appointment) {

    if (
        !appointment?.appointmentDate ||
        !appointment?.appointmentTime
    ) {
        return null;
    }

    const date = new Date(
        `${appointment.appointmentDate}T${appointment.appointmentTime}`
    );

    return Number.isNaN(date.getTime())
        ? null
        : date;
}

export function isOpenAppointment(appointment) {

    const status = String(
        appointment?.status || ""
    ).trim().toLowerCase();

    return [
        "scheduled",
        "confirmed",
        "pending",
        "booked"
    ].includes(status);
}

export function isUpcomingAppointment(appointment) {

    const date = getAppointmentDate(appointment);

    return Boolean(
        date &&
        isOpenAppointment(appointment) &&
        date.getTime() >= Date.now()
    );
}

function getStatusStyle(status) {

    switch (
        String(status || "").trim().toLowerCase()
    ) {

        case "completed":
            return {
                background: "#dcfce7",
                color: "#166534"
            };

        case "cancelled":
        case "canceled":
            return {
                background: "#fee2e2",
                color: "#991b1b"
            };

        case "missed":
        case "no-show":
            return {
                background: "#fef3c7",
                color: "#92400e"
            };

        case "confirmed":
            return {
                background: "#e0e7ff",
                color: "#3730a3"
            };

        default:
            return {
                background: "#dbeafe",
                color: "#1d4ed8"
            };
    }
}

function AppointmentTable({
    appointments = [],
    role = localStorage.getItem("role"),
    showNotes = false,
    renderActions
}) {

    const navigate = useNavigate();

    const showPatient =
        role === "DOCTOR" || role === "CLINIC";

    const showDoctor =
        role === "MOTHER" ||
        role === "CLINIC" ||
        role === "FAMILY";

    const showActions =
        Boolean(renderActions) || showPatient;

    const records = Array.isArray(appointments)
        ? appointments
        : [];

    const columnCount =
        5 +
        Number(showPatient) +
        Number(showDoctor) +
        Number(showNotes) +
        Number(showActions);

    return (

        <div style={{
            overflowX: "auto",
            background: "var(--bg-surface)",
            borderRadius: "12px",
            border: "1px solid var(--border-light)"
        }}>

            <table style={{ width: "100%" }}>

                <thead>

                    <tr>

                        <th>ID</th>

                        {showPatient && <th>Patient</th>}

                        {showDoctor && <th>Doctor</th>}

                        <th>Date</th>
                        <th>Time</th>
                        <th>Type</th>
                        <th>Status</th>

                        {showNotes && <th>Notes</th>}

                        {showActions && <th>Actions</th>}

                    </tr>

                </thead>

                <tbody>

                    {records.length === 0 ? (

                        <tr>

                            <td
                                colSpan={columnCount}
                                style={{
                                    textAlign: "center",
                                    padding: "32px",
                                    color: "var(--text-secondary)"
                                }}
                            >
                                No appointments in this view.
                            </td>

                        </tr>

                    ) : (

                        records.map(appointment => (

                            <tr key={appointment.id}>

                                <td>#{appointment.id}</td>

                                {showPatient && (

                                    <td>
                                        {appointment.mother?.fullName ||
                                            "Unavailable"}
                                    </td>

                                )}

                                {showDoctor && (

                                    <td>
                                        {appointment.doctorReference?.doctorName ||
                                            appointment.doctor?.doctorName ||
                                            "Unavailable"}
                                    </td>

                                )}

                                <td>
                                    {appointment.appointmentDate || "—"}
                                </td>

                                <td>
                                    {String(
                                        appointment.appointmentTime || "—"
                                    ).slice(0, 5)}
                                </td>

                                <td>
                                    {appointment.appointmentType || "—"}
                                </td>

                                <td>

                                    <span style={{
                                        ...getStatusStyle(
                                            appointment.status
                                        ),
                                        padding: "6px 12px",
                                        borderRadius: "20px",
                                        fontSize: "12px",
                                        fontWeight: "600",
                                        display: "inline-block"
                                    }}>
                                        {appointment.status || "Unknown"}
                                    </span>

                                </td>

                                {showNotes && (

                                    <td style={{
                                        minWidth: "150px",
                                        maxWidth: "250px",
                                        whiteSpace: "pre-wrap",
                                        overflowWrap: "anywhere"
                                    }}>
                                        {appointment.notes || "—"}
                                    </td>

                                )}

                                {showActions && (

                                    <td>

                                        <div style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            gap: "8px"
                                        }}>

                                            {showPatient &&
                                                appointment.mother?.id && (

                                                <button
                                                    onClick={() =>
                                                        navigate(
                                                            `/${role.toLowerCase()}/mothers/${appointment.mother.id}`
                                                        )
                                                    }
                                                >
                                                    View Patient
                                                </button>

                                            )}

                                            {renderActions &&
                                                renderActions(appointment)}

                                        </div>

                                    </td>

                                )}

                            </tr>

                        ))

                    )}

                </tbody>

            </table>

        </div>
    );
}

export default AppointmentTable;
