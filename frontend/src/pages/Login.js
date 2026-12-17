
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  FaHeartbeat,
  FaEye,
  FaEyeSlash,
  FaShieldAlt,
  FaUserFriends,
  FaNotesMedical
} from "react-icons/fa";

const API_BASE = (
  process.env.REACT_APP_API_URL ||
  "http://localhost:8080"
).replace(/\/+$/, "");

const dashboards = {
  DOCTOR: "/doctor/dashboard",
  MOTHER: "/mother/dashboard",
  CLINIC: "/clinic/dashboard",
  FAMILY: "/family/dashboard",
  NURSE: "/nurse/dashboard"
};

function Login() {

  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (event) => {

    event.preventDefault();

    if (loading) return;

    setError("");

    if (!username.trim() || !password) {
      setError("Enter your username and password.");
      return;
    }

    setLoading(true);

    localStorage.removeItem("token");
    localStorage.removeItem("username");
    localStorage.removeItem("role");

    try {

      const response = await fetch(
        `${API_BASE}/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            username: username.trim(),
            password
          })
        }
      );

      if (response.status === 401) {
        throw new Error(
          "Invalid username or password."
        );
      }

      if (!response.ok) {
        throw new Error(
          "Unable to sign in. Please try again."
        );
      }

      const data = await response.json();

      if (!data.success || !data.token) {
        throw new Error(
          data.message || "Authentication failed."
        );
      }

      const dashboard = dashboards[data.role];

      if (!dashboard) {
        throw new Error(
          "Your account role is not supported."
        );
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem(
        "username",
        data.username || username.trim()
      );
      localStorage.setItem("role", data.role);

      setPassword("");

      navigate(dashboard, { replace: true });

    } catch (err) {

      setError(
        err instanceof TypeError
          ? "Cannot connect to the server. Please try again."
          : err.message
      );

    } finally {

      setLoading(false);

    }
  };

  return (

    <main className="wb-login-page">

      <div className="wb-login-panel">

        {/* Branding and introduction */}

        <section className="wb-login-intro">

          <div className="wb-brand">

            <div className="wb-brand-icon">
              <FaHeartbeat aria-hidden="true" />
            </div>

            <div>
              <div className="wb-brand-name">
                WellBorn
              </div>

              <div className="wb-brand-subtitle">
                Recovery
              </div>
            </div>

          </div>

          <div>

            <p style={{
              textTransform: "uppercase",
              letterSpacing: "2px",
              fontSize: "11px",
              fontWeight: "700",
              marginBottom: "16px"
            }}>
              Connected Postpartum Care
            </p>

            <h1>
              Care that continues.
            </h1>

            <p>
              Supporting mothers throughout their
              postpartum recovery journey, together
              with families and healthcare professionals.
            </p>

          </div>

          <div className="wb-login-features">

            <div className="wb-login-feature">

              <FaHeartbeat
                size={22}
                aria-hidden="true"
              />

              <span>
                Daily recovery monitoring
              </span>

            </div>

            <div className="wb-login-feature">

              <FaNotesMedical
                size={22}
                aria-hidden="true"
              />

              <span>
                Personalized care coordination
              </span>

            </div>

            <div className="wb-login-feature">

              <FaUserFriends
                size={22}
                aria-hidden="true"
              />

              <span>
                Connected family support
              </span>

            </div>

            <div className="wb-login-feature">

              <FaShieldAlt
                size={22}
                aria-hidden="true"
              />

              <span>
                Role-based access and consent
              </span>

            </div>

          </div>

          <p style={{
            fontSize: "12px",
            margin: 0
          }}>
            Supporting recovery, one day at a time.
          </p>

        </section>

        {/* Authentication form */}

        <section className="wb-login-form-panel">

          <div style={{
            background: "var(--pastel-blue)",
            color: "var(--primary-blue)",
            borderRadius: "14px",
            width: "54px",
            height: "54px",
            display: "grid",
            placeItems: "center",
            marginBottom: "24px"
          }}>

            <FaHeartbeat
              size={26}
              aria-hidden="true"
            />

          </div>

          <h2 style={{
            fontSize: "28px",
            marginBottom: "8px"
          }}>
            Welcome back
          </h2>

          <p style={{
            color: "var(--text-secondary)"
          }}>
            Sign in to your WellBorn Recovery account.
          </p>

          {error && (

            <div
              className="wb-error"
              role="alert"
            >
              {error}
            </div>

          )}

          <form
            className="wb-login-form"
            onSubmit={handleLogin}
          >

            <div>

              <label htmlFor="username">
                Username
              </label>

              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                placeholder="Enter your username"
                value={username}
                onChange={event =>
                  setUsername(event.target.value)
                }
                required
                disabled={loading}
              />

            </div>

            <div>

              <label htmlFor="password">
                Password
              </label>

              <div className="wb-password-field">

                <input
                  id="password"
                  name="password"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={event =>
                    setPassword(event.target.value)
                  }
                  required
                  disabled={loading}
                />

                <button
                  type="button"
                  className="wb-password-toggle"
                  onClick={() =>
                    setShowPassword(previous => !previous)
                  }
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  disabled={loading}
                >

                  {showPassword
                    ? <FaEyeSlash aria-hidden="true" />
                    : <FaEye aria-hidden="true" />
                  }

                </button>

              </div>

            </div>

            <button
              type="submit"
              className="wb-login-submit"
              disabled={loading}
            >
              {loading
                ? "Signing in..."
                : "Sign In"}
            </button>

          </form>

          <div style={{
            marginTop: "28px",
            paddingTop: "20px",
            borderTop: "1px solid var(--border-light)"
          }}>

            <p style={{
              color: "var(--text-secondary)",
              fontSize: "13px"
            }}>
              Need an account or help signing in?
              Contact your clinic administrator.
            </p>

            <p style={{
              color: "var(--text-secondary)",
              fontSize: "12px",
              marginTop: "16px"
            }}>
              WellBorn Recovery is not an emergency
              medical service.
            </p>

          </div>

          <p style={{
            marginTop: "24px",
            fontSize: "11px",
            color: "var(--text-secondary)"
          }}>
            © {new Date().getFullYear()} WellBorn Recovery
          </p>

        </section>

      </div>

    </main>

  );
}

export default Login;
