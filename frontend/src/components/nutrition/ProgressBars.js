import React from "react";

function PopularFoods({ onSelectFood }) {
    const foods = [
        { emoji: "🍌", name: "Banana" }, { emoji: "🥛", name: "Milk" },
        { emoji: "🥚", name: "Egg" }, { emoji: "🥬", name: "Spinach" },
        { emoji: "🥣", name: "Oats" }, { emoji: "🍗", name: "Chicken Breast" },
        { emoji: "🍠", name: "Sweet Potato" }, { emoji: "🥜", name: "Almonds" }
    ];

    return (
        <div style={styles.container}>
            <h2 style={styles.heading}>Popular Recovery Foods</h2>
            <p style={styles.description}>Commonly recommended for postpartum recovery, tissue healing, and restoring energy.</p>
            <div style={styles.grid}>
                {foods.map((food) => (
                    <button key={food.name} style={styles.foodButton} onClick={() => onSelectFood(food.name)}>
                        <div style={styles.emoji}>{food.emoji}</div>
                        <div style={styles.name}>{food.name}</div>
                    </button>
                ))}
            </div>
        </div>
    );
}

const styles = {
    container: { marginBottom: 40 },
    heading: { color: "var(--text-primary)", marginBottom: 8, fontSize: 20 },
    description: { color: "var(--text-secondary)", marginBottom: 24, fontSize: 15, lineHeight: 1.6 },
    grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 16 },
    foodButton: { background: "var(--bg-surface)", border: "1px solid var(--border-light)", borderRadius: 12, padding: 16, cursor: "pointer", transition: "border-color 0.2s" },
    emoji: { fontSize: 28, marginBottom: 8 },
    name: { color: "var(--text-primary)", fontWeight: "500", fontSize: 13 }
};

export default PopularFoods;