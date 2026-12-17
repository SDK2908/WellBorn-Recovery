
const BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:8080";

export async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem("token");

  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers
    });
  } catch {
    throw new Error(
      "Cannot connect to the server. Please try again."
    );
  }

  if (response.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    localStorage.removeItem("role");

    window.location.replace("/");

    throw new Error("Session expired. Please sign in again.");
  }

  const raw = await response.text();

  let data = null;

  if (raw) {
    try {
      data = JSON.parse(raw);
    } catch {
      data = raw;
    }
  }

  if (!response.ok) {
    const messages = {
      400: "Please check the entered information.",
      403: "You do not have permission to perform this action.",
      404: "The requested record was not found.",
      409: "The request conflicts with an existing record.",
      500: "A server error occurred. Please try again."
    };

    throw new Error(
      data?.message ||
      messages[response.status] ||
      `Request failed (${response.status})`
    );
  }

  return data;
}
