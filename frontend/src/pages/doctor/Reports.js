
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
    countStatus
} from "../../components/ReportPanel";

import {
    isUpcomingAppointment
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

function Reports() {

    const [data, setData] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [updatedAt, setUpdatedAt] = useState(null);

    const loadReports = useCallback(async () => {

        setLoading(true);
        setError("");

        try {

            const [
                mothers,
                appointments,
                assessments,
                checkIns,
                carePlans,
                medications
            ] = await Promise.all([

                apiFetch("/mother/my"),

                apiFetch("/appointment/doctor"),

                apiFetch("/assessment/doctor"),

                apiFetch("/checkin/doctor"),

                apiFetch("/careplan/doctor"),

                apiFetch("/medication/doctor")

            ]);

            setData({

                mothers: requireArray(
                    mothers,
                    "patients"
                ),

                appointments: requireArray(
                    appointments,
                    "appointments"
                ),

                assessments: requireArray(
                    assessments,
                    "assessments"
                ),

                checkIns: requireArray(
                    checkIns,
                    "check-ins"
                ),

                carePlans: requireArray(
                    carePlans,
                    "care plans"
                ),

                medications: requireArray(
                    medications,
                    "medications"
                )

            });

            setUpdatedAt(new Date());

        } catch (err) {

            setError(
                err.message ||
                "Unable to generate doctor report."
            );

        } finally {

            setLoading(false);
        }

    }, []);

    useEffect(() => {
        loadReports();
    }, [loadReports]);

    const mothers = data?.mothers || [];

    const appointments = data?.appointments || [];

    const assessments = data?.assessments || [];

    const checkIns = data?.checkIns || [];

    const carePlans = data?.carePlans || [];

    const medications = data?.medications || [];

    const assignedIds = new Set(
        mothers.map(mother => String(mother.id))
    );

    const patientsWithCheckIns = new Set(

        checkIns
            .map(checkIn =>
                String(
                    checkIn.mother?.id ??
                    checkIn.motherReference?.id ??
                    ""
                )
            )
            .filter(id => assignedIds.has(id))

    );

    const checkInCoverage = mothers.length > 0
        ? Math.round(
            patientsWithCheckIns.size /
            mothers.length * 100
        )
        : null;

    const patientsWithoutCheckIns =
        mothers.length - patientsWithCheckIns.size;

    const upcoming = appointments.filter(
        isUpcomingAppointment
    ).length;

    const completedAppointments = countStatus(
        appointments,
        "completed"
    );

    const activeCarePlans = countStatus(
        carePlans,
        "active"
    );

    const activeMedications = countStatus(
        medications,
        "active"
    );

    const metrics = [

        ["Assigned Patients", mothers.length],

        ["Total Appointments", appointments.length],

        ["Upcoming Appointments", upcoming],

        ["Completed Appointments", completedAppointments],

        ["Clinical Assessments", assessments.length],

        ["Recovery Check-Ins", checkIns.length],

        ["Active Care Plans", activeCarePlans],

        ["Active Prescriptions", activeMedications]

    ];

    return (

        <DashboardLayout>

            <ReportPanel

                title="Doctor Analytics"

                description="Clinical activity and workload for your assigned patients."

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

                    <ReportPieChart

                        title="Patient Check-In Coverage"

                        data={[
                            {
                                name: "Has submitted check-ins",
                                value: patientsWithCheckIns.size
                            },
                            {
                                name: "No recorded check-ins",
                                value: patientsWithoutCheckIns
                            }
                        ]}

                    />

                    <ReportBarChart

                        title="Monthly Recovery Check-Ins"

                        description="Recorded check-ins during the current and previous five calendar months."

                        data={
                            monthlyActivity(
                                checkIns,
                                "checkInDate"
                            )
                        }

                    />

                    <ReportBarChart

                        title="Monthly Clinical Assessments"

                        description="Assessment records grouped by their assessment date."

                        data={
                            monthlyActivity(
                                assessments,
                                "assessmentDate"
                            )
                        }

                    />

                </div>

                <section style={cardStyle}>

                    <h2 style={{ marginTop: 0 }}>
                        Patient Activity Summary
                    </h2>

                    <div style={{
                        display: "grid",
                        gridTemplateColumns:
                            "repeat(auto-fit, minmax(220px, 1fr))",
                        gap: "24px"
                    }}>

                        <div>

                            <p>Check-In Coverage</p>

                            <h2 style={{
                                color: "var(--primary-blue)"
                            }}>
                                {checkInCoverage === null
                                    ? "N/A"
                                    : `${checkInCoverage}%`}
                            </h2>

                            <p>
                                {patientsWithCheckIns.size}
                                {" of "}
                                {mothers.length}
                                {" assigned patients have at least "}
                                one recorded check-in.
                            </p>

                        </div>

                        <div>

                            <p>Patients Without Check-Ins</p>

                            <h2>
                                {patientsWithoutCheckIns}
                            </h2>

                            <p>
                                Review enrollment and check-in
                                participation with your care team.
                            </p>

                        </div>

                        <div>

                            <p>Total Care Plans</p>

                            <h2>{carePlans.length}</h2>

                            <p>
                                {activeCarePlans} active and
                                {" "}
                                {countStatus(
                                    carePlans,
                                    "completed"
                                )}
                                {" "}completed plans.
                            </p>

                        </div>

                    </div>

                    <p style={{
                        color: "var(--text-secondary)",
                        fontSize: "13px"
                    }}>
                        Check-in coverage measures whether a
                        patient has ever submitted a recorded
                        check-in. It is not a daily adherence
                        rate or clinical recovery score.
                    </p>

                </section>

                <section style={cardStyle}>

                    <h3 style={{ marginTop: 0 }}>
                        Clinical Alert Reporting
                    </h3>

                    <p>
                        Alert statistics are not yet available.
                        Patient-specific alert tracking and
                        escalation will be introduced in the
                        dedicated alert management module.
                    </p>

                </section>

            </ReportPanel>

        </DashboardLayout>
    );
}

export default Reports;
