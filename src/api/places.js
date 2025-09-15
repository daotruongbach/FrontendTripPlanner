import api from './client';

export const listPlaces = (params={})=> api.get('/api/places/', { params });
export const getPlace   = (id)=> api.get(`/api/places/${id}/`);
export const nearby     = (lat,lng,radius=1500,category)=> api.get('/api/places/nearby/', { params: { lat, lng, radius, category }});
export const getNearbyPlaces = async (placeId, params = {}) => {
  return api.get('/api/places/nearby', {
    params: {
      place_id: placeId,
      cats: 'FOOD,DRINK',
      limit: 2,
      radius_m: 800,
      ...params
    }
  });
};

export const getPlaceCategories = async () => {
  return api.get('/api/places/categories/');
};

// Categories mapping cho bài viết
export const POST_CATEGORIES = {
  CUL: "Văn hoá - Lịch sử",
  ART: "Nghệ thuật - Kiến trúc",
  NAT: "Thiên nhiên - Sinh thái",
  SHOP: "Mua sắm - Chợ",
  ENT: "Giải trí - Công viên chủ đề",
  REL: "Tín ngưỡng - Tôn giáo",
  EDU: "Giáo dục - Bảo tàng chuyên ngành",
  FOOD: "Ăn uống - Nhà hàng",
  DRINK: "Cà phê - Đồ uống",
  HOTEL: "Lưu trú - Khách sạn"
};

// Function để lấy danh sách categories cho dropdown
export const getPostCategories = () => {
  return Object.entries(POST_CATEGORIES).map(([key, value]) => ({
    value: key,
    label: value
  }));
};

// Function để lấy label từ category code
export const getCategoryLabel = (categoryCode) => {
  return POST_CATEGORIES[categoryCode] || categoryCode;
};