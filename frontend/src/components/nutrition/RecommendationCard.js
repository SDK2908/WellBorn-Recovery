import React from "react";

function RecommendationCard({ nutrition }) {
    if (!nutrition) return null;
    const tips = getExtraTips(nutrition);

    return (
        <div style={styles.container}>
            <h2 style={styles.heading}>WellBorn Recommendation</h2>
            <div style={styles.recommendationBox}>
                <p style={styles.recommendation}>{nutrition.recommendation}</p>
            </div>
            
            <h2 style={styles.heading}>Healthy Tips</h2>
            <div style={styles.grid}>
                {tips.map((tip, index) => (
                    <div key={index} style={styles.tipCard}>
                        <div style={styles.icon}>{tip.icon}</div>
                        <div>
                            <h4 style={styles.title}>{tip.title}</h4>
                            <p style={styles.text}>{tip.text}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function getExtraTips(food) {
    const tips = [];
    if(food.protein < 8) tips.push({ icon:"🥚", title:"Increase Protein", text:"Pair this food with eggs, milk, chicken or legumes for better healing." });
    if(food.fiber < 3) tips.push({ icon:"🥬", title:"Add More Fiber", text:"Include vegetables, fruits and oats to improve digestion." });
    if(food.potassium >= 300) tips.push({ icon:"🍌", title:"Great Potassium Source", text:"Helps reduce muscle cramps and supports muscle function." });
    if(food.calories < 120) tips.push({ icon:"🥛", title:"Light Snack", text:"Consume with milk, yogurt or nuts for a balanced snack." });
    if(food.fat <= 5) tips.push({ icon:"🥑", title:"Healthy Fat", text:"Add avocado or nuts for healthy fats needed during recovery." });
    tips.push({ icon:"💧", title:"Stay Hydrated", text:"Drink enough water throughout the day to aid recovery and breastfeeding." });
    return tips;
}

const styles = {
    container: { marginTop: 40, background: "var(--bg-surface)", padding: 32, borderRadius: 12, border: "1px solid var(--border-light)" },
    heading: { color: "var(--text-primary)", marginBottom: 16, fontSize: 20 },
    recommendationBox: { background: "var(--pastel-blue)", borderLeft: "4px solid var(--primary-blue)", padding: 20, borderRadius: 8, marginBottom: 40 },
    recommendation: { color: "var(--text-primary)", fontSize: 15, lineHeight: 1.6, margin: 0 },
    grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 },
    tipCard: { display: "flex", gap: 16, padding: 20, borderRadius: 12, background: "var(--bg-main)", border: "1px solid var(--border-light)", alignItems: "flex-start" },
    icon: { fontSize: 24 },
    title: { margin: "0 0 4px 0", color: "var(--text-primary)", fontSize: 15, fontWeight: "600" },
    text: { margin: 0, color: "var(--text-secondary)", lineHeight: 1.5, fontSize: 13 }
};

export default RecommendationCard;