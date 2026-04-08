type AppConfig = {
  apiBaseUrl?: string;
  carRankingApiBaseUrl?: string;
};

declare global {
  interface Window {
    __APP_CONFIG__?: AppConfig;
  }
}

const runtimeConfig = window.__APP_CONFIG__ ?? {};

export const apiBaseUrl =
  runtimeConfig.apiBaseUrl ||
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8080";

export const carRankingApiBaseUrl =
  runtimeConfig.carRankingApiBaseUrl ||
  import.meta.env.VITE_CAR_RANKING_API_BASE_URL ||
  "http://127.0.0.1:8000";
