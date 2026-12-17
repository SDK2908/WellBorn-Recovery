import React, {
    useEffect,
    useState
} from "react";

import { apiFetch }
from "../api/api";

function PersonalizedTips() {

    const [tips,
        setTips] =
        useState([]);

    useEffect(() => {

        loadTips();

    }, []);

    const loadTips =
        async () => {

            try {

                const checkIns =
                    await apiFetch(
                        "/checkin/my"
                    );

                const appointments =
                    await apiFetch(
                        "/appointment/my"
                    );

                const generatedTips =
                    [];

                const latestCheckIn =
                    checkIns.length > 0
                        ? checkIns[
                            checkIns.length - 1
                        ]
                        : null;

                if (
                    latestCheckIn
                ) {

                    if (
                        latestCheckIn.painLevel >= 8
                    ) {

                        generatedTips.push(
                            {
                                severity:
                                    "HIGH",
                                text:
                                    "Your recent pain levels are high. Please contact your healthcare provider."
                            }
                        );
                    }

                    if (
                        latestCheckIn.temperature >=
                        100.4
                    ) {

                        generatedTips.push(
                            {
                                severity:
                                    "HIGH",
                                text:
                                    "A fever has been detected. Monitor your symptoms and seek medical advice if needed."
                            }
                        );
                    }

                    if (
                        latestCheckIn.bleeding ===
                        "Heavy"
                    ) {

                        generatedTips.push(
                            {
                                severity:
                                    "HIGH",
                                text:
                                    "Heavy bleeding has been reported. Seek medical attention if it continues."
                            }
                        );
                    }

                    if (
                        latestCheckIn.sleepHours <= 4
                    ) {

                        generatedTips.push(
                            {
                                severity:
                                    "MEDIUM",
                                text:
                                    "You reported limited sleep. Prioritize rest to support healing."
                            }
                        );
                    }

                    if (
                        latestCheckIn.mood ===
                        "Very Low"
                    ) {

                        generatedTips.push(
                            {
                                severity:
                                    "MEDIUM",
                                text:
                                    "Your recent mood check indicates you may need additional emotional support."
                            }
                        );
                    }
                }

                if (
                    appointments.length === 0
                ) {

                    generatedTips.push(
                        {
                            severity:
                                "LOW",
                            text:
                                "You currently have no upcoming appointments scheduled."
                        }
                    );
                }

                if (
                    generatedTips.length === 0
                ) {

                    generatedTips.push(
                        {
                            severity:
                                "LOW",
                            text:
                                "Your recovery appears to be progressing well. Keep up the great work."
                        }
                    );

                    generatedTips.push(
                        {
                            severity:
                                "LOW",
                            text:
                                "Continue completing your daily recovery check-ins."
                        }
                    );

                    generatedTips.push(
                        {
                            severity:
                                "LOW",
                            text:
                                "Maintain a balanced diet and stay hydrated."
                        }
                    );
                }

                setTips(
                    generatedTips
                );

            } catch (error) {

                console.error(
                    "Failed to load tips",
                    error
                );

            }
        };

    const getColor =
        (severity) => {

            if (
                severity ===
                "HIGH"
            ) {

                return {
                    background:
                        "#FEE2E2",
                    color:
                        "#B91C1C"
                };
            }

            if (
                severity ===
                "MEDIUM"
            ) {

                return {
                    background:
                        "#FEF3C7",
                    color:
                        "#B45309"
                };
            }

            return {
                background:
                    "#DCFCE7",
                color:
                    "#15803D"
            };
        };

    return (

        <div
            style={{
                background:
                    "var(--bg-surface)",

                padding:
                    "30px",

                borderRadius:
                    "12px",

                border:
                    "1px solid var(--border-light)"
            }}
        >

            <h2
                style={{
                    marginTop: 0
                }}
            >
                Personalized Recovery Tips
            </h2>

            <div
                style={{
                    display:
                        "flex",

                    flexDirection:
                        "column",

                    gap:
                        "16px"
                }}
            >

                {tips.map(
                    (
                        tip,
                        index
                    ) => {

                        const colors =
                            getColor(
                                tip.severity
                            );

                        return (

                            <div
                                key={
                                    index
                                }

                                style={{
                                    background:
                                        colors.background,

                                    color:
                                        colors.color,

                                    padding:
                                        "18px",

                                    borderRadius:
                                        "10px"
                                }}
                            >

                                <strong>
                                    {
                                        tip.severity
                                    }
                                </strong>

                                <p
                                    style={{
                                        margin:
                                            "10px 0 0 0",

                                        lineHeight:
                                            "1.7"
                                    }}
                                >
                                    {
                                        tip.text
                                    }
                                </p>

                            </div>
                        );
                    }
                )}

            </div>

        </div>
    );
}

export default PersonalizedTips;