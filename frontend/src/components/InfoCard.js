
import React from "react";

function getAccent(title) {

  const label = String(title || "").toLowerCase();

  if (
    label.includes("critical") ||
    label.includes("escalated") ||
    label.includes("urgent")
  ) {
    return "#b91c1c";
  }

  if (
    label.includes("flag") ||
    label.includes("unresolved") ||
    label.includes("warning") ||
    label.includes("pending") ||
    label.includes("without")
  ) {
    return "#b7791f";
  }

  if (
    label.includes("resolved") ||
    label.includes("completed") ||
    label.includes("active") ||
    label.includes("adherence")
  ) {
    return "#438365";
  }

  if (
    label.includes("mood") ||
    label.includes("care plan") ||
    label.includes("family")
  ) {
    return "#b77b96";
  }

  return "#426b96";
}

function InfoCard({ title, value }) {

  const displayValue = value ?? "—";

  const isText =
    typeof displayValue === "string" &&
    displayValue.length > 12;

  return (

    <div
      className="wb-info-card"
      style={{
        "--card-accent": getAccent(title)
      }}
    >

      <p className="wb-info-label">
        {title}
      </p>

      <h2
        className={
          `wb-info-value ${isText ? "is-text" : ""}`
        }
      >
        {displayValue}
      </h2>

    </div>

  );
}

export default InfoCard;
