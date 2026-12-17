import React, {
    useEffect,
    useState
} from "react";

import { apiFetch }
from "../api/api";

function RecoverySnapshot() {

    const [checkIn,
        setCheckIn] =
        useState(null);

    useEffect(() => {

        loadSnapshot();

    }, []);

    const loadSnapshot =
        async () => {

            try {

                const data =
                    await apiFetch(
                        "/checkin/my"
                    );

                if (
                    data.length > 0
                ) {

                    setCheckIn(
                        data[
                            data.length - 1
                        ]
                    );
                }

            } catch (error) {

                console.error(
                    error
                );
            }
        };

    return (

        <div
            style={{
                background:
                    "var(--bg-surface)",

                border:
                    "1px solid var(--border-light)",

                borderRadius:
                    "12px",

                padding:
                    "30px"
            }}
        >

            <h2
                style={{
                    marginTop: 0
                }}
            >
                Latest Recovery Snapshot
            </h2>

            <p
                style={{
                    color:
                        "var(--text-secondary)"
                }}
            >
                Your most recent self-reported
                recovery information.
            </p>

            {

                !checkIn ? (

                    <p>
                        No recovery data
                        available.
                    </p>

                ) : (

                    <>

                        <div
                            style={{
                                display:
                                    "grid",

                                gridTemplateColumns:
                                    "repeat(auto-fit,minmax(180px,1fr))",

                                gap:
                                    "20px",

                                marginTop:
                                    "24px"
                            }}
                        >

                            <div>

                                <h4>
                                    Pain Level
                                </h4>

                                <p>
                                    {
                                        checkIn.painLevel
                                    }
                                    /10
                                </p>

                            </div>

                            <div>

                                <h4>
                                    Sleep
                                </h4>

                                <p>
                                    {
                                        checkIn.sleepHours
                                    }
                                    hrs
                                </p>

                            </div>

                            <div>

                                <h4>
                                    Mood
                                </h4>

                                <p>
                                    {
                                        checkIn.mood
                                    }
                                </p>

                            </div>

                            <div>

                                <h4>
                                    Temperature
                                </h4>

                                <p>
                                    {
                                        checkIn.temperature
                                    }
                                    °F
                                </p>

                            </div>

                            <div>

                                <h4>
                                    Bleeding
                                </h4>

                                <p>
                                    {
                                        checkIn.bleeding
                                    }
                                </p>

                            </div>

                            <div>

                                <h4>
                                    Last Updated
                                </h4>

                                <p>
                                    {
                                        checkIn.checkInDate
                                    }
                                </p>

                            </div>

                        </div>

                        <div
                            style={{
                                marginTop:
                                    "32px"
                            }}
                        >

                            <h3>
                                Suggested Next
                                Steps
                            </h3>

                            <ul
                                style={{
                                    lineHeight:
                                        "2"
                                }}
                            >

                                <li>
                                    Complete your
                                    next daily
                                    check-in.
                                </li>

                                <li>
                                    Review your
                                    current care
                                    plan.
                                </li>

                                <li>
                                    Attend all
                                    scheduled
                                    appointments.
                                </li>

                                <li>
                                    Maintain a
                                    balanced diet
                                    and stay
                                    hydrated.
                                </li>

                                <li>
                                    Contact your
                                    healthcare
                                    provider if
                                    symptoms
                                    worsen.
                                </li>

                            </ul>

                        </div>

                        <div
                            style={{
                                marginTop:
                                    "24px",

                                background:
                                    "#F8FAFC",

                                border:
                                    "1px solid var(--border-light)",

                                padding:
                                    "16px",

                                borderRadius:
                                    "8px",

                                color:
                                    "var(--text-secondary)",

                                lineHeight:
                                    "1.6",

                                fontSize:
                                    "14px"
                            }}
                        >

                            <strong>
                                Disclaimer:
                            </strong>

                            <br />

                            WellBorn provides
                            educational and
                            tracking support.
                            It should not be
                            used as a substitute
                            for professional
                            medical advice or
                            emergency care.

                        </div>

                    </>

                )

            }

        </div>

    );
}

export default RecoverySnapshot;