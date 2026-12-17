import React from "react";

function NutrientGrid({ nutrition }) {
    if (!nutrition) return null;

    const nutrients = [
        { icon: "🔥", title: "Calories", value: nutrition.calories, unit: "kcal" },
        { icon: "💪", title: "Protein", value: nutrition.protein, unit: "g" },
        { icon: "🍞", title: "Carbs", value: nutrition.carbohydrates, unit: "g" },
        { icon: "🥑", title: "Fat", value: nutrition.fat, unit: "g" },
        { icon: "🥬", title: "Fiber", value: nutrition.fiber, unit: "g" },
        { icon: "⚡", title: "Potassium", value: nutrition.potassium, unit: "mg" }
    ];

    return (
        <div style={styles.container}>
            <h2 style={styles.heading}>Nutrition Facts</h2>
            <div style={styles.grid}>
                {nutrients.map((item) => (
                    <div key={item.title} style={styles.card}>
                        <div style={styles.icon}>{item.icon}</div>
                        <h3 style={styles.value}>{item.value} {item.unit}</h3>
                        <p style={styles.title}>{item.title}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

const styles = {
    container: { marginTop: 32 },
    heading: { color: "var(--text-primary)", marginBottom: 20, fontSize: 20 },
    grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 16 },
    card: { background: "var(--bg-surface)", borderRadius: 12, padding: 20, textAlign: "center", border: "1px solid var(--border-light)" },
    icon: { fontSize: 28, marginBottom: 12 },
    value: { color: "var(--text-primary)", marginBottom: 4, fontSize: 18, fontWeight: "700" },
    title: { color: "var(--text-secondary)", fontSize: 12, fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.05em" }
};

export default NutrientGrid;