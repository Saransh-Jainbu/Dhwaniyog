// Base URL of the API server, e.g. http://localhost:5000. Empty means same origin.
export const apiUrl = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
export const fileUrl = (path) => `${apiUrl}${path}`;
