const LOCAL_API_URL = "http://localhost:7777";
const DEFAULT_PRODUCTION_API_URL = "https://devtinder-cm8e.onrender.com";

const getBaseUrl = () => {
  const envBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();

  if (envBaseUrl) {
    return envBaseUrl.replace(/\/$/, "");
  }

  return location.hostname === "localhost"
    ? LOCAL_API_URL
    : DEFAULT_PRODUCTION_API_URL;
};

export const BASE_URL = getBaseUrl();
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL?.trim() || BASE_URL;
