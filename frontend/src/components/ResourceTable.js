function ResourceTable({ resources }) {
  return (
    <div style={{ overflowX: "auto", backgroundColor: "var(--bg-surface)", borderRadius: "12px", border: "1px solid var(--border-light)" }}>
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Title</th>
            <th>Category</th>
            <th>Description</th>
            <th>Link</th>
          </tr>
        </thead>
        <tbody>
          {(!resources || resources.length === 0) ? (
            <tr>
              <td colSpan="5" style={{ textAlign: "center", padding: "40px", color: "var(--text-secondary)" }}>
                No resources available.
              </td>
            </tr>
          ) : (
            resources.map((resource) => (
              <tr key={resource.id}>
                <td style={{ color: "var(--text-secondary)" }}>#{resource.id}</td>
                <td style={{ fontWeight: "500" }}>{resource.title}</td>
                <td>
                  <span style={{
                    backgroundColor: "var(--bg-main)",
                    color: "var(--text-secondary)",
                    padding: "4px 10px",
                    borderRadius: "6px",
                    fontSize: "12px",
                  }}>
                    {resource.category}
                  </span>
                </td>
                <td style={{ color: "var(--text-secondary)", fontSize: "13px" }}>{resource.description}</td>
                <td>
                  <a 
                    href={resource.link} 
                    target="_blank" 
                    rel="noreferrer"
                    style={{ color: "var(--primary-blue)", textDecoration: "none", fontWeight: "500" }}
                  >
                    View Resource
                  </a>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default ResourceTable;