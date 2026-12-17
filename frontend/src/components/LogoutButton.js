import { useNavigate } from "react-router-dom";

function LogoutButton() {

  const navigate = useNavigate();

  function handleLogout() {

    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("username");

    navigate("/");
  }

  return (
    <button
      onClick={handleLogout}
      style={{
        background: "#EF5350",
        color: "white",
        border: "none",
        padding: "10px 18px",
        borderRadius: 8,
        cursor: "pointer",
        fontWeight: "bold"
      }}
    >
      Logout
    </button>
  );
}

export default LogoutButton;