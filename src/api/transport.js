import api from './client';
import { estimateTransportWithCoords } from '../services/distanceService';

export const estimateTransport = async (fromPlace, toPlace, mode = 'walk') => {
  console.log('=== ESTIMATE TRANSPORT ===');
  console.log('From:', fromPlace?.name, { lat: fromPlace?.latitude, lng: fromPlace?.longitude });
  console.log('To:', toPlace?.name, { lat: toPlace?.latitude, lng: toPlace?.longitude });
  console.log('Mode:', mode);

  try {
    // Thử gọi backend API trước
    const response = await api.get('/api/transport/estimate', {
      params: {
        from_place: fromPlace.id || fromPlace,
        to_place: toPlace.id || toPlace,
        mode: mode
      }
    });
    console.log('✅ Backend API response:', response.data);
    return response.data;
  } catch (error) {
    console.log('❌ Backend API failed, using Goong API calculation');
    
    // Fallback: dùng coordinates của places và Goong API
    const fromLat = fromPlace.latitude || fromPlace.lat;
    const fromLng = fromPlace.longitude || fromPlace.lng;
    const toLat = toPlace.latitude || toPlace.lat;
    const toLng = toPlace.longitude || toPlace.lng;
    
    console.log('Coordinates check:', {
      fromLat, fromLng, toLat, toLng
    });
    
    if (!fromLat || !fromLng || !toLat || !toLng) {
      throw new Error('Thiếu tọa độ để tính khoảng cách. Vui lòng kiểm tra dữ liệu địa điểm.');
    }
    
    const result = await estimateTransportWithCoords(fromLat, fromLng, toLat, toLng, mode);
    console.log('✅ Goong API result:', result);
    return result;
  }
};
