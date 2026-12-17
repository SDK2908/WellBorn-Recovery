
import React, {
    useEffect,
    useState,
    useCallback
} from "react";

import DashboardLayout from "../../layouts/DashboardLayout";
import InfoCard from "../../components/InfoCard";

import {
    useParams,
    Link
} from "react-router-dom";

import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip
} from "recharts";

import { apiFetch } from "../../api/api";

import {
    cardStyle,
    gridStyle,
    sortCheckIns,
    getScreeningFlags,
    ScreeningBadge,
    NurseCheckInTable,
    MonitoringNotice
} from "./NurseCheckIns";

function RecoveryTrend({
    title,
    records,
    dataKey,
    color,
    domain,
    unit
}) {

    return (

        <section style={cardStyle}>

            <h3 style={{ marginTop: 0 }}>
                {title}
            </h3>

            {records.length === 0 ? (

                <p>No recorded values available.</p>

            ) : (

                <ResponsiveContainer
                    width="100%"
                    height={250}
                >

                    <LineChart data={records}>

                        <CartesianGrid
                            strokeDasharray="3 3"
                        />

                        <XAxis dataKey="checkInDate" />

                        <YAxis domain={domain} />

                        <Tooltip
                            formatter={value => [
                                `${value}${unit}`,
                                title
                            ]}
                        />

                        <Line
                            type="linear"
                            dataKey={dataKey}
                            stroke={color}
                            strokeWidth={2}
                            dot={true}
                            connectNulls={false}
                        />

                    </LineChart>

                </ResponsiveContainer>

            )}

        </section>
    );
}

