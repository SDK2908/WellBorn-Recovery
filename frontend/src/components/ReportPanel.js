
import React from "react";
import InfoCard from "./InfoCard";

import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    PieChart,
    Pie,
    Cell,
    Legend
} from "recharts";

const cardStyle = {
    background: "var(--bg-surface)",
    border: "1px solid var(--border-light)",
    borderRadius: "12px",
    padding: "24px",
    minWidth: 0
};

const colors = [
    "#3976b5",
    "#16a34a",
    "#d97706",
    "#dc2626",
    "#8b5cf6",
    "#64748b"
];

export function normalizeStatus(value) {

    const status = String(value || "")
        .trim()
        .toLowerCase();

    if (status === "canceled") return "cancelled";

    if (status === "booked") return "scheduled";

    if (
        status === "no-show" ||
        status === "no show"
    ) {
        return "missed";
    }

    return status;
}

export function countStatus(records, status) {

    return records.filter(record =>
        normalizeStatus(record.status) === status
    ).length;
}

export function appointmentBreakdown(appointments) {

    const categories = [
        ["Scheduled", "scheduled"],
        ["Confirmed", "confirmed"],
        ["Pending", "pending"],
        ["Completed", "completed"],
        ["Cancelled", "cancelled"],
        ["Missed", "missed"]
    ];

    const result = categories.map(([name, status]) => ({
        name,
        value: countStatus(appointments, status)
    }));

    const counted = result.reduce(
        (sum, item) => sum + item.value,
        0
    );

    if (appointments.length > counted) {

        result.push({
            name: "Other / Unknown",
            value: appointments.length - counted
        });
    }

    return result;
}

export function monthlyActivity(
    records,
    dateField,
    months = 6
) {

    const now = new Date();

    const monthNames = [];

    for (let offset = months - 1; offset >= 0; offset--) {

        const date = new Date(
            now.getFullYear(),
            now.getMonth() - offset,
            1
        );

        const key =
            `${date.getFullYear()}-` +
            String(date.getMonth() + 1).padStart(2, "0");

        monthNames.push({
            key,
            month: date.toLocaleDateString(
                "en-IN",
                {
                    month: "short",
                    year: "2-digit"
                }
            ),
            count: 0
        });
    }

    records.forEach(record => {

        const date = String(
            record[dateField] || ""
        );

        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return;
        }

        const matchingMonth = monthNames.find(
            item => item.key === date.slice(0, 7)
        );

        if (matchingMonth) {
            matchingMonth.count++;
        }
    });

    return monthNames;
}

export function ReportBarChart({
    title,
    data,
    description
}) {

    const hasData = data.some(
        item => item.count > 0
    );

    return (

        <section style={cardStyle}>

            <h3 style={{ marginTop: 0 }}>
                {title}
            </h3>

            {description && (
                <p style={{
                    color: "var(--text-secondary)",
                    fontSize: "13px"
                }}>
                    {description}
                </p>
            )}

            {!hasData ? (

                <p>No records in this reporting period.</p>

            ) : (

                <ResponsiveContainer
                    width="100%"
                    height={280}
                >

                    <BarChart data={data}>

                        <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                        />

                        <XAxis dataKey="month" />

                        <YAxis allowDecimals={false} />

                        <Tooltip />

                        <Bar
                            dataKey="count"
                            name="Records"
                            fill="#3976b5"
                            radius={[6, 6, 0, 0]}
                        />

                    </BarChart>

                </ResponsiveContainer>

            )}

        </section>
    );
}

export function ReportPieChart({ title, data }) {

    const visibleData = data.filter(
        item => item.value > 0
    );

    return (

        <section style={cardStyle}>

            <h3 style={{ marginTop: 0 }}>
                {title}
            </h3>

            {visibleData.length === 0 ? (

                <p>No records available.</p>

            ) : (

                <ResponsiveContainer
                    width="100%"
                    height={300}
                >

                    <PieChart>

                        <Pie
                            data={visibleData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="45%"
                            innerRadius={55}
                            outerRadius={90}
                            paddingAngle={3}
                        >

                            {visibleData.map((item, index) => (

                                <Cell
                                    key={item.name}
                                    fill={
                                        colors[index % colors.length]
                                    }
                                />

                            ))}

                        </Pie>

                        <Tooltip />

                        <Legend />

                    </PieChart>

                </ResponsiveContainer>

            )}

            <div style={{
                display: "flex",
                flexDirection: "column",
                gap: "10px"
            }}>

                {data.map(item => (

                    <div
                        key={item.name}
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            gap: "12px"
                        }}
                    >

                        <span>{item.name}</span>

                        <strong>{item.value}</strong>

                    </div>

                ))}

            </div>

        </section>
    );
}

function ReportPanel({
    title,
    description,
    loading,
    error,
    onRefresh,
    updatedAt,
    metrics = [],
    children
}) {

    return (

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
                gap: "16px"
            }}>

                <div>

                    <h1>{title}</h1>

                    <p style={{
                        color: "var(--text-secondary)"
                    }}>
                        {description}
                    </p>

                    {updatedAt && !error && !loading && (

                        <small style={{
                            color: "var(--text-secondary)"
                        }}>
                            Last refreshed: {
                                updatedAt.toLocaleString("en-IN")
                            }
                        </small>

                    )}

                </div>

                <button
                    onClick={onRefresh}
                    disabled={loading}
                >
                    {loading
                        ? "Loading..."
                        : "Refresh Report"}
                </button>

            </header>

            {loading ? (

                <section style={cardStyle}>

                    <p role="status">
                        Generating report from available records...
                    </p>

                </section>

            ) : error ? (

                <section style={cardStyle} role="alert">

                    <h3>Report Unavailable</h3>

                    <p style={{ color: "#b91c1c" }}>
                        {error}
                    </p>

                    <button onClick={onRefresh}>
                        Try Again
                    </button>

                </section>

            ) : (

                <>

                    <div style={{
                        display: "grid",
                        gridTemplateColumns:
                            "repeat(auto-fit, minmax(190px, 1fr))",
                        gap: "20px",
                        alignItems: "start"
                    }}>

                        {metrics.map(([label, value]) => (

                            <InfoCard
                                key={label}
                                title={label}
                                value={value}
                            />

                        ))}

                    </div>

                    {children}

                    <section style={cardStyle}>

                        <h3 style={{ marginTop: 0 }}>
                            About This Report
                        </h3>

                        <p>
                            Statistics reflect records accessible
                            to your account at the time of refresh.
                        </p>

                        <p>
                            Record counts do not independently
                            establish clinical recovery outcomes,
                            treatment effectiveness or patient safety.
                        </p>

                    </section>

                </>

            )}

        </div>
    );
}

export default ReportPanel;
