
import { useNavigate } from "react-router-dom";

const statusStyles = {
  Excellent: {
    background: "var(--status-success-bg)",
    color: "var(--status-success-text)"
  },
  Good: {
    background: "var(--pastel-blue)",
    color: "var(--primary-blue)"
  },
  "Needs Attention": {
    background: "var(--status-warning-bg)",
    color: "var(--status-warning-text)"
  },
  Critical: {
    background: "var(--status-danger-bg)",
    color: "var(--status-danger-text)"
  }
};

function AssessmentTable({ assessments = [] }) {

  const navigate = useNavigate();

  const role = localStorage.getItem("role");

  const canViewPatient =
    role === "DOCTOR" || role === "CLINIC";

  return (
    <div style={{
      overflowX: "auto",
      background: "var(--bg-surface)",
      borderRadius: "12px",
      border: "1px solid var(--border-light)"
    }}>

      <table style={{ width: "100%" }}>

        <thead>
          <tr>
            <th>ID</th>
            <th>Mother</th>
            <th>Date</th>
            <th>Physical Recovery</th>
            <th>Mental Wellbeing</th>
            <th>Overall Recovery</th>
            {canViewPatient && <th>Action</th>}
          </tr>
        </thead>

        <tbody>

          {assessments.length === 0 ? (

            <tr>
              <td
                colSpan={canViewPatient ? 7 : 6}
                style={{
                  textAlign: "center",
                  padding: "24px"
                }}
              >
                No assessments available.
              </td>
            </tr>

          ) : (

            assessments.map((assessment) => {

              const mother =
                assessment.motherReference ||
                assessment.mother;

              const status =
                assessment.overallRecovery ||
                "Not recorded";

              const style = statusStyles[status] || {
                background: "var(--bg-main)",
                color: "var(--text-secondary)"
              };

              return (

                <tr key={assessment.id}>

                  <td>#{assessment.id}</td>

                  <td style={{ fontWeight: "600" }}>
                    {mother?.fullName || "Not available"}
                  </td>

                  <td>
                    {assessment.assessmentDate || "—"}
                  </td>

                  <td>
                    {assessment.physicalRecovery || "—"}
                  </td>

                  <td>
                    {assessment.mentalWellbeing || "—"}
                  </td>

                  <td>
                    <span style={{
                      ...style,
                      padding: "6px 12px",
                      borderRadius: "20px",
                      fontSize: "12px",
                      fontWeight: "600"
                    }}>
                      {status}
                    </span>
                  </td>

                  {canViewPatient && (

                    <td>

                      <button
                        disabled={!mother?.id}
                        onClick={() =>
                          navigate(
                            `/${role.toLowerCase()}/mothers/${mother.id}`
                          )
                        }
                        style={{
                          background: "var(--primary-blue)",
                          color: "white",
                          border: "none",
                          padding: "8px 14px",
                          borderRadius: "8px",
                          cursor: mother?.id
                            ? "pointer"
                            : "not-allowed",
                          opacity: mother?.id ? 1 : 0.5
                        }}
                      >
                        View Patient
                      </button>

                    </td>

                  )}

                </tr>
              );
            })

          )}

        </tbody>

      </table>

    </div>
  );
}

export default AssessmentTable;
