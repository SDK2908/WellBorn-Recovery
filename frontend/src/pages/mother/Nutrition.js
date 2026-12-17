
import React, { useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import InfoCard from "../../components/InfoCard";
import { apiFetch } from "../../api/api";

const cardStyle = {
  background: "var(--bg-surface)",
  border: "1px solid var(--border-light)",
  borderRadius: "12px",
  padding: "24px"
};

const inputStyle = {
  padding: "12px",
  borderRadius: "8px",
  border: "1px solid var(--border-light)",
  boxSizing: "border-box"
};

const buttonStyle = {
  background: "var(--primary-blue)",
  color: "white",
  border: "none",
  borderRadius: "8px",
  padding: "12px 20px",
  cursor: "pointer"
};

const popularFoods = [
  ["🍌", "Banana"],
  ["🥛", "Milk"],
  ["🥚", "Egg"],
  ["🥬", "Spinach"],
  ["🥣", "Oats"],
  ["🍗", "Chicken Breast"],
  ["🍠", "Sweet Potato"],
  ["🥜", "Almonds"],
  ["🍚", "Rice"],
  ["🫘", "Lentils"],
  ["🥣", "Yogurt"],
  ["🥕", "Carrot"]
];

function Nutrition() {

  const [query, setQuery] = useState("");
  const [foods, setFoods] = useState([]);
  const [selectedFood, setSelectedFood] = useState(null);
  const [portion, setPortion] = useState("100");

  const [loading, setLoading] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");

  const busy = loading || detailsLoading;

  const searchFoods = async (searchQuery) => {

    const value = searchQuery.trim();

    if (!value || busy) return;

    setQuery(value);
    setLoading(true);
    setError("");
    setFoods([]);
    setSelectedFood(null);
    setSearched(true);

    try {

      const data = await apiFetch("/nutrition/search", {
        method: "POST",
        body: JSON.stringify({ query: value })
      });

      setFoods(Array.isArray(data) ? data : []);

    } catch (err) {

      setError(err.message || "Unable to search foods.");

    } finally {

      setLoading(false);
    }
  };

  const loadFoodDetails = async (fdcId) => {

    if (busy) return;

    setDetailsLoading(true);
    setError("");
    setSelectedFood(null);
    setPortion("100");

    try {

      const data = await apiFetch(`/nutrition/${fdcId}`);

      setSelectedFood(data);

    } catch (err) {

      setError(
        err.message || "Unable to load nutritional information."
      );

    } finally {

      setDetailsLoading(false);
    }
  };

  const validPortion =
    portion !== "" &&
    Number.isFinite(Number(portion)) &&
    Number(portion) > 0 &&
    Number(portion) <= 2000;

  const formatNutrient = (value, unit) => {

    if (
      value == null ||
      !Number.isFinite(Number(value)) ||
      !validPortion
    ) {
      return "N/A";
    }

    const scaled = Number(value) * Number(portion) / 100;

    return `${Number(scaled.toFixed(2))} ${unit}`;
  };

  const nutrients = [
    ["Energy", "calories", "kcal"],
    ["Protein", "protein", "g"],
    ["Carbohydrates", "carbohydrates", "g"],
    ["Total Fat", "fat", "g"],
    ["Dietary Fiber", "fiber", "g"],
    ["Potassium", "potassium", "mg"]
  ];

  return (
    <DashboardLayout>

      <div style={{
        display: "flex",
        flexDirection: "column",
        gap: "28px"
      }}>

        <header>
          <h1>Nutrition Explorer</h1>

          <p style={{ color: "var(--text-secondary)" }}>
            Explore food composition and understand
            nutritional information during postpartum recovery.
          </p>
        </header>

        <section style={cardStyle}>

          <h2 style={{ marginTop: 0 }}>
            Explore Common Foods
          </h2>

          <p style={{ color: "var(--text-secondary)" }}>
            Select a food to search the USDA database.
          </p>

          <div style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(110px, 1fr))",
            gap: "12px"
          }}>

            {popularFoods.map(([emoji, name]) => (

              <button
                key={name}
                type="button"
                disabled={busy}
                onClick={() => searchFoods(name)}
                style={{
                  ...cardStyle,
                  padding: "16px 8px",
                  cursor: busy ? "default" : "pointer",
                  color: "var(--text-primary)"
                }}
              >
                <div style={{ fontSize: "28px" }}>
                  {emoji}
                </div>

                <div style={{ marginTop: "8px" }}>
                  {name}
                </div>
              </button>

            ))}

          </div>
        </section>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            searchFoods(query);
          }}
          style={{
            display: "flex",
            gap: "12px",
            flexWrap: "wrap"
          }}
        >

          <input
            aria-label="Food name"
            placeholder="Search foods, e.g. cooked rice"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            maxLength={100}
            required
            disabled={busy}
            style={{
              ...inputStyle,
              flex: 1,
              minWidth: "180px"
            }}
          />

          <button
            type="submit"
            disabled={busy || !query.trim()}
            style={buttonStyle}
          >
            {loading ? "Searching..." : "Search"}
          </button>

        </form>

        {error && (
          <div
            role="alert"
            style={{
              background: "#fee2e2",
              color: "#991b1b",
              borderRadius: "8px",
              padding: "16px"
            }}
          >
            {error}
          </div>
        )}

        <section style={cardStyle}>

          <h2 style={{ marginTop: 0 }}>
            Search Results
          </h2>

          {loading ? (

            <p role="status">Searching USDA database...</p>

          ) : foods.length === 0 ? (

            <p>
              {error
                ? "Food results are unavailable."
                : searched
                  ? "No matching foods found. Try another search."
                  : "Search for a food to begin."}
            </p>

          ) : (

            <div style={{ overflowX: "auto" }}>

              <table style={{ width: "100%" }}>

                <thead>
                  <tr>
                    <th>Food Name</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>

                  {foods.map((food) => (

                    <tr key={food.fdcId}>

                      <td>{food.foodName}</td>

                      <td>
                        <button
                          disabled={busy}
                          onClick={() =>
                            loadFoodDetails(food.fdcId)
                          }
                        >
                          View Nutrition
                        </button>
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </section>

        {detailsLoading && (
          <p role="status">Loading nutrient information...</p>
        )}

        {selectedFood && (

          <section style={cardStyle}>

            <h2 style={{ marginTop: 0 }}>
              {selectedFood.foodName}
            </h2>

            <p style={{ color: "var(--text-secondary)" }}>
              Source: USDA FoodData Central.
              Original nutrient values are provided per 100 g.
            </p>

            <label>
              Portion size (grams)

              <input
                type="number"
                min="1"
                max="2000"
                step="1"
                value={portion}
                onChange={(e) => setPortion(e.target.value)}
                style={{
                  ...inputStyle,
                  display: "block",
                  marginTop: "8px",
                  width: "160px"
                }}
              />
            </label>

            {!validPortion && (
              <p role="alert" style={{ color: "#b91c1c" }}>
                Enter a portion between 1 and 2000 grams.
              </p>
            )}

            <div style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(160px, 1fr))",
              gap: "16px",
              marginTop: "24px",
              alignItems: "start"
            }}>

              {nutrients.map(([title, key, unit]) => (

                <InfoCard
                  key={key}
                  title={title}
                  value={formatNutrient(
                    selectedFood[key],
                    unit
                  )}
                />

              ))}

            </div>

            <p style={{
              color: "var(--text-secondary)",
              fontSize: "13px"
            }}>
              N/A means the nutrient value is unavailable.
              Calculated portion values are estimates.
            </p>

            <a
              href="https://fdc.nal.usda.gov/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Visit USDA FoodData Central
            </a>

          </section>

        )}

        <section style={cardStyle}>

          <h2 style={{ marginTop: 0 }}>
            Postpartum Nutrition Guidance
          </h2>

          <div style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "20px"
          }}>

            <div>
              <h3>Protein</h3>
              <p>
                Supports normal tissue repair and
                maintenance of body tissues.
              </p>
            </div>

            <div>
              <h3>Fiber</h3>
              <p>
                Supports digestive health and
                regular bowel movements.
              </p>
            </div>

            <div>
              <h3>Balanced Meals</h3>
              <p>
                Include a variety of vegetables, fruits,
                grains and suitable protein sources.
              </p>
            </div>

            <div>
              <h3>Hydration</h3>
              <p>
                Drink fluids regularly and follow any
                individual medical fluid restrictions.
              </p>
            </div>

          </div>

          <p style={{
            fontSize: "14px",
            color: "var(--text-secondary)"
          }}>
            This tool provides general food composition
            information. It does not prescribe a diet,
            calculate individual nutrient requirements,
            or measure postpartum recovery.
            Consult your healthcare provider or dietitian
            about your personal needs.
          </p>

        </section>

      </div>

    </DashboardLayout>
  );
}

export default Nutrition;
