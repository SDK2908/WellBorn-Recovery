
import React, { useEffect, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import AppointmentTable, {
    getAppointmentDate,
    isUpcomingAppointment,
    isOpenAppointment
} from "../../components/AppointmentTable";
import InfoCard from "../../components/InfoCard";
import { apiFetch } from "../../api/api";

const cardStyle = {
    background: "var(--bg-surface)",
    border: "1px solid var(--border-light)",
    borderRadius: "12px",
    padding: "24px"
};

function MyAppointments() {

    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showHistory, setShowHistory] = useState(false);

    const loadAppointments = async () => {

        setLoading(true);
        setError("");

        try {

            const data = await apiFetch(
                "/appointment/my"
            );

            setAppointments(
                Array.isArray(data) ? data : []
            );

        } catch (err) {

            setError(
                err.message || "Unable to load appointments."
            );

        } finally {

            setLoading(false);
        }
    };

    useEffect(() => {
        loadAppointments();
    }, []);

    const upcoming = appointments
        .filter(isUpcomingAppointment)
        .sort((a, b) =>
            getAppointmentDate(a).getTime() -
            getAppointmentDate(b).getTime()
        );

    const pastOpen = appointments.filter(appointment =>
        isOpenAppointment(appointment) &&
        !isUpcomingAppointment(appointment)
    );

    const history = appointments
        .filter(appointment =>
            !isOpenAppointment(appointment)
        )
        .sort((a, b) =>
            (getAppointmentDate(b)?.getTime() || 0) -
            (getAppointmentDate(a)?.getTime() || 0)
        );

    const nextAppointment = upcoming[0];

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

                        <h1>My Appointments</h1>

                        <p style={{
                            color: "var(--text-secondary)"
                        }}>
                            View your upcoming consultations
                            and previous appointments.
                        </p>

                    </div>

                    <button
                        onClick={loadAppointments}
                        disabled={loading}
                    >
                        {loading
                            ? "Loading..."
                            : "Refresh Appointments"}
                    </button>

                </header>

                {loading ? (

                    <p role="status">
                        Loading your appointments...
                    </p>

                ) : error ? (

                    <div role="alert" style={cardStyle}>

                        <p style={{ color: "#b91c1c" }}>
                            {error}
                        </p>

                        <button onClick={loadAppointments}>
                            Try Again
                        </button>

                    </div>

                ) : (

                    <>

                        <div style={{
                            display: "grid",
                            gridTemplateColumns:
                                "repeat(auto-fit, minmax(180px, 1fr))",
                            gap: "20px",
                            alignItems: "start"
                        }}>

                            <InfoCard
                                title="Upcoming Appointments"
                                value={upcoming.length}
                            />

                            <InfoCard
                                title="Completed Visits"
                                value={
                                    appointments.filter(
                                        appointment =>
                                            String(
                                                appointment.status || ""
                                            ).toLowerCase() === "completed"
                                    ).length
                                }
                            />

                            <InfoCard
                                title="Next Appointment"
                                value={
                                    nextAppointment?.appointmentDate ||
                                    "Not scheduled"
                                }
                            />

                        </div>

                        {nextAppointment && (

                            <section style={cardStyle}>

                                <h2 style={{ marginTop: 0 }}>
                                    Your Next Appointment
                                </h2>

                                <div style={{
                                    display: "grid",
                                    gridTemplateColumns:
                                        "repeat(auto-fit, minmax(180px, 1fr))",
                                    gap: "16px"
                                }}>

                                    {[
                                        [
                                            "Doctor",
                                            nextAppointment.doctorReference?.doctorName ||
                                            nextAppointment.doctor?.doctorName ||
                                            "Contact clinic"
                                        ],
                                        [
                                            "Date",
                                            nextAppointment.appointmentDate
                                        ],
                                        [
                                            "Time",
                                            nextAppointment.appointmentTime
                                        ],
                                        [
                                            "Consultation Type",
                                            nextAppointment.appointmentType
                                        ],
                                        [
                                            "Status",
                                            nextAppointment.status
                                        ]
                                    ].map(([label, value]) => (

                                        <div key={label}>

                                            <small style={{
                                                color: "var(--text-secondary)"
                                            }}>
                                                {label}
                                            </small>

                                            <p style={{
                                                fontWeight: "600"
                                            }}>
                                                {value || "—"}
                                            </p>

                                        </div>

                                    ))}

                                </div>

                                {nextAppointment.notes && (

                                    <div style={{
                                        background: "var(--bg-main)",
                                        padding: "16px",
                                        borderRadius: "8px"
                                    }}>

                                        <strong>Appointment Notes</strong>

                                        <p style={{
                                            whiteSpace: "pre-wrap",
                                            overflowWrap: "anywhere"
                                        }}>
                                            {nextAppointment.notes}
                                        </p>

                                    </div>

                                )}

                            </section>

                        )}

                        <section style={cardStyle}>

                            <h2 style={{ marginTop: 0 }}>
                                Upcoming Appointments
                            </h2>

                            <AppointmentTable
                                appointments={upcoming}
                                role="MOTHER"
                                showNotes={true}
                            />

                        </section>

                        {pastOpen.length > 0 && (

                            <section style={cardStyle}>

                                <h2 style={{ marginTop: 0 }}>
                                    Past Appointments Awaiting Update
                                </h2>

                                <p>
                                    These appointments have passed
                                    their scheduled time or have
                                    incomplete scheduling information.
                                    Contact your clinic if their
                                    status needs correction.
                                </p>

                                <AppointmentTable
                                    appointments={pastOpen}
                                    role="MOTHER"
                                    showNotes={true}
                                />

                            </section>

                        )}

                        <section style={cardStyle}>

                            <div style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                flexWrap: "wrap",
                                gap: "12px"
                            }}>

                                <h2 style={{ margin: 0 }}>
                                    Appointment History ({history.length})
                                </h2>

                                <button
                                    aria-expanded={showHistory}
                                    onClick={() =>
                                        setShowHistory(
                                            previous => !previous
                                        )
                                    }
                                >
                                    {showHistory
                                        ? "Hide History"
                                        : "View History"}
                                </button>

                            </div>

                            {showHistory && (

                                <div style={{
                                    marginTop: "20px"
                                }}>

                                    <AppointmentTable
                                        appointments={history}
                                        role="MOTHER"
                                        showNotes={true}
                                    />

                                </div>

                            )}

                        </section>

                        <section style={cardStyle}>

                            <h3 style={{ marginTop: 0 }}>
                                Need to Reschedule?
                            </h3>

                            <p>
                                Contact your clinic or assigned
                                doctor to request appointment
                                changes or cancellations.
                            </p>

                            <p>
                                Do not wait for a scheduled
                                appointment if you experience
                                urgent postpartum symptoms.
                                Seek appropriate medical care.
                            </p>

                        </section>

                    </>

                )}

            </div>

        </DashboardLayout>

    );
}

export default MyAppointments;
