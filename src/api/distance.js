import api from './client';

export const TRANSPORT = ['walk','bike','taxi'];

export async function estimateLegDistance(origin, destination, mode='walk'){
  const { data } = await api.post('/api/distance/estimate/', {
    origin_lat: origin.lat,
    origin_lng: origin.lng,
    destination_lat: destination.lat,
    destination_lng: destination.lng,
    transport_mode: mode
  });
  // -> { distance_m, duration_s, cost_vnd, mode }
  return data;
}
