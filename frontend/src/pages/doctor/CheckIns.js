import React, { useState, useEffect } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import InfoCard from "../../components/InfoCard";
import { apiFetch } from "../../api/api";

function CheckIns() {

    const [checkIns, setCheckIns] = useState([]);

    useEffect(() => {
        loadCheckIns();
    }, []);

    const loadCheckIns = async () => {
        try {

            const data =
                await apiFetch(
                    "/checkin/doctor"
                );

            setCheckIns(data);

        } catch (error) {
            console.error(error);
        }
    };

    const isRedFlag = (checkIn) => {

        return (
            checkIn.painLevel >= 8 ||
            checkIn.temperature >= 100.4 ||
            checkIn.sleepHours <= 3 ||
            checkIn.bleeding === "Heavy" ||
            checkIn.mood === "Very Low"
        );
    };

    const totalAlerts =
        checkIns.filter(isRedFlag).length;

    return (
        <DashboardLayout>

            <div
                style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "32px"
                }}
            >

                <div>

                    <h1
                        style={{
                            margin: "0 0 8px 0"
                        }}
                    >
                        Daily Check Ins
                    </h1>

                    <p
                        style={{
                            margin: 0,
                            color:
                                "var(--text-secondary)"
                        }}
                    >
                        Monitor patient recovery
                        progress and identify
                        high-risk mothers.
                    </p>

                </div>

                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns:
                            "repeat(auto-fit,minmax(220px,1fr))",
                        gap: "20px"
                    }}
                >
                    <InfoCard
                        title="Total Check Ins"
                        value={checkIns.length}
                    />

                    <InfoCard
                        title="Red Flag Alerts"
                        value={totalAlerts}
                    />
                </div>

                <div
                    style={{
                        overflowX: "auto",
                        background:
                            "var(--bg-surface)",
                        borderRadius: "12px",
                        border:
                            "1px solid var(--border-light)"
                    }}
                >

                    <table>

                        <thead>
                        <tr>
                            <th>ID</th>
                            <th>Mother</th>
                            <th>Date</th>
                            <th>Pain</th>
                            <th>Bleeding</th>
                            <th>Sleep</th>
                            <th>Mood</th>
                            <th>Temperature</th>
                            <th>Status</th>
                        </tr>
                        </thead>

                        <tbody>

                        {checkIns.length === 0 ? (

                            <tr>
                                <td
                                    colSpan="9"
                                    style={{
                                        textAlign:
                                            "center",
                                        padding:
                                            "40px",
                                        color:
                                            "var(--text-secondary)"
                                    }}
                                >
                                    No patient check-ins
                                    available.
                                </td>
                            </tr>

                        ) : (

                            checkIns.map(
                                (checkIn) => (

                                    <tr
                                        key={
                                            checkIn.id
                                        }
                                    >

                                        <td>
                                            #
                                            {
                                                checkIn.id
                                            }
                                        </td>

                                        <td
                                            style={{
                                                fontWeight:
                                                    "600"
                                            }}
                                        >
                                            {
                                                checkIn
                                                    .mother
                                                    ?.fullName
                                            }
                                        </td>

                                        <td>
                                            {
                                                checkIn.checkInDate
                                            }
                                        </td>

                                        <td>
                                            {
                                                checkIn.painLevel
                                            }
                                            /10
                                        </td>

                                        <td>
                                            {
                                                checkIn.bleeding
                                            }
                                        </td>

                                        <td>
                                            {
                                                checkIn.sleepHours
                                            }{" "}
                                            hrs
                                        </td>

                                        <td>
                                            {
                                                checkIn.mood
                                            }
                                        </td>

                                        <td>
                                            {
                                                checkIn.temperature
                                            }
                                            °F
                                        </td>

                                        <td>

                                            <span
                                                style={{
                                                    backgroundColor:
                                                        isRedFlag(
                                                            checkIn
                                                        )
                                                            ? "var(--status-danger-bg)"
                                                            : "var(--status-success-bg)",

                                                    color:
                                                        isRedFlag(
                                                            checkIn
                                                        )
                                                            ? "var(--status-danger-text)"
                                                            : "var(--status-success-text)",

                                                    padding:
                                                        "6px 12px",

                                                    borderRadius:
                                                        "20px",

                                                    fontSize:
                                                        "12px",

                                                    fontWeight:
                                                        "600"
                                                }}
                                            >
                                                {isRedFlag(
                                                    checkIn
                                                )
                                                    ? "RED FLAG"
                                                    : "NORMAL"}
                                            </span>

                                        </td>

                                    </tr>
                                )
                            )
                        )}

                        </tbody>

                    </table>

                </div>

            </div>

        </DashboardLayout>
    );
}

export default CheckIns;