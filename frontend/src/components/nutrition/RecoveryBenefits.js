import React from "react";

function RecoveryBenefits({ nutrition }) {
    if (!nutrition) return null;

    const benefits = [
        { icon: "💪", title: "Muscle Recovery", value: getProteinBenefit(nutrition.protein) },
        { icon: "🍼", title: "Breastfeeding", value: getBreastfeedingBenefit(nutrition.calories, nutrition.protein) },
        { icon: "🌿", title: "Digestion", value: getFiberBenefit(nutrition.fiber) },
        { icon: "⚡", title: "Energy", value: getEnergyBenefit(nutrition.calories) },
        { icon: "❤️", title: "Muscle Function", value: getPotassiumBenefit(nutrition.potassium) },
        { icon: "🩹", title: "Healing Support", value: getHealingBenefit(nutrition.protein, nutrition.fiber) }
    ];

    return (
        <div style={styles.container}>
            <h2 style={styles.heading}>Recovery Benefits</h2>
            <p style={styles.subtitle}>How this food contributes to postpartum recovery.</p>
            <div style={styles.grid}>
                {benefits.map((item, index) => (
                    <div key={index} style={styles.card}>
                        <div style={styles.icon}>{item.icon}</div>
                        <h3 style={styles.title}>{item.title}</h3>
                        <p style={styles.text}>{item.value}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

function getProteinBenefit(protein){
    if(protein>=15) return "Excellent protein source for tissue repair and muscle recovery.";
    if(protein>=8) return "Good source of protein to support healing.";
    if(protein>=4) return "Moderate protein. Pair with eggs or milk.";
    return "Low protein content.";
}
function getBreastfeedingBenefit(calories,protein){
    if(calories>=150 && protein>=8) return "Supports breastfeeding energy requirements.";
    if(calories>=80) return "Provides additional energy.";
    return "Consume with other nutritious foods.";
}
function getFiberBenefit(fiber){
    if(fiber>=5) return "Excellent for digestion and constipation relief.";
    if(fiber>=2) return "Good fiber source.";
    return "Low dietary fiber.";
}
function getEnergyBenefit(calories){
    if(calories>=250) return "High energy food.";
    if(calories>=100) return "Provides moderate energy.";
    return "Light snack.";
}
function getPotassiumBenefit(potassium){
    if(potassium>=350) return "Rich in potassium to reduce muscle cramps.";
    if(potassium>=200) return "Moderate potassium.";
    return "Low potassium.";
}
function getHealingBenefit(protein,fiber){
    if(protein>=10 && fiber>=3) return "Supports overall recovery and healing.";
    if(protein>=5) return "Provides nutrients for healing.";
    return "Pair with high-protein foods.";
}

const styles = {
    container: { marginTop: 40, background: "var(--bg-surface)", padding: 32, borderRadius: 12, border: "1px solid var(--border-light)" },
    heading: { color: "var(--text-primary)", marginBottom: 8, fontSize: 20 },
    subtitle: { color: "var(--text-secondary)", marginBottom: 24, fontSize: 15 },
    grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 },
    card: { padding: 20, borderRadius: 12, background: "var(--bg-main)", border: "1px solid var(--border-light)" },
    icon: { fontSize: 24, marginBottom: 12 },
    title: { color: "var(--text-primary)", marginBottom: 8, fontSize: 15, fontWeight: "600" },
    text: { color: "var(--text-secondary)", fontSize: 13, lineHeight: 1.5, margin: 0 }
};

export default RecoveryBenefits;