
import React, { useEffect, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { apiFetch } from "../../api/api";

const cardStyle = {
    background: "var(--bg-surface)",
    border: "1px solid var(--border-light)",
    borderRadius: "12px",
    padding: "24px"
};

const instructionFields = [
    ["exercisePlan", "Exercise Plan"],
    ["nutritionPlan", "Nutrition Plan"],
    ["medicationPlan", "Medication Guidance"],
    ["lifestyleRecommendations", "Lifestyle Recommendations"]
];

function getStatus(plan) {
    return String(plan.status || "")
        .trim()
        .toLowerCase();
}

function CarePlanCard({ plan }) {

    const status = getStatus(plan);

    const active = status === "active";

    const completed = status === "completed";

    return (

        <article style={cardStyle}>

            <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "12px"
            }}>

                <h2 style={{ margin: 0 }}>
                    {plan.planTitle || "Recovery Care Plan"}
                </h2>

                <span style={{
                    background: active
                        ? "#dbeafe"
                        : completed
                            ? "#dcfce7"
                            : "#f3f4f6",
                    color: active
                        ? "#1d4ed8"
                        : completed
                            ? "#166534"
                            : "#374151",
                    padding: "6px 14px",
                    borderRadius: "20px",
                    fontWeight: "600"
                }}>
                    {plan.status || "Unknown"}
                </span>

            </div>

            {!active && (

                <p style={{
                    background: "var(--bg-main)",
                    padding: "12px",
                    borderRadius: "8px"
                }}>
                    This is a historical or inactive care plan.
                    Confirm your current instructions with
                    your healthcare provider.
                </p>

            )}

            <div style={{
                display: "grid",
                gridTemplateColumns:
                    "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "20px",
                marginTop: "24px"
            }}>

                {instructionFields.map(([key, label]) => (

                    <section
                        key={key}
                        style={{
                            background: "var(--bg-main)",
                            borderRadius: "8px",
                            padding: "16px"
                        }}
                    >

                        <h3 style={{ marginTop: 0 }}>
                            {label}
                        </h3>

                        <p style={{
                            whiteSpace: "pre-wrap",
                            overflowWrap: "anywhere",
                            lineHeight: "1.6"
                        }}>
                            {plan[key] ||
                                "No instructions recorded."}
                        </p>

                    </section>

                ))}

            </div>

            <div style={{
                background: "var(--bg-main)",
                borderRadius: "8px",
                padding: "16px",
                marginTop: "20px"
            }}>

                <strong>
                    {active
                        ? "Next Follow-Up"
                        : "Recorded Follow-Up Date"}
                </strong>

                <p style={{ marginBottom: 0 }}>
                    {plan.nextFollowUpDate ||
                        "Not scheduled"}
                </p>

                {active && (
                    <small>
                        Check My Appointments for confirmed
                        appointment details.
                    </small>
                )}

            </div>

        </article>
    );
}

function MyCarePlans() {

    const [carePlans, setCarePlans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showHistory, setShowHistory] = useState(false);

    const loadCarePlans = async () => {

        setLoading(true);
        setError("");

        try {

            const data = await apiFetch("/careplan/my");

            setCarePlans(
                Array.isArray(data) ? data : []
            );

        } catch (err) {

            setError(
                err.message || "Unable to load care plans."
            );

        } finally {

            setLoading(false);
        }
    };

    useEffect(() => {
        loadCarePlans();
    }, []);

    const activePlans = carePlans.filter(
        plan => getStatus(plan) === "active"
    );

    const history = carePlans.filter(
        plan => getStatus(plan) !== "active"
    );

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

                        <h1>My Care Plans</h1>

                        <p style={{
                            color: "var(--text-secondary)"
                        }}>
                            View your personalized postpartum
                            recovery instructions.
                        </p>

                    </div>

                    <button
                        onClick={loadCarePlans}
                        disabled={loading}
                    >
                        {loading ? "Loading..." : "Refresh Plans"}
                    </button>

                </header>

                <section style={cardStyle}>

                    <h3 style={{ marginTop: 0 }}>
                        Your Recovery Journey
                    </h3>

                    <p>
                        Follow the current instructions provided
                        by your healthcare professional.
                        Contact your provider if instructions
                        are unclear or your symptoms change.
                    </p>

                    <p>
                        Do not start, stop or change medication
                        doses based solely on this page.
                        Refer to your current prescription
                        and confirm discrepancies with your
                        healthcare provider.
                    </p>

                </section>

                {loading ? (

                    <p role="status">Loading your care plans...</p>

                ) : error ? (

                    <div role="alert" style={cardStyle}>

                        <p style={{ color: "#b91c1c" }}>
                            {error}
                        </p>

                        <button onClick={loadCarePlans}>
                            Try Again
                        </button>

                    </div>

                ) : (

                    <>

                        <h2>
                            Active Care Plans ({activePlans.length})
                        </h2>

                        {activePlans.length === 0 ? (

                            <div style={cardStyle}>

                                <h3>No Active Care Plans</h3>

                                <p>
                                    No active recovery plan is
                                    currently available in your
                                    account. Contact your care team
                                    if you are expecting one.
                                </p>

                            </div>

                        ) : (

                            activePlans.map(plan => (

                                <CarePlanCard
                                    key={plan.id}
                                    plan={plan}
                                />

                            ))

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
                                    Care Plan History ({history.length})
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
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: "16px",
                                    marginTop: "20px"
                                }}>

                                    {history.length === 0 ? (

                                        <p>No historical care plans.</p>

                                    ) : (

                                        history.map(plan => (

                                            <CarePlanCard
                                                key={plan.id}
                                                plan={plan}
                                            />

                                        ))

                                    )}

                                </div>

                            )}

                        </section>

                    </>

                )}

            </div>

        </DashboardLayout>
    );
}

export default MyCarePlans;
