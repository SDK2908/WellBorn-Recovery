import React, {
    useState,
    useEffect
} from "react";

import DashboardLayout
from "../../layouts/DashboardLayout";

import InfoCard
from "../../components/InfoCard";

import { apiFetch }
from "../../api/api";

function MyReports() {

    const [reportData,
        setReportData] =
        useState(null);

    useEffect(() => {

        loadReports();

    }, []);

    const loadReports =
        async () => {

            try {

                const assessments =
                    await apiFetch(
                        "/assessment/my"
                    );

                const checkIns =
                    await apiFetch(
                        "/checkin/my"
                    );

                const mother =
                    await apiFetch(
                        "/mother/me"
                    );

                setReportData({

                    totalAssessments:
                        assessments.length,

                    totalCheckIns:
                        checkIns.length,

                    recoveryStatus:
                        mother.recoveryStatus

                });

            } catch (error) {

                console.error(
                    "Failed to load reports",
                    error
                );
            }
        };

    return (

        <DashboardLayout>

            <div
                style={{
                    display:
                        "flex",
                    flexDirection:
                        "column",
                    gap: "32px"
                }}
            >

                <div>

                    <h1
                        style={{
                            margin:
                                "0 0 8px 0",
                            color:
                                "var(--text-primary)",
                            fontSize:
                                "24px"
                        }}
                    >
                        My Recovery Reports
                    </h1>

                    <p
                        style={{
                            margin: 0,
                            color:
                                "var(--text-secondary)",
                            fontSize:
                                "15px"
                        }}
                    >
                        An overview of your
                        check-ins,
                        assessments,
                        and overall
                        recovery progress.
                    </p>

                </div>

                {
                    reportData ? (

                        <div
                            style={{
                                display:
                                    "grid",
                                gridTemplateColumns:
                                    "repeat(auto-fit, minmax(200px, 1fr))",
                                gap:
                                    "24px"
                            }}
                        >

                            <InfoCard
                                title="Total Assessments"
                                value={
                                    reportData
                                        .totalAssessments
                                }
                            />

                            <InfoCard
                                title="Days Logged"
                                value={
                                    reportData
                                        .totalCheckIns
                                }
                            />

                            <InfoCard
                                title="Current Status"
                                value={
                                    reportData
                                        .recoveryStatus
                                }
                            />

                        </div>

                    ) : (

                        <p
                            style={{
                                color:
                                    "var(--text-secondary)"
                            }}
                        >
                            Loading report
                            data...
                        </p>
                    )
                }

                {
                    reportData && (

                        <div
                            style={{
                                backgroundColor:
                                    "var(--bg-surface)",
                                border:
                                    "1px solid var(--border-light)",
                                borderRadius:
                                    "12px",
                                padding:
                                    "30px"
                            }}
                        >

                            <h3
                                style={{
                                    marginTop:
                                        0
                                }}
                            >
                                Recovery Summary
                            </h3>

                            <ul
                                style={{
                                    lineHeight:
                                        "2"
                                }}
                            >

                                <li>
                                    Completed{" "}
                                    {
                                        reportData
                                            .totalAssessments
                                    }{" "}
                                    health
                                    assessments.
                                </li>

                                <li>
                                    Logged{" "}
                                    {
                                        reportData
                                            .totalCheckIns
                                    }{" "}
                                    daily
                                    recovery
                                    check-ins.
                                </li>

                                <li>
                                    Current
                                    recovery
                                    status:
                                    {" "}
                                    <strong>
                                        {
                                            reportData
                                                .recoveryStatus
                                        }
                                    </strong>
                                </li>

                                <li>
                                    Continue
                                    submitting
                                    daily
                                    check-ins
                                    to help
                                    your
                                    healthcare
                                    provider
                                    monitor
                                    your
                                    progress.
                                </li>

                            </ul>

                        </div>

                    )
                }

            </div>

        </DashboardLayout>
    );
}

export default MyReports;