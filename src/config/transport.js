// 🚗 Transport profiles - tự tính chi phí ở frontend
export const TRANSPORT_PROFILES = {
  "taxi": { "base": 10000, "per_km": 14000, "speed_kmh": 25 },
  "bike": { "base": 3000, "per_km": 7000, "speed_kmh": 22 },
  "walk": { "base": 0, "per_km": 0, "speed_kmh": 4.5 },
};

/**
 * Tính chi phí di chuyển dựa trên khoảng cách và phương tiện
 * @param {number} distanceKm - Khoảng cách (km)
 * @param {string} transport - Phương tiện (taxi/bike/walk)
 * @returns {object} { cost_vnd, duration_s }
 */
export function calculateTransportCost(distanceKm, transport = 'walk') {
  const profile = TRANSPORT_PROFILES[transport] || TRANSPORT_PROFILES.walk;
  
  const cost_vnd = Math.round(profile.base + (distanceKm * profile.per_km));
  const duration_s = Math.round((distanceKm / profile.speed_kmh) * 3600); // giờ -> giây
  
  return {
    cost_vnd,
    duration_s,
    distance_km: distanceKm
  };
}

/**
 * Format thời gian từ giây sang phút
 * @param {number} seconds 
 * @returns {string} "15ph"
 */
export function formatDuration(seconds) {
  const minutes = Math.round(seconds / 60);
  return `${minutes}ph`;
}