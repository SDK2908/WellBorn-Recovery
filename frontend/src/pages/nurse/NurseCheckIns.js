
import React, {
    useEffect,
    useState,
    useCallback
} from "react";

import DashboardLayout from "../../layouts/DashboardLayout";
import { apiFetch } from "../../api/api";
import { Link } from "react-router-dom";

export const cardStyle = {
    background: "var(--bg-surface)",
    border: "1px solid var(--border-light)",
    borderRadius: "12px",
    padding: "24px",
    minWidth: 0
};

export const gridStyle = {
    display: "grid",
    gridTemplateColumns:
        "repeat(auto-fit, minmax(210px, 1fr))",
    gap: "20px",
    alignItems: "start"
};

export function getScreeningFlags(checkIn) {

    if (!checkIn) return [];

    const flags = [];

    if (checkIn.painLevel >= 8) {
        flags.push("Severe pain");
    }

    if (checkIn.temperature >= 100.4) {
        flags.push("Elevated temperature");
    }

    if (
        String(checkIn.bleeding).toLowerCase()
        === "heavy"
    ) {
        flags.push("Heavy bleeding");
    }

    if (
        checkIn.sleepHours != null &&
        checkIn.sleepHours <= 3
    ) {
        flags.push("Very limited sleep");
    }

    if (
        String(checkIn.mood).toLowerCase()
        === "very low"
    ) {
        flags.push("Very low mood");
    }

    return flags;
}

export function getScreeningStatus(checkIn) {

    if (!checkIn) {

        return {
            label: "No Check-Ins",
            color: "#64748b",
            background: "#f1f5f9"
        };
    }

    const flags = getScreeningFlags(checkIn);

    if (
        flags.includes("Severe pain") ||
        flags.includes("Elevated temperature") ||
        flags.includes("Heavy bleeding")
    ) {

        return {
            label: "Urgent Review",
            color: "#991b1b",
            background: "#fee2e2"
        };
    }

    if (flags.length > 0) {

        return {
            label: "Needs Review",
            color: "#92400e",
            background: "#fef3c7"
        };
    }

    return {
        label: "No Screening Flags",
        color: "#166534",
        background: "#dcfce7"
    };
}

export function sortCheckIns(records) {

    return [...records].sort((a, b) =>

        String(b.checkInDate || "")
            .localeCompare(
                String(a.checkInDate || "")
            )

        || Number(b.id) - Number(a.id)

    );
}

export function latestByMother(records) {

    const result = new Map();

    sortCheckIns(records).forEach(record => {

        const key = String(record.motherId);

        if (!result.has(key)) {
            result.set(key, record);
        }
    });

    return result;
}

export function ScreeningBadge({ checkIn }) {

    const status = getScreeningStatus(checkIn);

    return (

        <span style={{
            display: "inline-block",
            padding: "6px 12px",
            borderRadius: "20px",
            fontSize: "12px",
            fontWeight: 600,
            background: status.background,
            color: status.color
        }}>

            {status.label}

        </span>
    );
}

export function MonitoringNotice() {

    return (

        <section style={cardStyle}>

            <strong>Clinical Monitoring Notice</strong>

            <p>
                Screening flags are based on recorded
                check-in values. They are not diagnoses
                or confirmation that a patient is safe.
            </p>

            <p>
                Urgent symptoms require prompt clinical
                review according to clinic protocols.
                Do not wait for an application notification
                when emergency assessment is needed.
            </p>

            <small style={{
                color: "var(--text-secondary)"
            }}>
                Automated escalation tracking will be
                introduced in the alert management module.
                This application is not continuously monitored.
            </small>

        </section>
    );
}

export function NurseCheckInTable({
    records,
    showPatient = true
}) {

    return (

        <div style={{ overflowX: "auto" }}>

            <table style={{ width: "100%" }}>

                <thead>

                    <tr>

                        {showPatient && <th>Patient</th>}

                        <th>Date</th>
                        <th>Pain</th>
                        <th>Bleeding</th>
                        <th>Sleep</th>
                        <th>Mood</th>
                        <th>Temperature</th>
                        <th>Screening</th>
                        <th>Notes</th>

                    </tr>

                </thead>

                <tbody>

                    {records.length === 0 ? (

                        <tr>

                            <td colSpan={showPatient ? 9 : 8}>
                                No matching check-ins.
                            </td>

                        </tr>

                    ) : records.map(record => (

                        <tr key={record.id}>

                            {showPatient && (

                                <td>

                                    <Link to={
                                        `/nurse/patients/${record.motherId}`
                                    }>

                                        {record.motherName || "Patient"}

                                    </Link>

                                </td>

                            )}

                            <td>
                                {record.checkInDate || "—"}
                            </td>

                            <td>
                                {record.painLevel ?? "—"}/10
                            </td>

                            <td>
                                {record.bleeding || "—"}
                            </td>

                            <td>
                                {record.sleepHours ?? "—"} hrs
                            </td>

                            <td>
                                {record.mood || "—"}
                            </td>

                            <td>
                                {record.temperature ?? "—"} °F
                            </td>

                            <td>

                                <ScreeningBadge
                                    checkIn={record}
                                />

                                {getScreeningFlags(record).map(
                                    flag => (

                                        <div
                                            key={flag}
                                            style={{
                                                fontSize: "12px",
                                                marginTop: "6px"
                                            }}
                                        >
                                            {flag}
                                        </div>

                                    )
                                )}

                            </td>

                            <td style={{
                                minWidth: "150px",
                                whiteSpace: "pre-wrap",
                                overflowWrap: "anywhere"
                            }}>
                                {record.notes || "—"}
                            </td>

                        </tr>

                    ))}

                </tbody>

            </table>

        </div>
    );
}

