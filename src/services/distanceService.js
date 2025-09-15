import { GOONG_API_KEY, GOONG_DISTANCE_URL, TRANSPORT_PROFILES } from '../config/api';

// Gọi Goong Distance Matrix API
export const calculateDistance = async (fromLat, fromLng, toLat, toLng) => {
  try {
    const origins = `${fromLat},${fromLng}`;
    const destinations = `${toLat},${toLng}`;
    
    const url = `${GOONG_DISTANCE_URL}?origins=${origins}&destinations=${destinations}&api_key=${GOONG_API_KEY}`;
    
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.rows && data.rows[0] && data.rows[0].elements[0]) {
      const element = data.rows[0].elements[0];
      if (element.status === 'OK') {
        return {
          distance_m: element.distance.value,
          duration_s: element.duration.value
        };
      }
    }
    
    throw new Error('Không thể tính khoảng cách');
  } catch (error) {
    console.error('Goong API error:', error);
    // Fallback: tính khoảng cách đường chim bay
    const R = 6371000; // Bán kính Trái Đất (m)
    const dLat = (toLat - fromLat) * Math.PI / 180;
    const dLng = (toLng - fromLng) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(fromLat * Math.PI / 180) * Math.cos(toLat * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance_m = Math.floor(R * c);
    
    return {
      distance_m,
      duration_s: Math.floor(distance_m / 1.2) // Ước lượng ~4.3 km/h đi bộ
    };
  }
};

// Tính chi phí dựa trên phương tiện
export const calculateTransportCost = (distance_m, duration_s, mode = 'walk') => {
  const profile = TRANSPORT_PROFILES[mode] || TRANSPORT_PROFILES.walk;
  const distance_km = distance_m / 1000;
  
  if (mode === 'walk') {
    return 0;
  }
  
  const cost_vnd = Math.floor(profile.base + (distance_km * profile.per_km));
  const adjusted_duration_s = Math.floor((distance_km / profile.speed_kmh) * 3600);
  
  return {
    cost_vnd,
    duration_s: adjusted_duration_s
  };
};

// API chính để estimate transport
export const estimateTransportWithCoords = async (fromLat, fromLng, toLat, toLng, mode = 'walk') => {
  const distance = await calculateDistance(fromLat, fromLng, toLat, toLng);
  const transport = calculateTransportCost(distance.distance_m, distance.duration_s, mode);
  
  return {
    distance_m: distance.distance_m,
    duration_s: transport.duration_s || distance.duration_s,
    cost_vnd: transport.cost_vnd || 0
  };
};