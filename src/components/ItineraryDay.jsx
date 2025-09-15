import { useEffect, useState, useCallback } from 'react';
import { estimateTransport } from '../api/transport';
import { getNearbyPlaces } from '../api/places';
import { formatMoney } from '../utils/format';
import IntegratedPlaceSelector from './IntegratedPlaceSelector';
import Toast from './Toast';

export default function ItineraryDay({ day, dayIndex, onUpdatePlace, onAddPlace, onRemovePlace }) {
  const [loadingLegs, setLoadingLegs] = useState({});
  const [nearbyPlaces, setNearbyPlaces] = useState({});
  const [loadingNearby, setLoadingNearby] = useState({});
  const [selectedPlaceId, setSelectedPlaceId] = useState(null);

  // Tính toán leg distance cho item
  const calculateLeg = useCallback(async (itemIndex, item) => {
    if (itemIndex === 0 || !day.items[itemIndex - 1]) return;
    
    const prevItem = day.items[itemIndex - 1];
    const key = `${dayIndex}-${itemIndex}`;
    
    console.log('Calculating leg with coordinates:', {
      from: { name: prevItem.name, lat: prevItem.latitude, lng: prevItem.longitude },
      to: { name: item.name, lat: item.latitude, lng: item.longitude },
      mode: item.transport || 'walk'
    });
    
    setLoadingLegs(prev => ({ ...prev, [key]: true }));
    
    try {
      const result = await estimateTransport(
        prevItem, // Pass whole object instead of just ID
        item,     // Pass whole object instead of just ID
        item.transport || 'walk'
      );
      
      console.log('Transport result:', result);
      
      onUpdatePlace(dayIndex, itemIndex, {
        ...item,
        leg_distance_m: result.distance_m,
        leg_duration_s: result.duration_s,
        leg_cost_vnd: result.cost_vnd
      });
    } catch (error) {
      console.error('Transport estimation error:', error);
      Toast.error('Không lấy được khoảng cách: ' + error.message);
    } finally {
      setLoadingLegs(prev => ({ ...prev, [key]: false }));
    }
  }, [dayIndex, onUpdatePlace]);

  // Load nearby places
  const loadNearbyPlaces = async (placeId) => {
    if (!placeId) return;
    
    setLoadingNearby(prev => ({ ...prev, [placeId]: true }));
    
    try {
      const response = await getNearbyPlaces(placeId);
      const places = response.data || [];
      
      // Phân loại theo category
      const food = places.find(p => p.category === 'FOOD');
      const drink = places.find(p => p.category === 'DRINK');
      
      setNearbyPlaces(prev => ({
        ...prev,
        [placeId]: { food, drink }
      }));
    } catch (error) {
      console.error('Nearby places error:', error);
      setNearbyPlaces(prev => ({ ...prev, [placeId]: { food: null, drink: null } }));
    } finally {
      setLoadingNearby(prev => ({ ...prev, [placeId]: false }));
    }
  };

  // Handler khi thay đổi transport mode
  const handleTransportChange = (itemIndex, newMode) => {
    const item = day.items[itemIndex];
    const updatedItem = { ...item, transport: newMode };
    
    onUpdatePlace(dayIndex, itemIndex, updatedItem);
    
    // Tính lại leg nếu không phải item đầu tiên
    if (itemIndex > 0) {
      calculateLeg(itemIndex, updatedItem);
    }
  };

  // Handler khi chọn place để xem nearby
  const handleSelectPlace = (placeId) => {
    if (selectedPlaceId === placeId) {
      setSelectedPlaceId(null);
    } else {
      setSelectedPlaceId(placeId);
      loadNearbyPlaces(placeId);
    }
  };

  // Handler thêm nearby place vào ngày
  const handleAddNearbyPlace = (place) => {
    const newItem = {
      id: place.id,
      name: place.name,
      transport: 'walk',
      ticket_price: 0,
      leg_distance_m: 0,
      leg_duration_s: 0,
      leg_cost_vnd: 0
    };
    
    onAddPlace(dayIndex, newItem);
    Toast.success(`Đã thêm ${place.name}`);
  };

  // Effect để tính leg khi item thay đổi - BẬT LẠI
  useEffect(() => {
    // Tính toán cho tất cả items từ vị trí thứ 2 trở đi
    day.items.forEach((item, index) => {
      if (index > 0) {
        // Kiểm tra nếu chưa có leg data hoặc cần tính lại
        if (!item.leg_distance_m || item.leg_distance_m === 0) {
          calculateLeg(index, item);
        }
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day.items.length, calculateLeg]); // Chạy khi có thay đổi items

  // Effect riêng để tính lại khi transport mode thay đổi - BẬT LẠI
  useEffect(() => {
    day.items.forEach((item, index) => {
      if (index > 0 && item.transport) {
        // Trigger tính lại khi transport mode thay đổi
        calculateLeg(index, item);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps  
  }, [day.items.map(item => item.transport).join(','), calculateLeg]);

  const formatDistance = (meters) => (meters / 1000).toFixed(1);
  const formatDuration = (seconds) => (seconds / 60).toFixed(1);

  return (
    <div className="card" style={{ marginBottom: 16 }}>
      <h3>{day.label}</h3>
      
      {day.items.map((item, itemIndex) => {
        const legKey = `${dayIndex}-${itemIndex}`;
        const isLoadingLeg = loadingLegs[legKey];
        const isSelected = selectedPlaceId === item.id;
        const nearby = nearbyPlaces[item.id];
        const isLoadingNearbyData = loadingNearby[item.id];

        return (
          <div key={item.id} style={{ marginBottom: 16, padding: '12px 0', borderBottom: '1px solid #e5e7eb' }}>
            {/* Leg info - chỉ hiện từ item thứ 2 trở đi */}
            {itemIndex > 0 && (
              <div style={{ fontSize: 12, color: '#64748b', marginBottom: 8 }}>
                {isLoadingLeg ? (
                  <span>⇔ Đang tính...</span>
                ) : (
                  <span>
                    ⇔ {formatDistance(item.leg_distance_m || 0)} km • {formatDuration(item.leg_duration_s || 0)} phút • {formatMoney(item.leg_cost_vnd || 0)}
                  </span>
                )}
              </div>
            )}

            {/* Place info */}
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
              <div style={{ flex: 1 }}>
                <strong>{item.name}</strong>
                {item.ticket_price > 0 && (
                  <span style={{ marginLeft: 8, color: '#059669' }}>
                    • vé {formatMoney(item.ticket_price)}
                  </span>
                )}
              </div>
              
              <select 
                className="select"
                value={item.transport || 'walk'}
                onChange={(e) => handleTransportChange(itemIndex, e.target.value)}
                style={{ minWidth: 100 }}
              >
                <option value="walk">Đi bộ</option>
                <option value="bike">Xe máy</option>
                <option value="taxi">Taxi</option>
              </select>

              <button 
                className="btn ghost" 
                onClick={() => handleSelectPlace(item.id)}
                style={{ fontSize: 12, padding: '4px 8px' }}
              >
                {isSelected ? 'Ẩn gợi ý' : '💡 Gợi ý'}
              </button>

              <button 
                className="btn ghost" 
                onClick={() => onRemovePlace(dayIndex, itemIndex)}
                style={{ 
                  color: '#dc2626', 
                  fontWeight: 'bold', 
                  fontSize: 16,
                  padding: '4px 8px',
                  borderRadius: '50%',
                  minWidth: '32px',
                  height: '32px'
                }}
                title="Xóa địa điểm"
              >
                ✕
              </button>
            </div>

            {/* Nearby suggestions */}
            {isSelected && (
              <div style={{ marginTop: 12, padding: 12, backgroundColor: '#f8fafc', borderRadius: 8 }}>
                <h4 style={{ fontSize: 14, marginBottom: 8 }}>Gợi ý gần đây:</h4>
                
                {isLoadingNearbyData ? (
                  <div style={{ color: '#64748b' }}>Đang tìm...</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {nearby?.food && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 13 }}>
                          🍲 {nearby.food.name} • {formatDistance(nearby.food.distance_m)} km
                        </span>
                        <button 
                          className="btn" 
                          style={{ fontSize: 11, padding: '4px 8px' }}
                          onClick={() => handleAddNearbyPlace(nearby.food)}
                        >
                          + Thêm vào ngày
                        </button>
                      </div>
                    )}
                    
                    {nearby?.drink && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 13 }}>
                          🥤 {nearby.drink.name} • {formatDistance(nearby.drink.distance_m)} km
                        </span>
                        <button 
                          className="btn" 
                          style={{ fontSize: 11, padding: '4px 8px' }}
                          onClick={() => handleAddNearbyPlace(nearby.drink)}
                        >
                          + Thêm vào ngày
                        </button>
                      </div>
                    )}
                    
                    {!nearby?.food && !nearby?.drink && (
                      <div style={{ color: '#64748b', fontSize: 13 }}>Không tìm thấy gợi ý phù hợp</div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}

      {/* Integrated Place Selector */}
      <IntegratedPlaceSelector dayIndex={dayIndex} />

      {/* Day total */}
      <div style={{ textAlign: 'right', fontWeight: 600, marginTop: 12 }}>
        Tổng ngày: {formatMoney(
          day.items.reduce((sum, item) => 
            sum + (item.ticket_price || 0) + (item.leg_cost_vnd || 0), 0
          )
        )}
      </div>
    </div>
  );
}
