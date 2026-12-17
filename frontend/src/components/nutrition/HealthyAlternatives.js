import React from "react";

function HealthyAlternatives({ nutrition }) {
    if (!nutrition) return null;
    const alternatives = getAlternatives(nutrition.foodName);

    return (
        <div style={styles.container}>
            <h2 style={styles.heading}>Healthy Alternatives & Pairings</h2>
            <p style={styles.subtitle}>Similar foods that can complement your recovery diet.</p>
            <div style={styles.grid}>
                {alternatives.map((food, index) => (
                    <div key={index} style={styles.card}>
                        <div style={styles.emoji}>{food.icon}</div>
                        <h3 style={styles.food}>{food.name}</h3>
                        <p style={styles.reason}>{food.reason}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

function getAlternatives(foodName) {
    const food = foodName.toLowerCase();
    if(food.includes("banana")) return [{icon:"🥭", name:"Mango", reason:"Rich in Vitamin C and energy."}, {icon:"🥑", name:"Avocado", reason:"Healthy fats for recovery."}, {icon:"🍠", name:"Sweet Potato", reason:"Excellent source of fiber and Vitamin A."}];
    if(food.includes("milk")) return [{icon:"🧀", name:"Cheese", reason:"High calcium food."}, {icon:"🥛", name:"Greek Yogurt", reason:"Protein and probiotics."}, {icon:"🥜", name:"Almonds", reason:"Healthy fats and calcium."}];
    if(food.includes("egg")) return [{icon:"🍗", name:"Chicken Breast", reason:"Excellent lean protein."}, {icon:"🐟", name:"Salmon", reason:"Omega-3 fatty acids."}, {icon:"🫘", name:"Beans", reason:"Protein and fiber."}];
    if(food.includes("spinach")) return [{icon:"🥦", name:"Broccoli", reason:"Rich in calcium and Vitamin C."}, {icon:"🥬", name:"Kale", reason:"Iron-rich leafy vegetable."}, {icon:"🍊", name:"Orange", reason:"Vitamin C improves iron absorption."}];
    return [{icon:"🍎", name:"Apple", reason:"Healthy snack rich in fiber."}, {icon:"🥜", name:"Almonds", reason:"Healthy fats and protein."}, {icon:"🥣", name:"Oats", reason:"Supports energy and digestion."}];
}

const styles = {
    container: { marginTop: 40, background: "var(--bg-surface)", padding: 32, borderRadius: 12, border: "1px solid var(--border-light)" },
    heading: { color: "var(--text-primary)", marginBottom: 8, fontSize: 20 },
    subtitle: { color: "var(--text-secondary)", marginBottom: 24, fontSize: 15 },
    grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 20 },
    card: { background: "var(--bg-main)", padding: 20, borderRadius: 12, textAlign: "center", border: "1px solid var(--border-light)" },
    emoji: { fontSize: 32, marginBottom: 12 },
    food: { color: "var(--text-primary)", marginBottom: 8, fontSize: 16, fontWeight: "600" },
    reason: { color: "var(--text-secondary)", fontSize: 13, lineHeight: 1.5 }
};

export default HealthyAlternatives;