import { useEffect, useMemo, useState } from 'react';
import { usePlanner } from '../contexts/PlannerContext';
import PlaceCard from '../components/PlaceCard';
import Pagination from '../components/Pagination';
import { listPlaces } from '../api/places';
import { formatMoney } from '../utils/format';
import Toast from '../components/Toast';
import { estimateTransport } from '../api/transport';
import { createItinerary } from '../api/itineraries';
import { calculateTransportCost, formatDuration } from '../config/transport';
import api from '../api/client';

// Category mapping
const CATEGORIES = {
  CUL: "Văn hoá - Lịch sử",
  ART: "Nghệ thuật - Kiến trúc",
  NAT: "Thiên nhiên - Sinh thái",
  SHOP: "Mua sắm - Chợ",
  ENT: "Giải trí - Công viên chủ đề",
  REL: "Tín ngưỡng - Tôn giáo",
  EDU: "Giáo dục - Bảo tàng chuyên ngành",
  FOOD: "Ăn uống - Nhà hàng",
  DRINK: "Cà phê - Đồ uống",
  HOTEL: "Lưu trú - Khách sạn",
};

export default function PlacesList(){
  const [places, setPlaces] = useState([]);
  const [allRecoPlaces, setAllRecoPlaces] = useState([]); // Store full reco results
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [activeDayIdx, setActiveDayIdx] = useState(0);
  const [coords, setCoords] = useState(null);
  const [isUsingReco, setIsUsingReco] = useState(false);
  
  // Search and filter states
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  
  const pageSize = 6;
  
  // Debug logging
  useEffect(() => {
    console.log('Active day index changed to:', activeDayIdx);
  }, [activeDayIdx]);
  
  const {
    name, setName,
    startDate, setStartDate,
    endDate, setEndDate,
    days, setRange, addPlace, updatePlace, removePlace, clear,
  } = usePlanner();

  // Get geolocation - optional, fallback to normal data if not allowed
  useEffect(() => {
    const getLocation = () => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            console.log('✅ Geolocation success:', position.coords);
            setCoords({
              lat: position.coords.latitude,
              lng: position.coords.longitude
            });
          },
          (error) => {
            console.log('⚠️ Geolocation denied/failed:', error.message);
            // Not setting coords - will use normal API
            setCoords(null);
          },
          { timeout: 10000 }
        );
      } else {
        console.log('⚠️ Geolocation not supported');
        setCoords(null);
      }
    };
    
    getLocation();
  }, []);

  // API call for recommendation places
  const fetchRecoPlaces = async (lat, lng, category = '', search = '') => {
    const accessToken = localStorage.getItem('access');
    if (!accessToken || !lat || !lng) return null;

    try {
      console.log('🎯 Calling reco API with:', { lat, lng, category, search });
      
      const params = new URLSearchParams({
        lat: lat.toString(),
        lng: lng.toString(),
        include_score: '1',
        limit: '500'
      });
      
      if (category) params.append('category', category);
      if (search) params.append('search', search);

      const response = await api.get(`/api/reco/places/?${params.toString()}`);
      console.log('✅ Reco API success, got', response.data?.results?.length || 0, 'places');
      return response.data;
    } catch (error) {
      console.error('❌ Reco API failed:', error);
      return null;
    }
  };

  // Load places với recommendation hoặc fallback
  useEffect(() => {
    const loadPlaces = async () => {
      try {
        setLoading(true);
        const accessToken = localStorage.getItem('access');
        
        // Try recommendation API if user is logged in and has coordinates
        if (accessToken && coords) {
          console.log('🎯 Attempting reco API...');
          const recoData = await fetchRecoPlaces(coords.lat, coords.lng, selectedCategory, searchText);
          
          if (recoData && recoData.results) {
            console.log('✅ Using reco API data');
            setIsUsingReco(true);
            
            // Store full results for client-side pagination
            let filteredResults = recoData.results;
            
            // Additional client-side filtering if needed
            if (searchText.trim()) {
              filteredResults = filteredResults.filter(place => 
                place.name?.toLowerCase().includes(searchText.toLowerCase()) ||
                place.description?.toLowerCase().includes(searchText.toLowerCase())
              );
            }
            
            setAllRecoPlaces(filteredResults);
            
            // Client-side pagination
            const startIndex = (page - 1) * pageSize;
            const endIndex = startIndex + pageSize;
            const paginatedPlaces = filteredResults.slice(startIndex, endIndex);
            
            // Add calculated rank based on position in filtered results
            const placesWithRank = paginatedPlaces.map((place, index) => ({
              ...place,
              calculatedRank: startIndex + index + 1
            }));
            
            // Debug price data
            console.log('🎟 Sample place data:', placesWithRank[0]);
            console.log('🎟 Price fields available:', {
              ticket_price: placesWithRank[0]?.ticket_price,
              ticket_fee: placesWithRank[0]?.ticket_fee,
              admission_fee: placesWithRank[0]?.admission_fee,
              entry_fee: placesWithRank[0]?.entry_fee,
              price: placesWithRank[0]?.price,
              priceOf_result: priceOf(placesWithRank[0])
            });
            
            setPlaces(placesWithRank);
            setTotalPages(Math.max(1, Math.ceil(filteredResults.length / pageSize)));
            return;
          }
        }
        
        // Fallback: use normal API
        console.log('📋 Using fallback listPlaces API');
        setIsUsingReco(false);
        await loadFallbackPlaces();
        
      } catch (error) {
        console.error('❌ Error loading places:', error);
        setIsUsingReco(false);
        await loadFallbackPlaces();
      } finally {
        setLoading(false);
      }
    };
    
    const loadFallbackPlaces = async () => {
      const params = { 
        page, 
        page_size: pageSize,
        ...(searchText.trim() && { search: searchText.trim() }),
        ...(selectedCategory && { category: selectedCategory })
      };
      
      const res = await listPlaces(params);
      const data = res.data;
      let results = data.results ?? data;
      
      // Sort tạm: score giảm dần, sau đó rating_avg giảm dần
      results = results.sort((a, b) => {
        const scoreA = a.score || 0;
        const scoreB = b.score || 0;
        if (scoreB !== scoreA) return scoreB - scoreA;
        
        const ratingA = a.rating_avg || 0;
        const ratingB = b.rating_avg || 0;
        return ratingB - ratingA;
      });
      
      // Add calculated rank
      const placesWithRank = results.map((place, index) => ({
        ...place,
        calculatedRank: (page - 1) * pageSize + index + 1
      }));
      
      // Debug price data for fallback
      console.log('🎟 Fallback sample place data:', placesWithRank[0]);
      console.log('🎟 Fallback price fields:', {
        ticket_price: placesWithRank[0]?.ticket_price,
        ticket_fee: placesWithRank[0]?.ticket_fee,
        admission_fee: placesWithRank[0]?.admission_fee,
        entry_fee: placesWithRank[0]?.entry_fee,
        price: placesWithRank[0]?.price,
        priceOf_result: priceOf(placesWithRank[0])
      });
      
      setPlaces(placesWithRank);
      const count = data.count ?? results.length;
      setTotalPages(Math.max(1, Math.ceil(count / pageSize)));
    };
    
    loadPlaces();
  }, [page, searchText, selectedCategory, coords]);

  // Reset page when search or category changes
  useEffect(() => {
    setPage(1);
    // Clear cached reco results when filters change
    setAllRecoPlaces([]);
  }, [searchText, selectedCategory]);

  const today = new Date().toISOString().split('T')[0];
  const canSave = useMemo(()=> days.length && days.every(d=>d.items.length>0), [days]);

  // Expanded price logic để check nhiều field hơn
  const priceOf = (p)=> p?.ticket_price ?? p?.ticket_fee ?? p?.admission_fee ?? p?.entry_fee ?? p?.price ?? 0;
  const dayTotal = (d)=> d.items.reduce(
    (sum,p,i)=> sum + priceOf(p) + (i>0 ? (p.leg?.cost_vnd||0) : 0), 0
  );

  // Tổng chi phí toàn bộ lịch trình
  const totalCost = useMemo(() => {
    return days.reduce((total, day) => total + dayTotal(day), 0);
  }, [days]);

  // 🔄 Hàm tính lại giá khi đổi phương tiện
  const handleTransportChange = async (dayIdx, placeIdx, newTransport) => {
    console.log(`🚗 Transport change: day=${dayIdx}, place=${placeIdx}, transport=${newTransport}`);
    
    const day = days[dayIdx];
    if (!day || placeIdx === 0) {
      console.log('⚠️ Cannot change transport for first place');
      updatePlace(dayIdx, placeIdx, { transport: newTransport });
      return;
    }

    const fromPlace = day.items[placeIdx - 1];
    const toPlace = day.items[placeIdx];
    
    try {
      let distanceKm = toPlace.leg?.distance_m ? toPlace.leg.distance_m / 1000 : 0;
      
      if (distanceKm === 0 && fromPlace.latitude && fromPlace.longitude && toPlace.latitude && toPlace.longitude) {
        const transport = await estimateTransport(fromPlace, toPlace, 'walk');
        distanceKm = (transport.distance_m || 0) / 1000;
      }
      
      const { cost_vnd, duration_s } = calculateTransportCost(distanceKm, newTransport);
      
      const updatedPlace = {
        ...toPlace,
        transport: newTransport,
        leg: {
          distance_m: distanceKm * 1000,
          cost_vnd,
          duration_s,
          mode: newTransport
        }
      };
      
      updatePlace(dayIdx, placeIdx, updatedPlace);
      
      const transportName = newTransport === 'walk' ? 'đi bộ' : newTransport === 'bike' ? 'xe máy' : 'taxi';
      Toast.success(`🔄 ${transportName}: ${formatMoney(cost_vnd)} • ${formatDuration(duration_s)}`);
      
    } catch (error) {
      console.error('❌ Failed to recalculate transport:', error);
      updatePlace(dayIdx, placeIdx, { ...toPlace, transport: newTransport });
      Toast.warn('Đã đổi phương tiện nhưng không tính được giá mới');
    }
  };

  // 🍽️ Hàm gợi ý nhà hàng gần đây
  const handleRestaurantSuggestions = async (place) => {
    if (!place.latitude || !place.longitude) {
      Toast.warn('Không có tọa độ để tìm quán ăn gần đây');
      return;
    }

    try {
      console.log(`🍽️ Finding restaurants near ${place.name}`);
      
      // API tìm quán ăn và quán uống trong bán kính 2km
      const [foodResponse, drinkResponse] = await Promise.all([
        fetch(`http://127.0.0.1:8000/api/places/nearby?lat=${place.latitude}&lng=${place.longitude}&radius=2000&category=FOOD`),
        fetch(`http://127.0.0.1:8000/api/places/nearby?lat=${place.latitude}&lng=${place.longitude}&radius=2000&category=CAFE`)
      ]);
      
      const foodData = foodResponse.ok ? await foodResponse.json() : { results: [] };
      const drinkData = drinkResponse.ok ? await drinkResponse.json() : { results: [] };
      
      const restaurants = foodData.results || [];
      const cafes = drinkData.results || [];
      
      console.log('🍽️ Restaurant suggestions:', { restaurants: restaurants.length, cafes: cafes.length });
      
      // Tạo message gợi ý
      let suggestions = [`🍽️ Các quán ăn gần ${place.name} bán kính 2km:`];
      
      if (restaurants.length > 0) {
        const restaurant = restaurants[0]; // Chọn quán gần nhất
        suggestions.push(`🍜 ${restaurant.name} - ${(restaurant.distance/1000).toFixed(1)}km`);
      }
      
      if (cafes.length > 0) {
        const cafe = cafes[0]; // Chọn quán gần nhất
        suggestions.push(`☕ ${cafe.name} - ${(cafe.distance/1000).toFixed(1)}km`);
      }
      
      if (restaurants.length === 0 && cafes.length === 0) {
        Toast.info('Không tìm thấy quán ăn hoặc quán uống nào trong bán kính 2km');
        return;
      }
      
      // Hiển thị gợi ý
      const suggestionText = suggestions.join('\n');
      const confirmed = window.confirm(suggestionText + '\n\nBạn có muốn thêm vào lịch trình?');
      
      if (confirmed) {
        // Thêm quán ăn đầu tiên nếu có
        if (restaurants.length > 0) {
          const restaurant = restaurants[0];
          try {
            const transport = await estimateTransport(place, restaurant, 'walk');
            const distanceKm = (transport.distance_m || 0) / 1000;
            const { cost_vnd, duration_s } = calculateTransportCost(distanceKm, 'walk');
            
            const restaurantWithLeg = {
              ...restaurant,
              leg: {
                distance_m: distanceKm * 1000,
                cost_vnd,
                duration_s,
                mode: 'walk'
              }
            };
            
            addPlace(activeDayIdx, restaurantWithLeg);
            Toast.success(`🍽️ Đã thêm ${restaurant.name}`);
          } catch (error) {
            addPlace(activeDayIdx, restaurant);
            Toast.success(`🍽️ Đã thêm ${restaurant.name} (không tính được khoảng cách)`);
          }
        }
      }
      
    } catch (error) {
      console.error('❌ Failed to get restaurant suggestions:', error);
      Toast.error('Có lỗi khi tìm quán ăn: ' + error.message);
    }
  };

  // Hàm lưu lịch trình với thời gian
  const handleSave = async () => {
    if (!canSave || !name.trim()) {
      Toast.warn('Vui lòng nhập tên lịch trình và thêm địa điểm cho mỗi ngày');
      return;
    }
    
    setSaving(true);
    try {
      // Debug authentication - check đúng key như client.js
      const accessToken = localStorage.getItem('access');
      const refreshToken = localStorage.getItem('refresh');
      console.log('🔑 Access token exists:', !!accessToken);
      console.log('🔑 Refresh token exists:', !!refreshToken);
      console.log('🔑 Access token preview:', accessToken ? accessToken.substring(0, 20) + '...' : 'null');
      
      if (!accessToken) {
        Toast.error('Vui lòng đăng nhập trước khi tạo lịch trình');
        return;
      }
      
      const payload = {
        name: name.trim(),
        is_public: false,
        items: []
      };
      
      // Flatten days thành items với order tuần tự
      let globalOrder = 1;
      days.forEach((day) => {
        day.items.forEach((place, index) => {
          const itemData = {
            place: place.id,
            order: globalOrder++,
            transport_mode: place.transport || 'walk',
            // Thêm visit_date từ ngày của day
            visit_date: day.date, // Format YYYY-MM-DD
            // Chi phí breakdown
            ticket_cost_vnd: priceOf(place) || 0,
          };
          
          // Thêm leg data nếu không phải địa điểm đầu tiên trong cùng ngày
          if (index > 0 && place.leg) {
            itemData.leg_distance_m = place.leg.distance_m || 0;
            itemData.leg_duration_s = place.leg.duration_s || 0;
            itemData.leg_cost_vnd = place.leg.cost_vnd || 0;
          } else {
            itemData.leg_distance_m = 0;
            itemData.leg_duration_s = 0;
            itemData.leg_cost_vnd = 0;
          }
          
          payload.items.push(itemData);
        });
      });
      
      console.log('💾 Final payload:', JSON.stringify(payload, null, 2));
      console.log('📊 Payload summary:', {
        name: payload.name,
        is_public: payload.is_public,
        itemsCount: payload.items.length,
        firstItem: payload.items[0]
      });
      
      // Test với payload minimal trước
      console.log('🧪 Testing with minimal payload first...');
      const minimalPayload = {
        name: name.trim(),
        is_public: false,
        items: payload.items.map(item => ({
          place: item.place,
          order: item.order,
          transport_mode: item.transport_mode,
          visit_date: item.visit_date
        }))
      };
      
      console.log('🧪 Minimal payload:', JSON.stringify(minimalPayload, null, 2));
      
      const result = await createItinerary(minimalPayload);
      console.log('✅ Itinerary created:', result);
      Toast.success('Đã tạo lịch trình thành công!');
      clear();
      
    } catch (error) {
      console.error('❌ Save failed:', error);
      console.error('🔍 Error response:', error.response);
      console.error('🔍 Error data:', error.response?.data);
      console.error('🔍 Error status:', error.response?.status);
      console.error('🔍 Error headers:', error.response?.headers);
      
      let errorMessage = 'Có lỗi khi tạo lịch trình';
      if (error.response?.data) {
        if (typeof error.response.data === 'string') {
          errorMessage += ': ' + error.response.data;
        } else if (error.response.data.detail) {
          errorMessage += ': ' + error.response.data.detail;
        } else if (error.response.data.message) {
          errorMessage += ': ' + error.response.data.message;
        } else {
          // Hiển thị validation errors chi tiết
          const errors = Object.entries(error.response.data).map(([field, msgs]) => {
            const msgStr = Array.isArray(msgs) ? msgs.join(', ') : msgs;
            return `${field}: ${msgStr}`;
          }).join('\n');
          errorMessage += ':\n' + errors;
        }
      } else {
        errorMessage += ': ' + error.message;
      }
      
      Toast.error(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container" style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:16 }}>
      <div>
        <h2>🗺️ Danh sách địa điểm 
          {isUsingReco && <span style={{fontSize: '14px', color: '#059669', marginLeft: '8px'}}>✨ Được gợi ý theo vị trí</span>}
        </h2>
        
        {/* Search and Filter Controls */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: '2fr 1fr', 
          gap: '12px', 
          marginBottom: '20px',
          padding: '16px',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px',
          border: '1px solid #e2e8f0'
        }}>
          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontWeight: '500', fontSize: '14px' }}>
              🔍 Tìm kiếm theo tên
            </label>
            <input
              type="text"
              className="input"
              placeholder="Nhập tên địa điểm..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '14px'
              }}
            />
          </div>
          
          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontWeight: '500', fontSize: '14px' }}>
              🏷️ Lọc theo danh mục
            </label>
            <select
              className="input"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                fontSize: '14px',
                backgroundColor: 'white'
              }}
            >
              <option value="">Tất cả danh mục</option>
              {Object.entries(CATEGORIES).map(([code, name]) => (
                <option key={code} value={code}>{name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Search Results Info */}
        {(searchText || selectedCategory) && (
          <div style={{ 
            marginBottom: '16px', 
            padding: '8px 12px', 
            backgroundColor: '#e1f5fe', 
            borderRadius: '6px',
            fontSize: '14px',
            color: '#0277bd'
          }}>
            {searchText && selectedCategory ? (
              <>🔍 Tìm kiếm: "<strong>{searchText}</strong>" trong danh mục "<strong>{CATEGORIES[selectedCategory]}</strong>"</>
            ) : searchText ? (
              <>🔍 Tìm kiếm: "<strong>{searchText}</strong>"</>
            ) : (
              <>🏷️ Danh mục: "<strong>{CATEGORIES[selectedCategory]}</strong>"</>
            )}
            {searchText || selectedCategory ? (
              <button 
                onClick={() => { setSearchText(''); setSelectedCategory(''); }}
                style={{ 
                  marginLeft: '12px', 
                  padding: '2px 8px', 
                  background: 'none', 
                  border: '1px solid #0277bd', 
                  borderRadius: '4px', 
                  color: '#0277bd',
                  cursor: 'pointer',
                  fontSize: '12px'
                }}
              >
                Xóa bộ lọc
              </button>
            ) : null}
          </div>
        )}
        
        {loading ? <div>Đang tải…</div> : (
          <>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(3,minmax(0,1fr))', gap:12 }}>
              {places.map(p=> (
                <PlaceCard key={p.id} place={p} isUsingReco={isUsingReco} onAdd={async ()=>{
                  if(!days.length) return Toast.warn('Hãy chọn khoảng ngày bên phải trước');
                  
                  // Tự động tính khoảng cách nếu có địa điểm trước đó
                  const currentDay = days[activeDayIdx];
                  if (currentDay && currentDay.items.length > 0) {
                    const fromPlace = currentDay.items[currentDay.items.length - 1];
                    const toPlace = p;
                    
                    try {
                      const transport = await estimateTransport(fromPlace, toPlace, 'walk');
                      const distanceKm = (transport.distance_m || 0) / 1000;
                      const { cost_vnd, duration_s } = calculateTransportCost(distanceKm, 'walk');
                      
                      const placeWithTransport = {
                        ...toPlace,
                        leg: {
                          distance_m: distanceKm * 1000,
                          cost_vnd,
                          duration_s,
                          mode: 'walk'
                        }
                      };
                      
                      addPlace(activeDayIdx, placeWithTransport);
                      Toast.success(`Đã thêm ${toPlace.name} - ${distanceKm.toFixed(1)}km • ${formatMoney(cost_vnd)}`);
                    } catch (error) {
                      addPlace(activeDayIdx, p);
                      Toast.warn('Đã thêm địa điểm nhưng không tính được khoảng cách');
                    }
                  } else {
                    addPlace(activeDayIdx, p);
                    Toast.success(`Đã thêm ${p.name}`);
                  }
                }}/>
              ))}
            </div>
            
            <div style={{ display:'flex', justifyContent:'center', marginTop:16 }}>
              <Pagination 
                currentPage={page}
                totalPages={totalPages}
                onPageChange={setPage}
              />
            </div>
          </>
        )}
      </div>
      
      <aside style={{ position:'sticky', top:12, alignSelf:'start' }}>
        <div className="card" style={{ marginBottom:12 }}>
          <h3>🎯 Tạo lịch trình</h3>
          <label>Tên lịch trình</label>
          <input className="input" 
                 placeholder="Nhập tên lịch trình..."
                 value={name} 
                 onChange={(e)=>setName(e.target.value)} />
          <div style={{ display:'flex', gap:8, marginTop:8 }}>
            <div style={{ flex:1 }}>
              <label>Bắt đầu</label>
              <input type="date" className="input"
                     min={today} value={startDate}
                     onChange={(e)=>{ setStartDate(e.target.value); if(endDate) { setRange(e.target.value, endDate); setActiveDayIdx(0); } }}/>
            </div>
            <div style={{ flex:1 }}>
              <label>Kết thúc</label>
              <input type="date" className="input"
                     min={startDate||today} value={endDate}
                     onChange={(e)=>{ setEndDate(e.target.value); if(startDate) { setRange(startDate, e.target.value); setActiveDayIdx(0); } }}/>
            </div>
          </div>

          {/* Chips ngày */}
          <div style={{ display:'flex', flexWrap:'wrap', gap:8, marginTop:8 }}>
            {days.map((d,idx)=>{
              const ok = d.items.length>0;
              return (
                <span key={d.date}
                      className={`chip ${ok?'':'chip-warn'} ${activeDayIdx===idx?'active':''}`}
                      onClick={()=>{
                        console.log('Clicking day', idx);
                        setActiveDayIdx(idx);
                      }}
                      style={{ 
                        cursor:'pointer', 
                        padding:'8px 12px', 
                        backgroundColor: activeDayIdx===idx ? '#3498db' : '#f8f9fa', 
                        color: activeDayIdx===idx ? 'white' : '#333', 
                        borderRadius:'6px', 
                        fontSize:'13px',
                        fontWeight: activeDayIdx===idx ? '600' : '500',
                        border: activeDayIdx===idx ? '2px solid #2980b9' : '2px solid #e2e8f0',
                        transition: 'all 0.2s ease',
                        userSelect: 'none',
                        display: 'inline-block',
                        minWidth: '80px',
                        textAlign: 'center'
                      }}
                      onMouseEnter={(e) => {
                        if (activeDayIdx !== idx) {
                          e.target.style.backgroundColor = '#e3f2fd';
                          e.target.style.borderColor = '#3498db';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (activeDayIdx !== idx) {
                          e.target.style.backgroundColor = '#f8f9fa';
                          e.target.style.borderColor = '#e2e8f0';
                        }
                      }}>
                  Ngày {idx+1}{activeDayIdx===idx?' • đang chọn':''}{ok?'':' • trống'}
                </span>
              );
            })}
          </div>
        </div>

        <div className="card">
          <h4>📋 Lịch trình hiện tại</h4>
          {days.length === 0 ? (
            <div style={{ textAlign:'center', color:'#64748b', fontStyle:'italic', padding:'20px' }}>
              Chưa có lịch trình nào. Hãy chọn ngày bắt đầu và kết thúc để tạo khung lịch trình.
            </div>
          ) : (
            days.map((d,di)=> (
              <div key={d.date} style={{ 
                borderTop: di > 0 ? '1px solid #e5e7eb' : 'none', 
                paddingTop: di > 0 ? '12px' : '0', 
                marginTop: di > 0 ? '12px' : '0'
              }}>
                <div style={{ 
                  fontWeight:600, 
                  marginBottom:'8px',
                  padding:'6px 12px',
                  backgroundColor: activeDayIdx===di ? '#dbeafe' : '#f8fafc',
                  borderRadius:'6px',
                  border: activeDayIdx===di ? '2px solid #3b82f6' : '1px solid #e2e8f0'
                }}>
                  {d.label} {activeDayIdx===di?'• (đang chọn)':''}
                  <span style={{ fontSize:'12px', color:'#64748b', marginLeft:'8px' }}>
                    ({d.items.length} địa điểm)
                  </span>
                </div>
                
                {d.items.length === 0 ? (
                  <div style={{ 
                    textAlign:'center', 
                    color:'#64748b', 
                    fontStyle:'italic', 
                    padding:'12px',
                    backgroundColor:'#f9fafb',
                    borderRadius:'4px',
                    border:'1px dashed #d1d5db'
                  }}>
                    Chưa có địa điểm nào. Nhấn "Thêm vào lịch trình" ở danh sách bên trái.
                  </div>
                ) : (
                  d.items.map((p,pi)=> (
                    <div key={p.id} style={{ 
                      backgroundColor: '#ffffff', 
                      margin:'6px 0', 
                      borderRadius:'8px', 
                      padding:'12px',
                      border:'1px solid #e5e7eb',
                      boxShadow:'0 1px 3px rgba(0,0,0,0.1)'
                    }}>
                      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'8px' }}>
                        <div style={{ 
                          fontWeight:600, 
                          color:'#1f2937',
                          fontSize:'14px'
                        }}>
                          {pi + 1}. {p.name}
                        </div>
                        <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
                          <div style={{ 
                            color:'#dc2626', 
                            fontWeight:600,
                            fontSize:'13px'
                          }}>
                            {priceOf(p) ? formatMoney(priceOf(p)) : 'Miễn phí'}
                          </div>
                          <button 
                            onClick={() => {
                              if (window.confirm(`Xóa "${p.name}" khỏi lịch trình?`)) {
                                removePlace(di, pi);
                                Toast.success(`Đã xóa ${p.name}`);
                              }
                            }}
                            style={{ 
                              padding:'4px 6px', 
                              border:'1px solid #ef4444', 
                              backgroundColor:'#fef2f2', 
                              borderRadius:'4px', 
                              fontSize:'11px',
                              cursor:'pointer',
                              color:'#dc2626',
                              fontWeight:'bold'
                            }}
                            title="Xóa địa điểm">
                            ✕
                          </button>
                        </div>
                      </div>

                      {/* Chọn phương tiện và gợi ý quán ăn */}
                      <div style={{ display:'flex', gap:8, alignItems:'center', marginBottom:'8px', flexWrap:'wrap' }}>
                        {pi > 0 ? (
                          <select 
                            value={p.transport||'walk'}
                            onChange={(e)=> handleTransportChange(di, pi, e.target.value)}
                            style={{ 
                              padding:'6px 8px', 
                              border:'1px solid #d1d5db', 
                              borderRadius:'6px', 
                              fontSize:'12px',
                              backgroundColor:'#ffffff',
                              minWidth:'100px'
                            }}
                          >
                            <option value="walk">🚶 Đi bộ</option>
                            <option value="bike">🏍️ Xe máy</option>
                            <option value="taxi">🚗 Taxi</option>
                          </select>
                        ) : (
                          <span style={{ 
                            fontSize:12, 
                            color:'#059669', 
                            padding:'6px 12px', 
                            backgroundColor:'#d1fae5', 
                            borderRadius:'6px',
                            fontWeight:'500',
                            border:'1px solid #10b981'
                          }}>
                            📍 Điểm xuất phát
                          </span>
                        )}
                        
                        <button 
                          onClick={() => handleRestaurantSuggestions(p)}
                          style={{ 
                            padding:'6px 12px', 
                            border:'1px solid #f59e0b', 
                            backgroundColor:'#fef3c7', 
                            borderRadius:'6px', 
                            fontSize:'12px',
                            cursor:'pointer',
                            fontWeight:'500',
                            color:'#92400e'
                          }}
                          title="Tìm quán ăn và quán uống gần đây">
                          🍽️ Gợi ý
                        </button>
                      </div>

                      {pi>0 && p.leg && (
                        <div style={{ 
                          fontSize:11, 
                          color:'#6b7280', 
                          display:'flex',
                          justifyContent:'space-between',
                          backgroundColor:'#f9fafb',
                          padding:'6px 8px',
                          borderRadius:'4px',
                          border:'1px solid #e5e7eb'
                        }}>
                          <span>⇨ {(p.leg.distance_m/1000||0).toFixed(1)} km</span>
                          <span>
                            {p.leg.cost_vnd ? formatMoney(p.leg.cost_vnd) : '0đ'} 
                            {p.leg.duration_s ? ` • ${formatDuration(p.leg.duration_s)}` : ''}
                          </span>
                        </div>
                      )}
                    </div>
                  ))
                )}
                
                <div style={{ 
                  textAlign:'right', 
                  fontWeight:700, 
                  marginTop:'8px',
                  padding:'8px 12px',
                  backgroundColor:'#f0f9ff',
                  borderRadius:'6px',
                  border:'1px solid #0ea5e9',
                  color:'#0c4a6e'
                }}>
                  Tổng ngày: {formatMoney(dayTotal(d))}
                </div>
              </div>
            ))
          )}
          
          <button 
            style={{ 
              width:'100%', 
              padding:'8px', 
              backgroundColor: !canSave || saving || !name.trim() ? '#ccc' : '#3498db', 
              color:'white', 
              border:'none', 
              borderRadius:'4px', 
              cursor: !canSave || saving || !name.trim() ? 'not-allowed' : 'pointer',
              marginTop:'12px'
            }}
            disabled={!canSave || saving || !name.trim()} 
            onClick={handleSave}>
            {saving ? '🔄 Đang tạo...' : '🎯 Tạo lịch trình'}
          </button>

          {/* Tổng chi phí */}
          {days.length > 0 && totalCost > 0 && (
            <div style={{ 
              backgroundColor: '#f0f9ff', 
              border: '2px solid #0ea5e9', 
              borderRadius: '8px', 
              padding: '12px', 
              marginTop: '12px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '14px', color: '#0369a1', fontWeight: '600' }}>
                💰 TỔNG CHI PHÍ DỰ KIẾN
              </div>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#0c4a6e', marginTop: '4px' }}>
                {formatMoney(totalCost)}
              </div>
              <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
                Bao gồm vé tham quan + di chuyển
              </div>
            </div>
          )}

          <div style={{ fontSize:12, color:'#64748b', marginTop:6 }}>
            Lịch trình sẽ được lưu và có thể xem trong trang "Lịch trình".
          </div>
        </div>
      </aside>
    </div>
  );
}