function NursePatientDetails() {

    const { id } = useParams();

    const [patient, setPatient] = useState(null);
    const [records, setRecords] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadPatient = useCallback(async () => {

        setLoading(true);
        setError("");
        setPatient(null);
        setRecords([]);

        try {

            if (!/^[1-9]\d*$/.test(id || "")) {

                throw new Error(
                    "Invalid patient ID."
                );
            }

            const [mother, checkIns] =
                await Promise.all([

                    apiFetch(
                        `/nurse/patients/${id}`
                    ),

                    apiFetch(
                        `/nurse/patients/${id}/checkins`
                    )

                ]);

            if (
                !mother ||
                String(mother.id) !== String(id) ||
                !Array.isArray(checkIns)
            ) {

                throw new Error(
                    "Invalid patient response."
                );
            }

            setPatient(mother);

            setRecords(
                sortCheckIns(checkIns)
            );

        } catch (err) {

            setError(
                err.message ||
                "Patient records are unavailable."
            );

        } finally {

            setLoading(false);
        }

    }, [id]);

    useEffect(() => {
        loadPatient();
    }, [loadPatient]);

    const latest = records[0];

    const flags = getScreeningFlags(latest);

    const chartRecords = [...records]
        .reverse()
        .slice(-30);

    return (

        <DashboardLayout>

            <div style={{
                display: "flex",
                flexDirection: "column",
                gap: "24px"
            }}>

                <Link to="/nurse/patients">
                    ← Back to Assigned Patients
                </Link>

                {loading ? (

                    <p role="status">
                        Loading patient records...
                    </p>

                ) : error ? (

                    <section style={cardStyle}>

                        <h2>Patient Unavailable</h2>

                        <p role="alert">{error}</p>

                        <p>
                            Access requires an active
                            patient assignment.
                        </p>

                        <button onClick={loadPatient}>
                            Try Again
                        </button>

                    </section>

                ) : patient && (

                    <>

                        <header style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            flexWrap: "wrap",
                            gap: "16px"
                        }}>

                            <div>

                                <h1>{patient.fullName}</h1>

                                <ScreeningBadge
                                    checkIn={latest}
                                />

                            </div>

                            <button onClick={loadPatient}>
                                Refresh Records
                            </button>

                        </header>

                        <section style={cardStyle}>

                            <h2 style={{ marginTop: 0 }}>
                                Patient Profile
                            </h2>

                            <div style={gridStyle}>

                                {[
                                    ["Patient ID", patient.id],
                                    ["Age", patient.age],
                                    [
                                        "Delivery Date",
                                        patient.deliveryDate
                                    ],
                                    [
                                        "Delivery Type",
                                        patient.deliveryType
                                    ],
                                    [
                                        "Recorded Recovery Status",
                                        patient.recoveryStatus
                                    ],
                                    [
                                        "Assigned Doctor",
                                        patient.doctorName
                                    ]
                                ].map(([label, value]) => (

                                    <div key={label}>

                                        <small style={{
                                            color:
                                                "var(--text-secondary)"
                                        }}>
                                            {label}
                                        </small>

                                        <p>
                                            <strong>
                                                {value ?? "—"}
                                            </strong>
                                        </p>

                                    </div>

                                ))}

                            </div>

                        </section>

                        <MonitoringNotice />

                        <section style={cardStyle}>

                            <h2 style={{ marginTop: 0 }}>
                                Latest Recovery Check-In
                            </h2>

                            {!latest ? (

                                <p>
                                    No recovery check-ins
                                    have been recorded.
                                </p>

                            ) : (

                                <>

                                    <p>
                                        Recorded on: {
                                            latest.checkInDate
                                        }
                                    </p>

                                    <div style={gridStyle}>

                                        {[
                                            [
                                                "Pain Level",
                                                `${latest.painLevel}/10`
                                            ],
                                            [
                                                "Temperature",
                                                `${latest.temperature} °F`
                                            ],
                                            [
                                                "Bleeding",
                                                latest.bleeding
                                            ],
                                            [
                                                "Sleep",
                                                `${latest.sleepHours} hrs`
                                            ],
                                            [
                                                "Mood",
                                                latest.mood
                                            ]
                                        ].map(([title, value]) => (

                                            <InfoCard
                                                key={title}
                                                title={title}
                                                value={value ?? "—"}
                                            />

                                        ))}

                                    </div>

                                    {flags.length > 0 && (

                                        <div style={{
                                            marginTop: "24px",
                                            padding: "16px",
                                            border:
                                                "1px solid #d97706",
                                            borderRadius: "8px"
                                        }}>

                                            <strong>
                                                Screening Concerns
                                            </strong>

                                            <ul>

                                                {flags.map(flag => (

                                                    <li key={flag}>
                                                        {flag}
                                                    </li>

                                                ))}

                                            </ul>

                                            <p>
                                                Review these symptoms
                                                with the assigned
                                                clinical team.
                                            </p>

                                        </div>

                                    )}

                                    <h3>Patient Notes</h3>

                                    <p style={{
                                        whiteSpace: "pre-wrap",
                                        overflowWrap: "anywhere"
                                    }}>
                                        {latest.notes ||
                                            "No notes provided."}
                                    </p>

                                </>

                            )}

                        </section>

                        <h2>Recovery Trends</h2>

                        <p>
                            Showing up to 30 most recent
                            recorded check-ins.
                        </p>

                        <div style={{
                            display: "grid",
                            gridTemplateColumns:
                                "repeat(auto-fit, minmax(280px, 1fr))",
                            gap: "24px"
                        }}>

                            <RecoveryTrend
                                title="Pain Level"
                                records={chartRecords}
                                dataKey="painLevel"
                                color="#dc2626"
                                domain={[0, 10]}
                                unit="/10"
                            />

                            <RecoveryTrend
                                title="Sleep Duration"
                                records={chartRecords}
                                dataKey="sleepHours"
                                color="#3976b5"
                                domain={[0, 24]}
                                unit=" hrs"
                            />

                            <RecoveryTrend
                                title="Temperature"
                                records={chartRecords}
                                dataKey="temperature"
                                color="#d97706"
                                domain={["auto", "auto"]}
                                unit=" °F"
                            />

                        </div>

                        <section style={cardStyle}>

                            <h2 style={{ marginTop: 0 }}>
                                Recovery Check-In History
                            </h2>

                            <NurseCheckInTable
                                records={records}
                                showPatient={false}
                            />

                        </section>

                    </>

                )}

            </div>

        </DashboardLayout>
    );
}

export default NursePatientDetails;
