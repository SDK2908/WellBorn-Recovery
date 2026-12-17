import React from "react";

function RecoveryScore({ nutrition }) {
    if (!nutrition) return null;
    const score = calculateScore(nutrition);

    return (
        <div style={styles.card}>
            <h2 style={styles.heading}>Recovery Score</h2>
            <div style={{ ...styles.circle, borderColor: getColor(score), color: getColor(score) }}>
                <span style={styles.score}>{score}</span>
            </div>
            <h3 style={{ color: getColor(score), marginTop: 24, fontSize: 18 }}>{getStatus(score)}</h3>
            <p style={styles.description}>{getDescription(score)}</p>
        </div>
    );
}

function calculateScore(food){
    let score = 50;
    if(food.protein >= 15) score += 20; else if(food.protein >= 8) score += 15; else if(food.protein >= 4) score += 8;
    if(food.fiber >= 5) score += 10; else if(food.fiber >= 2) score += 5;
    if(food.potassium >= 350) score += 10;
    if(food.fat <= 10) score += 5;
    if(food.calories >= 80 && food.calories <= 350) score += 5;
    return Math.min(score, 100);
}

function getColor(score){
    if(score >= 90) return "var(--status-success-text)";
    if(score >= 75) return "var(--status-warning-text)";
    return "var(--status-danger-text)";
}
function getStatus(score){
    if(score >= 90) return "Excellent";
    if(score >= 75) return "Good";
    return "Needs Improvement";
}
function getDescription(score){
    if(score >= 90) return "Excellent food for postpartum recovery and breastfeeding.";
    if(score >= 75) return "Healthy choice with several recovery benefits.";
    return "Can be included in moderation. Pair with other nutrient-rich foods.";
}

const styles = {
    card: { background: "var(--bg-surface)", padding: 40, borderRadius: 12, border: "1px solid var(--border-light)", textAlign: "center", marginTop: 32 },
    heading: { color: "var(--text-primary)", fontSize: 20, margin: "0 0 24px 0" },
    circle: { width: 120, height: 120, borderRadius: "50%", margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "center", border: "4px solid" },
    score: { fontSize: 40, fontWeight: "bold" },
    description: { marginTop: 16, lineHeight: 1.6, color: "var(--text-secondary)", fontSize: 14 }
};

export default RecoveryScore;