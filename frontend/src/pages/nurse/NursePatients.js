
import React, {
    useEffect,
    useState,
    useCallback
} from "react";

import DashboardLayout from "../../layouts/DashboardLayout";
import { apiFetch } from "../../api/api";
import { Link } from "react-router-dom";

import {
    cardStyle,
    gridStyle,
    latestByMother,
    ScreeningBadge
} from "./NurseCheckIns";

function NursePatients() {

    const [patients, setPatients] = useState([]);
    const [checkIns, setCheckIns] = useState([]);

    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadPatients = useCallback(async () => {

        setLoading(true);
        setError("");

        try {

            const [mothers, records] =
                await Promise.all([

                    apiFetch("/nurse/patients"),

                    apiFetch("/nurse/checkins")

                ]);

            if (
                !Array.isArray(mothers) ||
                !Array.isArray(records)
            ) {

                throw new Error(
                    "Invalid patient response."
                );
            }

            setPatients(mothers);
            setCheckIns(records);

        } catch (err) {

            setPatients([]);
            setCheckIns([]);

            setError(
                err.message ||
                "Unable to load assigned patients."
            );

        } finally {

            setLoading(false);
        }

    }, []);

    useEffect(() => {
        loadPatients();
    }, [loadPatients]);

    const latestRecords = latestByMother(checkIns);

    const visiblePatients = patients.filter(patient => {

        const query = search.trim().toLowerCase();

        return [

            patient.fullName,
            patient.doctorName,
            patient.deliveryType,
            patient.recoveryStatus

        ].some(value =>

            String(value || "")
                .toLowerCase()
                .includes(query)

        );
    });

    return (

        <DashboardLayout>

            <div style={{
                display: "flex",
                flexDirection: "column",
                gap: "24px"
            }}>

                <header>

                    <h1>Assigned Patients</h1>

                    <p>
                        View mothers currently allocated
                        to your nursing account.
                    </p>

                    <button
                        onClick={loadPatients}
                        disabled={loading}
                    >
                        Refresh Patients
                    </button>

                </header>

                {loading ? (

                    <p role="status">
                        Loading assigned patients...
                    </p>

                ) : error ? (

                    <section style={cardStyle}>

                        <p role="alert">{error}</p>

                        <button onClick={loadPatients}>
                            Try Again
                        </button>

                    </section>

                ) : (

                    <>

                        <section style={cardStyle}>

                            <input
                                type="search"
                                aria-label="Search patients"
                                placeholder="Search patients or doctors..."
                                value={search}
                                onChange={event =>
                                    setSearch(event.target.value)
                                }
                                style={{
                                    width: "100%",
                                    maxWidth: "400px",
                                    padding: "12px",
                                    boxSizing: "border-box"
                                }}
                            />

                            <p>
                                Showing {visiblePatients.length}
                                {" of "}
                                {patients.length}
                                {" assigned patients."}
                            </p>

                        </section>

                        {visiblePatients.length === 0 ? (

                            <section style={cardStyle}>

                                <p>
                                    {patients.length === 0

                                        ? "No patients have been assigned to you yet."

                                        : "No patients match your search."}

                                </p>

                            </section>

                        ) : (

                            <div style={gridStyle}>

                                {visiblePatients.map(patient => {

                                    const latest =
                                        latestRecords.get(
                                            String(patient.id)
                                        );

                                    return (

                                        <section
                                            key={patient.id}
                                            style={cardStyle}
                                        >

                                            <h2 style={{
                                                marginTop: 0,
                                                fontSize: "20px"
                                            }}>
                                                {patient.fullName}
                                            </h2>

                                            <ScreeningBadge
                                                checkIn={latest}
                                            />

                                            <p>
                                                Patient ID: {patient.id}
                                            </p>

                                            <p>
                                                Age: {patient.age ?? "—"}
                                            </p>

                                            <p>
                                                Delivery Date: {
                                                    patient.deliveryDate ||
                                                    "—"
                                                }
                                            </p>

                                            <p>
                                                Delivery Type: {
                                                    patient.deliveryType ||
                                                    "—"
                                                }
                                            </p>

                                            <p>
                                                Recorded Recovery Status: {
                                                    patient.recoveryStatus ||
                                                    "—"
                                                }
                                            </p>

                                            <p>
                                                Assigned Doctor: {
                                                    patient.doctorName ||
                                                    "Not available"
                                                }
                                            </p>

                                            <p>
                                                Latest Check-In: {
                                                    latest?.checkInDate ||
                                                    "Not recorded"
                                                }
                                            </p>

                                            <Link to={
                                                `/nurse/patients/${patient.id}`
                                            }>
                                                View Recovery Details
                                            </Link>

                                        </section>

                                    );
                                })}

                            </div>

                        )}

                    </>

                )}

            </div>

        </DashboardLayout>
    );
}

export default NursePatients;
