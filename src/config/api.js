export const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000';

// Goong API config
export const GOONG_API_KEY = "YfI57M128gfgDdjVFONP2Y8XQbqcv2Nqqv4mdMVe";
export const GOONG_DISTANCE_URL = "https://rsapi.goong.io/DistanceMatrix";

// Transport cost profiles (VND)
export const TRANSPORT_PROFILES = {
  "taxi": { base: 10000, per_km: 14000, speed_kmh: 25 },
  "bike": { base: 3000, per_km: 7000, speed_kmh: 22 },
  "walk": { base: 0, per_km: 0, speed_kmh: 4.5 },
};