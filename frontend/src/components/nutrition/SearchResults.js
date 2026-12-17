import React from "react";

function SearchResults({ foods, onAnalyze }) {
    if (!foods || foods.length === 0) return null;

    return (
        <div style={styles.container}>
            <h2 style={styles.heading}>Search Results</h2>
            <p style={styles.subHeading}>Select a food to analyze its nutritional values and postpartum recovery benefits.</p>
            
            <div style={styles.grid}>
                {foods.map((food) => (
                    <div key={food.fdcId} style={styles.card}>
                        <div>
                            <h3 style={styles.foodName}>{food.foodName}</h3>
                            <p style={styles.id}>USDA ID: {food.fdcId}</p>
                            <div style={styles.tipBox}>
                                <strong style={{color: "var(--primary-blue)", fontSize: 13}}>Recovery Tip</strong>
                                <p style={styles.tip}>Nutritional analysis helps determine whether this food supports postpartum recovery and breastfeeding.</p>
                            </div>
                        </div>
                        <button style={styles.button} onClick={() => onAnalyze(food.fdcId)}>
                            Analyze Nutrition
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}

const styles = {
    container: { marginTop: 32 },
    heading: { color: "var(--text-primary)", marginBottom: 8, fontSize: 20 },
    subHeading: { color: "var(--text-secondary)", marginBottom: 24, fontSize: 15 },
    grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20 },
    card: { background: "var(--bg-surface)", borderRadius: 12, padding: 24, border: "1px solid var(--border-light)", display: "flex", flexDirection: "column", justifyContent: "space-between" },
    foodName: { color: "var(--text-primary)", margin: "0 0 4px 0", fontSize: 18 },
    id: { color: "var(--text-secondary)", fontSize: 13, margin: "0 0 20px 0" },
    tipBox: { background: "var(--pastel-blue)", borderLeft: "3px solid var(--primary-blue)", padding: 12, borderRadius: 6, marginBottom: 24 },
    tip: { marginTop: 6, lineHeight: 1.5, color: "var(--text-primary)", fontSize: 13, margin: 0 },
    button: { background: "var(--bg-main)", color: "var(--primary-blue)", border: "1px solid var(--border-light)", padding: "10px", borderRadius: 8, cursor: "pointer", fontWeight: "600", fontSize: 14, width: "100%", transition: "all 0.2s" }
};

export default SearchResults;