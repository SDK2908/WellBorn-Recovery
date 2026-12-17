function CarePlanTable({
    carePlans,
    onEdit,
    onDelete,
    onComplete
}) {

    return (

        <div
            style={{
                overflowX: "auto",
                backgroundColor:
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
                    <th>Title</th>
                    <th>Exercise</th>
                    <th>Nutrition</th>
                    <th>Status</th>
                    <th>Follow Up</th>
                    <th>Actions</th>
                </tr>

                </thead>

                <tbody>

                {carePlans.length === 0 ? (

                    <tr>

                        <td
                            colSpan="7"
                            style={{
                                textAlign:
                                    "center",
                                padding:
                                    "40px",
                                color:
                                    "var(--text-secondary)"
                            }}
                        >
                            No Care Plans Found
                        </td>

                    </tr>

                ) : (

                    carePlans.map((plan) => (

                        <tr key={plan.id}>

                            <td>
                                #{plan.id}
                            </td>

                            <td
                                style={{
                                    fontWeight:
                                        "600"
                                }}
                            >
                                {plan.planTitle}
                            </td>

                            <td>
                                {
                                    plan.exercisePlan
                                        ?.substring(
                                            0,
                                            30
                                        )
                                }
                                ...
                            </td>

                            <td>
                                {
                                    plan.nutritionPlan
                                        ?.substring(
                                            0,
                                            30
                                        )
                                }
                                ...
                            </td>

                            <td>

                                <span
                                    style={{
                                        background:
                                            plan.status ===
                                            "COMPLETED"
                                                ? "var(--status-success-bg)"
                                                : "var(--pastel-blue)",

                                        color:
                                            plan.status ===
                                            "COMPLETED"
                                                ? "var(--status-success-text)"
                                                : "var(--primary-blue)",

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
                                    {plan.status}
                                </span>

                            </td>

                            <td>
                                {
                                    plan.nextFollowUpDate
                                }
                            </td>

                            <td>

                                <div
                                    style={{
                                        display:
                                            "flex",
                                        gap:
                                            "8px"
                                    }}
                                >

                                    <button
                                        onClick={() =>
                                            onEdit(
                                                plan
                                            )
                                        }
                                        style={{
                                            background:
                                                "var(--primary-blue)",
                                            color:
                                                "white",
                                            border:
                                                "none",
                                            padding:
                                                "8px 12px",
                                            borderRadius:
                                                "8px",
                                            cursor:
                                                "pointer",
                                            fontWeight:
                                                "600"
                                        }}
                                    >
                                        Edit
                                    </button>

                                    {plan.status !==
                                        "COMPLETED" && (

                                        <button
                                            onClick={() =>
                                                onComplete(
                                                    plan
                                                )
                                            }
                                            style={{
                                                background:
                                                    "var(--status-success-bg)",
                                                color:
                                                    "var(--status-success-text)",
                                                border:
                                                    "none",
                                                padding:
                                                    "8px 12px",
                                                borderRadius:
                                                    "8px",
                                                cursor:
                                                    "pointer",
                                                fontWeight:
                                                    "600"
                                            }}
                                        >
                                            Complete
                                        </button>
                                    )}

                                    <button
                                        onClick={() =>
                                            onDelete(
                                                plan.id
                                            )
                                        }
                                        style={{
                                            background:
                                                "var(--status-danger-bg)",
                                            color:
                                                "var(--status-danger-text)",
                                            border:
                                                "none",
                                            padding:
                                                "8px 12px",
                                            borderRadius:
                                                "8px",
                                            cursor:
                                                "pointer",
                                            fontWeight:
                                                "600"
                                        }}
                                    >
                                        Delete
                                    </button>

                                </div>

                            </td>

                        </tr>
                    ))
                )}

                </tbody>

            </table>

        </div>
    );
}

export default CarePlanTable;