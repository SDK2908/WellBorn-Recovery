import React from "react";

function SearchBar({ query, setQuery, onSearch, loading }) {
    function handleKeyDown(event) {
        if (event.key === "Enter") onSearch();
    }
    
    function clearSearch() {
        setQuery("");
    }

    return (
        <div style={styles.container}>
            <input
                type="text"
                value={query}
                placeholder="Search foods (Banana, Milk, Oats...)"
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                style={styles.input}
            />
            <button style={styles.searchButton} onClick={onSearch} disabled={loading}>
                {loading ? "Searching..." : "Search"}
            </button>
            <button style={styles.clearButton} onClick={clearSearch}>
                Clear
            </button>
        </div>
    );
}

const styles = {
    container: { display: "flex", gap: 12, marginBottom: 32, alignItems: "center", flexWrap: "wrap" },
    input: { flex: 1, minWidth: 280, padding: "12px 16px", borderRadius: 8, border: "1px solid var(--border-light)", fontSize: 14, outline: "none", backgroundColor: "var(--bg-surface)", color: "var(--text-primary)" },
    searchButton: { background: "var(--primary-blue)", color: "white", border: "none", padding: "12px 24px", borderRadius: 8, cursor: "pointer", fontWeight: "600", fontSize: 14 },
    clearButton: { background: "var(--bg-surface)", color: "var(--text-primary)", border: "1px solid var(--border-light)", padding: "12px 20px", borderRadius: 8, cursor: "pointer", fontWeight: "600", fontSize: 14 }
};

export default SearchBar;