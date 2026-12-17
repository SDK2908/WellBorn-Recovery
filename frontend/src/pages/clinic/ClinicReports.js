
import React, {
    useEffect,
    useState,
    useCallback
} from "react";

import DashboardLayout from "../../layouts/DashboardLayout";

import ReportPanel, {
    ReportBarChart,
    ReportPieChart,
    appointmentBreakdown,
    monthlyActivity,
    countStatus,
    normalizeStatus
} from "../../components/ReportPanel";

import {
    isUpcomingAppointment,
    isOpenAppointment
} from "../../components/AppointmentTable";

import { apiFetch } from "../../api/api";

const cardStyle = {
    background: "var(--bg-surface)",
    border: "1px solid var(--border-light)",
    borderRadius: "12px",
    padding: "24px"
};

function requireArray(data, label) {

    if (!Array.isArray(data)) {
        throw new Error(
            `Invalid response received for ${label}.`
        );
    }

    return data;
}

function ClinicReports() {

    const [data, setData] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [updatedAt, setUpdatedAt] = useState(null);

    const loadReports = useCallback(async () => {

        setLoading(true);
        setError("");

        try {

            const [
                doctors,
                mothers,
                appointments
            ] = await Promise.all([

                apiFetch("/clinic/doctors"),

                apiFetch("/clinic/mothers"),

                apiFetch("/appointment/clinic")

            ]);

            setData({

                doctors: requireArray(
                    doctors,
                    "doctors"
                ),

                mothers: requireArray(
                    mothers,
                    "patients"
                ),

                appointments: requireArray(
                    appointments,
                    "appointments"
                )

            });

            setUpdatedAt(new Date());

        } catch (err) {

            setError(
                err.message ||
                "Unable to generate clinic report."
            );

        } finally {

            setLoading(false);
        }

    }, []);

    useEffect(() => {
        loadReports();
    }, [loadReports]);

    const doctors = data?.doctors || [];

    const mothers = data?.mothers || [];

    const appointments = data?.appointments || [];

    const activeDoctors = doctors.filter(
        doctor =>
            normalizeStatus(doctor.status) === "active"
    ).length;

    const upcoming = appointments.filter(
        isUpcomingAppointment
    ).length;

    const completed = countStatus(
        appointments,
        "completed"
    );

    const cancelled = countStatus(
        appointments,
        "cancelled"
    );

    const missed = countStatus(
        appointments,
        "missed"
    );

    const pastOpen = appointments.filter(
        appointment =>
            isOpenAppointment(appointment) &&
            !isUpcomingAppointment(appointment)
    ).length;

    const documentedVisits = completed + missed;

    const attendanceRate = documentedVisits > 0
        ? Math.round(
            completed / documentedVisits * 100
        )
        : null;

    const metrics = [

        ["Registered Doctors", doctors.length],

        ["Active Doctor Profiles", activeDoctors],

        ["Enrolled Mothers", mothers.length],

        ["Total Appointments", appointments.length],

        ["Upcoming Appointments", upcoming],

        ["Completed Visits", completed],

        ["Cancelled Appointments", cancelled],

        ["Appointments Needing Review", pastOpen]

    ];

    const doctorActivity = doctors.map(doctor => {

        const assignedAppointments =
            appointments.filter(appointment =>

                String(
                    appointment.doctorReference?.id ??
                    appointment.doctor?.id ??
                    ""
                ) === String(doctor.id)

            );

        return {

            id: doctor.id,

            name: doctor.doctorName,

            specialization: doctor.specialization,

            status: doctor.status,

            total: assignedAppointments.length,

            upcoming: assignedAppointments.filter(
                isUpcomingAppointment
            ).length,

            completed: countStatus(
                assignedAppointments,
                "completed"
            )

        };
    });

    const knownDoctorIds = new Set(
        doctors.map(doctor => String(doctor.id))
    );

    const unmatchedAppointments = appointments.filter(
        appointment => !knownDoctorIds.has(
            String(
                appointment.doctorReference?.id ??
                appointment.doctor?.id ??
                ""
            )
        )
    ).length;

    return (

        <DashboardLayout>

            <ReportPanel

                title="Clinic Analytics"

                description="Facility-level enrollment, staffing and appointment activity."

                loading={loading}

                error={error}

                updatedAt={updatedAt}

                onRefresh={loadReports}

                metrics={metrics}

            >

                <div style={{
                    display: "grid",
                    gridTemplateColumns:
                        "repeat(auto-fit, minmax(280px, 1fr))",
                    gap: "24px",
                    alignItems: "start"
                }}>

                    <ReportPieChart

                        title="Appointment Status"

                        data={
                            appointmentBreakdown(appointments)
                        }

                    />

                    <ReportBarChart

                        title="Monthly Appointment Schedule"

                        description="Appointments grouped by scheduled date, including closed and cancelled records."

                        data={
                            monthlyActivity(
                                appointments,
                                "appointmentDate"
                            )
                        }

                    />

                </div>

                <section style={cardStyle}>

                    <h2 style={{ marginTop: 0 }}>
                        Doctor Workload Summary
                    </h2>

                    <p style={{
                        color: "var(--text-secondary)"
                    }}>
                        Appointment activity for registered
                        doctors within your facility.
                    </p>

                    <div style={{ overflowX: "auto" }}>

                        <table style={{ width: "100%" }}>

                            <thead>

                                <tr>

                                    <th>Doctor</th>

                                    <th>Specialization</th>

                                    <th>Status</th>

                                    <th>Total Appointments</th>

                                    <th>Upcoming</th>

                                    <th>Completed</th>

                                </tr>

                            </thead>

                            <tbody>

                                {doctorActivity.length === 0 ? (

                                    <tr>

                                        <td colSpan={6}>
                                            No registered doctors.
                                        </td>

                                    </tr>

                                ) : (

                                    doctorActivity.map(doctor => (

                                        <tr key={doctor.id}>

                                            <td>
                                                {doctor.name || "—"}
                                            </td>

                                            <td>
                                                {doctor.specialization || "—"}
                                            </td>

                                            <td>
                                                {doctor.status || "Unknown"}
                                            </td>

                                            <td>{doctor.total}</td>

                                            <td>{doctor.upcoming}</td>

                                            <td>{doctor.completed}</td>

                                        </tr>

                                    ))

                                )}

                            </tbody>

                        </table>

                    </div>

                    {unmatchedAppointments > 0 && (

                        <p>
                            {unmatchedAppointments} appointment
                            records could not be matched to
                            the current doctor list.
                        </p>

                    )}

                </section>

                <section style={cardStyle}>

                    <h2 style={{ marginTop: 0 }}>
                        Appointment Attendance
                    </h2>

                    <div style={{
                        display: "grid",
                        gridTemplateColumns:
                            "repeat(auto-fit, minmax(180px, 1fr))",
                        gap: "20px"
                    }}>

                        <div>

                            <p>Recorded Attendance Rate</p>

                            <h2 style={{
                                color: "var(--primary-blue)"
                            }}>
                                {attendanceRate === null
                                    ? "N/A"
                                    : `${attendanceRate}%`}
                            </h2>

                        </div>

                        <div>

                            <p>Completed Visits</p>

                            <h2>{completed}</h2>

                        </div>

                        <div>

                            <p>Missed Visits</p>

                            <h2>{missed}</h2>

                        </div>

                        <div>

                            <p>Pending Review</p>

                            <h2>{pastOpen}</h2>

                        </div>

                    </div>

                    <p style={{
                        color: "var(--text-secondary)",
                        fontSize: "13px"
                    }}>
                        Attendance rate is calculated using
                        completed visits divided by completed
                        plus missed visits. Cancelled, future
                        and unresolved appointments are excluded.
                    </p>

                </section>

                <section style={cardStyle}>

                    <h3 style={{ marginTop: 0 }}>
                        Clinical Outcome Reporting
                    </h3>

                    <p>
                        Average recovery duration and clinical
                        outcome statistics are not currently
                        measured by the available records.
                    </p>

                    <p>
                        Facility alert statistics will become
                        available after patient-specific alert
                        tracking and escalation are implemented.
                    </p>

                </section>

            </ReportPanel>

        </DashboardLayout>
    );
}

export default ClinicReports;
