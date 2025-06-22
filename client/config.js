const SERVER_BASE_URL =
  import.meta.env.VITE_SERVER_URL || "http://localhost:5000";

export const CONFIG = {
  API_BASE_URL: SERVER_BASE_URL + "/api",
  IMAGES_URL: SERVER_BASE_URL + "/images",
};