function NurseCheckIns() {

    const [records, setRecords] = useState([]);
    const [patients, setPatients] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [patientFilter, setPatientFilter] =
        useState("");

    const [flagFilter, setFlagFilter] =
        useState("ALL");

    const [latestOnly, setLatestOnly] =
        useState(true);

    const loadData = useCallback(async () => {

        setLoading(true);
        setError("");

        try {

            const [checkIns, mothers] =
                await Promise.all([

                    apiFetch("/nurse/checkins"),

                    apiFetch("/nurse/patients")

                ]);

            if (
                !Array.isArray(checkIns) ||
                !Array.isArray(mothers)
            ) {

                throw new Error(
                    "Invalid monitoring data received."
                );
            }

            setRecords(sortCheckIns(checkIns));
            setPatients(mothers);

        } catch (err) {

            setRecords([]);
            setPatients([]);

            setError(
                err.message ||
                "Unable to load recovery check-ins."
            );

        } finally {

            setLoading(false);
        }

    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const source = latestOnly

        ? Array.from(
            latestByMother(records).values()
        )

        : records;

    const visibleRecords = source.filter(record => {

        const patientMatches =
            !patientFilter ||
            String(record.motherId) === patientFilter;

        const status =
            getScreeningStatus(record).label;

        const flagMatches =

            flagFilter === "ALL" ||

            (
                flagFilter === "FLAGGED" &&
                getScreeningFlags(record).length > 0
            ) ||

            (
                flagFilter === "URGENT" &&
                status === "Urgent Review"
            ) ||

            (
                flagFilter === "CLEAR" &&
                status === "No Screening Flags"
            );

        return patientMatches && flagMatches;
    });

    return (

        <DashboardLayout>

            <div style={{
                display: "flex",
                flexDirection: "column",
                gap: "24px"
            }}>

                <header>

                    <h1>Recovery Monitoring</h1>

                    <p>
                        Review recovery check-ins submitted
                        by your assigned patients.
                    </p>

                    <button
                        onClick={loadData}
                        disabled={loading}
                    >
                        Refresh Check-Ins
                    </button>

                </header>

                <MonitoringNotice />

                {loading ? (

                    <p role="status">
                        Loading recovery records...
                    </p>

                ) : error ? (

                    <section style={cardStyle}>

                        <p role="alert">{error}</p>

                        <button onClick={loadData}>
                            Try Again
                        </button>

                    </section>

                ) : (

                    <section style={cardStyle}>

                        <div style={gridStyle}>

                            <label>

                                Patient

                                <select
                                    value={patientFilter}
                                    onChange={event =>
                                        setPatientFilter(
                                            event.target.value
                                        )
                                    }
                                    style={{
                                        display: "block",
                                        width: "100%",
                                        marginTop: "8px"
                                    }}
                                >

                                    <option value="">
                                        All Assigned Patients
                                    </option>

                                    {patients.map(patient => (

                                        <option
                                            key={patient.id}
                                            value={String(patient.id)}
                                        >
                                            {patient.fullName}
                                        </option>

                                    ))}

                                </select>

                            </label>

                            <label>

                                Screening Status

                                <select
                                    value={flagFilter}
                                    onChange={event =>
                                        setFlagFilter(
                                            event.target.value
                                        )
                                    }
                                    style={{
                                        display: "block",
                                        width: "100%",
                                        marginTop: "8px"
                                    }}
                                >

                                    <option value="ALL">
                                        All Records
                                    </option>

                                    <option value="FLAGGED">
                                        Any Screening Flag
                                    </option>

                                    <option value="URGENT">
                                        Urgent Review
                                    </option>

                                    <option value="CLEAR">
                                        No Screening Flags
                                    </option>

                                </select>

                            </label>

                            <label style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px"
                            }}>

                                <input
                                    type="checkbox"
                                    checked={latestOnly}
                                    onChange={event =>
                                        setLatestOnly(
                                            event.target.checked
                                        )
                                    }
                                />

                                Latest check-in per patient

                            </label>

                        </div>

                        <p>
                            Showing {visibleRecords.length}
                            {" "}record(s).
                        </p>

                        <NurseCheckInTable
                            records={visibleRecords}
                        />

                    </section>

                )}

            </div>

        </DashboardLayout>
    );
}

export default NurseCheckIns;
