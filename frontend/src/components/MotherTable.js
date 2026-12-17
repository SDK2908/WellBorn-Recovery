import { useNavigate } from "react-router-dom";

function MotherTable({ mothers }) {

    const navigate = useNavigate();

    const getRecoveryBadge = (status) => {

        let bg = "var(--bg-main)";
        let color = "var(--text-secondary)";

        if (
            status === "Recovered" ||
            status === "Completed"
        ) {

            bg = "var(--status-success-bg)";
            color = "var(--status-success-text)";
        }

        else if (
            status === "Recovering"
        ) {

            bg = "var(--status-warning-bg)";
            color = "var(--status-warning-text)";
        }

        return {
            background: bg,
            color: color
        };
    };

    return (
        <div
            style={{
                overflowX: "auto",
                backgroundColor: "var(--bg-surface)",
                borderRadius: "12px",
                border: "1px solid var(--border-light)"
            }}
        >
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Mother</th>
                        <th>Age</th>
                        <th>Phone</th>
                        <th>Delivery</th>
                        <th>Recovery</th>
                        <th>Actions</th>
                    </tr>
                </thead>

                <tbody>

                    {mothers.length === 0 ? (

                        <tr>
                            <td
                                colSpan="7"
                                style={{
                                    textAlign: "center",
                                    padding: "40px",
                                    color: "var(--text-secondary)"
                                }}
                            >
                                No mothers available.
                            </td>
                        </tr>

                    ) : (

                        mothers.map((mother) => (

                            <tr key={mother.id}>

                                <td>
                                    #{mother.id}
                                </td>

                                <td>
                                    {mother.fullName}
                                </td>

                                <td>
                                    {mother.age}
                                </td>

                                <td>
                                    {mother.phoneNumber}
                                </td>

                                <td>
                                    {mother.deliveryType}
                                </td>

                                <td>

                                    <span
                                        style={{
                                            ...getRecoveryBadge(
                                                mother.recoveryStatus
                                            ),
                                            padding: "6px 12px",
                                            borderRadius: "20px",
                                            fontSize: "12px",
                                            fontWeight: "600"
                                        }}
                                    >
                                        {mother.recoveryStatus}
                                    </span>

                                </td>

                                <td>

                                    <button
                                        onClick={() => {

                                            const role =
                                                localStorage.getItem(
                                                    "role"
                                                );

                                            if (
                                                role === "DOCTOR"
                                            ) {

                                                navigate(
                                                    `/doctor/mothers/${mother.id}`
                                                );
                                            }

                                            if (
                                                role === "CLINIC"
                                            ) {

                                                navigate(
                                                    `/clinic/mothers/${mother.id}`
                                                );
                                            }
                                        }}
                                    >
                                        View Details
                                    </button>

                                </td>

                            </tr>

                        ))

                    )}

                </tbody>
            </table>
        </div>
    );
}

export default MotherTable;