import { useEffect, useState, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { getItinerary } from '../api/itineraries';
import { formatMoney } from '../utils/format';
import { formatDuration } from '../config/transport';
import { getPlace, nearby } from '../api/places';

export default function ItineraryDetail(){
  const { id } = useParams();
  const [it, setIt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrichedItems, setEnrichedItems] = useState([]);
  const [nearbyPlaces, setNearbyPlaces] = useState({});
  const [loadingNearby, setLoadingNearby] = useState({});

  useEffect(()=>{ 
    (async()=>{
      try {
        console.log('🔍 Fetching itinerary with ID:', id);
        const r = await getItinerary(id); 
        setIt(r.data);
        console.log('📋 Full API Response:', r);
        console.log('📋 Response Data:', r.data);
        console.log('📋 Response Status:', r.status);
        console.log('📋 Items array:', r.data?.items);
        console.log('📋 Items detail array:', r.data?.items_detail);
        console.log('📋 Items length:', r.data?.items?.length);
        console.log('📋 Items detail length:', r.data?.items_detail?.length);
        console.log('📋 First item:', r.data?.items?.[0]);
        console.log('📋 First item detail:', r.data?.items_detail?.[0]);
        console.log('📋 All response keys:', Object.keys(r.data || {}));

        // Enrich items with place data if missing
        const items = r.data?.items || r.data?.items_detail || [];
        if (items.length > 0) {
          console.log('🔄 Enriching items with place data...');
          const enriched = await Promise.all(
            items.map(async (item) => {
              // If place data is missing, fetch it
              if (!item.place?.name && item.place && typeof item.place === 'number') {
                try {
                  console.log(`🔍 Fetching place data for place ID: ${item.place}`);
                  const placeResponse = await getPlace(item.place);
                  return {
                    ...item,
                    place_data: placeResponse.data
                  };
                } catch (error) {
                  console.error(`❌ Failed to fetch place ${item.place}:`, error);
                  return item;
                }
              }
              return item;
            })
          );
          setEnrichedItems(enriched);
          console.log('✅ Items enriched:', enriched);
        }
      } catch (error) {
        console.error('❌ Failed to load itinerary:', error);
        console.error('❌ Error response:', error.response);
        console.error('❌ Error data:', error.response?.data);
      } finally {
        setLoading(false);
      }
    })(); 
  },[id]);

  // Helper function to format date (move before useMemo)
  const formatDate = (dateStr) => {
    if (!dateStr) return 'Ngày chưa xác định';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('vi-VN', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
    } catch (error) {
      return dateStr;
    }
  };

  // Group items by days based on visit_date
  const groupedByDays = useMemo(() => {
    console.log('🔍 Raw itinerary data:', it);
    console.log('🔍 Enriched items:', enrichedItems);
    
    // Use enriched items if available, otherwise fall back to original items
    let items = null;
    
    if (enrichedItems && enrichedItems.length > 0) {
      items = enrichedItems;
      console.log('✅ Using enriched items:', items);
    } else if (it?.items && Array.isArray(it.items) && it.items.length > 0) {
      items = it.items;
      console.log('✅ Using it.items:', items);
    } else if (it?.items_detail && Array.isArray(it.items_detail) && it.items_detail.length > 0) {
      items = it.items_detail;
      console.log('✅ Using it.items_detail:', items);
    } else {
      console.log('⚠️ No items found in any format:', { 
        items: it?.items, 
        items_detail: it?.items_detail,
        enriched: enrichedItems,
        all_keys: it ? Object.keys(it) : 'no it object'
      });
      return [];
    }
    
    console.log('🔍 Processing items:', items);
    console.log('🔍 First item structure:', items[0]);
    
    // Group by visit_date
    const groupedByDate = {};
    
    items.forEach((item) => {
      const visitDate = item.visit_date;
      if (!visitDate) {
        // If no visit_date, put in a "No Date" group
        if (!groupedByDate['no-date']) {
          groupedByDate['no-date'] = [];
        }
        groupedByDate['no-date'].push(item);
      } else {
        if (!groupedByDate[visitDate]) {
          groupedByDate[visitDate] = [];
        }
        groupedByDate[visitDate].push(item);
      }
    });
    
    // Convert to array and sort
    const days = Object.entries(groupedByDate).map(([date, dayItems]) => {
      // Sort items within each day by order
      const sortedItems = dayItems.sort((a, b) => (a.order || 0) - (b.order || 0));
      
      return {
        date: date,
        label: date === 'no-date' ? 'Ngày chưa xác định' : formatDate(date),
        items: sortedItems
      };
    });
    
    // Sort days by date (no-date goes last)
    days.sort((a, b) => {
      if (a.date === 'no-date') return 1;
      if (b.date === 'no-date') return -1;
      return a.date.localeCompare(b.date);
    });
    
    console.log('📅 Grouped by days:', days);
    return days;
  }, [it, enrichedItems]);

  // Helper functions
  const priceOf = (item) => {
    // Try multiple possible data structures
    const price = item?.place?.ticket_price || 
                  item?.place?.ticket_fee || 
                  item?.ticket_cost_vnd || 
                  item?.place_data?.ticket_price ||
                  item?.place_data?.ticket_fee ||
                  0;
    console.log('💰 Price calculation for item:', { 
      item_id: item?.id,
      place_name: item?.place?.name || item?.place_name || item?.name,
      price,
      full_item: item 
    });
    return price;
  };
  
  const getPlaceName = (item) => {
    const name = item?.place?.name || 
                 item?.place_data?.name || 
                 item?.place_name ||
                 item?.name || 
                 `Địa điểm ID: ${item?.place || item?.place_id || 'N/A'}`;
    console.log('🏷️ Place name for item:', { 
      item_id: item?.id,
      resolved_name: name,
      available_fields: Object.keys(item || {}),
      place_obj: item?.place,
      place_data_obj: item?.place_data
    });
    return name;
  };

  const getItemId = (item) => {
    return item.id || `${item.place?.id || item.place_id || item.place || 'unknown'}_${item.order || 0}`;
  };
  
  const getTransportIcon = (mode) => {
    switch(mode) {
      case 'walk': return '🚶 Đi bộ';
      case 'bike': return '🏍️ Xe máy';
      case 'taxi': return '🚗 Taxi';
      default: return '🚶 Đi bộ';
    }
  };

  // Function to fetch nearby places
  const fetchNearbyPlaces = async (item) => {
    // Get a unique identifier for this item
    const itemId = getItemId(item);
    
    if (!itemId) {
      console.error('❌ Cannot fetch nearby places: no item ID');
      return;
    }

    // Get coordinates from place data
    const place = item.place_data || item.place;
    if (!place?.latitude || !place?.longitude) {
      console.error('❌ Cannot fetch nearby places: no coordinates', place);
      return;
    }

    setLoadingNearby(prev => ({ ...prev, [itemId]: true }));

    try {
      console.log('🔍 Fetching nearby places for:', place.name, 'at coordinates:', place.latitude, place.longitude);
      
      // Fetch FOOD places within 2km
      const foodResponse = await nearby(place.latitude, place.longitude, 2000, 'FOOD');
      // Fetch DRINK places within 2km  
      const drinkResponse = await nearby(place.latitude, place.longitude, 2000, 'DRINK');

      console.log('🍽️ Food places:', foodResponse.data);
      console.log('🥤 Drink places:', drinkResponse.data);

      const suggestions = {
        food: foodResponse.data?.results?.slice(0, 1) || [], // Lấy 1 quán ăn
        drink: drinkResponse.data?.results?.slice(0, 1) || [] // Lấy 1 quán uống
      };

      setNearbyPlaces(prev => ({
        ...prev,
        [itemId]: suggestions
      }));

    } catch (error) {
      console.error('❌ Failed to fetch nearby places:', error);
    } finally {
      setLoadingNearby(prev => ({ ...prev, [itemId]: false }));
    }
  };

  const dayTotal = (day) => {
    return day.items.reduce((sum, item, i) => {
      const ticketCost = priceOf(item);
      const transportCost = i > 0 ? (item.leg_cost_vnd || 0) : 0;
      return sum + ticketCost + transportCost;
    }, 0);
  };

  const totalCost = useMemo(() => {
    return groupedByDays.reduce((total, day) => total + dayTotal(day), 0);
  }, [groupedByDays]);

  if (loading) return <div className="container">Đang tải lịch trình…</div>;
  if (!it) return <div className="container">Không tìm thấy lịch trình</div>;

  return (
    <div className="container" style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:16 }}>
      <div>
        <h1>📋 {it.name}</h1>
        <div className="card">
          <h3>📊 Thông tin tổng quan</h3>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:'12px', marginBottom:'16px' }}>
            <div style={{ padding:'8px 12px', backgroundColor:'#f8fafc', borderRadius:'6px', border:'1px solid #e2e8f0' }}>
              <div style={{ fontSize:'12px', color:'#64748b' }}>⏱️ Thời lượng</div>
              <div style={{ fontWeight:600 }}>{Math.round((it.total_duration_s||0)/3600)} giờ</div>
            </div>
            <div style={{ padding:'8px 12px', backgroundColor:'#f8fafc', borderRadius:'6px', border:'1px solid #e2e8f0' }}>
              <div style={{ fontSize:'12px', color:'#64748b' }}>🎫 Vé tham quan</div>
              <div style={{ fontWeight:600 }}>{formatMoney(it.summary?.ticket_total_vnd||0)}</div>
            </div>
            <div style={{ padding:'8px 12px', backgroundColor:'#f8fafc', borderRadius:'6px', border:'1px solid #e2e8f0' }}>
              <div style={{ fontSize:'12px', color:'#64748b' }}>🚗 Chi phí di chuyển</div>
              <div style={{ fontWeight:600 }}>{formatMoney(it.summary?.transport_total_vnd||0)}</div>
            </div>
            <div style={{ padding:'8px 12px', backgroundColor:'#fef3c7', borderRadius:'6px', border:'1px solid #f59e0b' }}>
              <div style={{ fontSize:'12px', color:'#92400e' }}>💰 TỔNG CHI PHÍ</div>
              <div style={{ fontWeight:700, color:'#92400e' }}>{formatMoney(it.total_cost||totalCost)}</div>
            </div>
          </div>
        </div>
      </div>

      <aside style={{ position:'sticky', top:12, alignSelf:'start' }}>
        <div className="card">
          <h4>🗂️ Chi tiết lịch trình</h4>
          {groupedByDays.length === 0 ? (
            <div style={{ textAlign:'center', color:'#64748b', fontStyle:'italic', padding:'20px' }}>
              Lịch trình trống
            </div>
          ) : (
            groupedByDays.map((day, di) => (
              <div key={di} style={{ 
                borderTop: di > 0 ? '1px solid #e5e7eb' : 'none', 
                paddingTop: di > 0 ? '12px' : '0', 
                marginTop: di > 0 ? '12px' : '0'
              }}>
                <div style={{ 
                  fontWeight:600, 
                  marginBottom:'8px',
                  padding:'6px 12px',
                  backgroundColor:'#f8fafc',
                  borderRadius:'6px',
                  border:'1px solid #e2e8f0'
                }}>
                  {day.label}
                  <span style={{ fontSize:'12px', color:'#64748b', marginLeft:'8px' }}>
                    ({day.items.length} địa điểm)
                  </span>
                </div>
                
                {day.items.length === 0 ? (
                  <div style={{ 
                    textAlign:'center', 
                    color:'#64748b', 
                    fontStyle:'italic', 
                    padding:'12px',
                    backgroundColor:'#f9fafb',
                    borderRadius:'4px',
                    border:'1px dashed #d1d5db'
                  }}>
                    Không có địa điểm nào
                  </div>
                ) : (
                  day.items.map((item, pi) => (
                    <div key={item.id || pi} style={{ 
                      backgroundColor: '#ffffff', 
                      margin:'6px 0', 
                      borderRadius:'8px', 
                      padding:'12px',
                      border:'1px solid #e5e7eb',
                      boxShadow:'0 1px 3px rgba(0,0,0,0.1)'
                    }}>
                      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'8px' }}>
                        <div>
                          <div style={{ 
                            fontWeight:600, 
                            color:'#1f2937',
                            fontSize:'14px'
                          }}>
                            {pi + 1}. {getPlaceName(item)}
                          </div>
                          {/* Hiển thị ngày tham quan */}
                          {item.visit_date && (
                            <div style={{ 
                              fontSize:'11px', 
                              color:'#6b7280',
                              marginTop:'2px'
                            }}>
                              📅 {formatDate(item.visit_date)}
                            </div>
                          )}
                        </div>
                        <div style={{ 
                          color:'#dc2626', 
                          fontWeight:600,
                          fontSize:'13px'
                        }}>
                          {priceOf(item) ? formatMoney(priceOf(item)) : 'Miễn phí'}
                        </div>
                      </div>

                      {/* Hiển thị phương tiện đã chọn */}
                      <div style={{ display:'flex', gap:8, alignItems:'center', marginBottom:'8px', flexWrap:'wrap' }}>
                        {pi > 0 ? (
                          <span style={{ 
                            padding:'6px 8px', 
                            border:'1px solid #d1d5db', 
                            borderRadius:'6px', 
                            fontSize:'12px',
                            backgroundColor:'#f9fafb',
                            minWidth:'100px',
                            color:'#374151'
                          }}>
                            {getTransportIcon(item.transport_mode)}
                          </span>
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
                      </div>

                      {/* Hiển thị thông tin leg nếu có */}
                      {pi > 0 && (item.leg_distance_m > 0 || item.leg_cost_vnd > 0) && (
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
                          <span>⇨ {((item.leg_distance_m || 0)/1000).toFixed(1)} km</span>
                          <span>
                            {item.leg_cost_vnd ? formatMoney(item.leg_cost_vnd) : '0đ'}
                            {item.leg_duration_s ? ` • ${formatDuration(item.leg_duration_s)}` : ''}
                          </span>
                        </div>
                      )}

                      {/* Hiển thị mô tả địa điểm nếu có */}
                      {(item.place?.description || item.place_data?.description) && (
                        <div style={{ 
                          fontSize:'12px', 
                          color:'#64748b', 
                          marginTop:'6px',
                          padding:'6px 8px',
                          backgroundColor:'#f8fafc',
                          borderRadius:'4px',
                          border:'1px solid #e2e8f0'
                        }}>
                          📝 {item.place?.description || item.place_data?.description}
                        </div>
                      )}

                      {/* Nút gợi ý địa điểm gần */}
                      {(item.place_data?.latitude && item.place_data?.longitude) || (item.place?.latitude && item.place?.longitude) ? (
                        <div style={{ marginTop: '8px' }}>
                          <button
                            onClick={() => fetchNearbyPlaces(item)}
                            disabled={loadingNearby[getItemId(item)]}
                            style={{
                              padding: '6px 12px',
                              fontSize: '12px',
                              backgroundColor: '#059669',
                              color: 'white',
                              border: 'none',
                              borderRadius: '6px',
                              cursor: loadingNearby[getItemId(item)] ? 'not-allowed' : 'pointer',
                              opacity: loadingNearby[getItemId(item)] ? 0.6 : 1,
                              transition: 'all 0.2s',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px'
                            }}
                          >
                            {loadingNearby[getItemId(item)] ? (
                              <>⏳ Đang tìm...</>
                            ) : (
                              <>💡 Gợi ý địa điểm gần</>
                            )}
                          </button>
                        </div>
                      ) : (
                        <div style={{ 
                          marginTop: '8px',
                          fontSize: '12px',
                          color: '#6b7280',
                          fontStyle: 'italic',
                          padding: '4px 8px',
                          backgroundColor: '#f9fafb',
                          borderRadius: '4px',
                          border: '1px dashed #d1d5db'
                        }}>
                          📍 Không có tọa độ để gợi ý địa điểm gần
                        </div>
                      )}

                      {/* Hiển thị gợi ý địa điểm */}
                      {nearbyPlaces[getItemId(item)] && (
                        <div style={{ 
                          marginTop: '8px',
                          padding: '8px',
                          backgroundColor: '#f0fdf4',
                          border: '1px solid #bbf7d0',
                          borderRadius: '6px'
                        }}>
                          <div style={{ 
                            fontSize: '12px', 
                            fontWeight: '600', 
                            color: '#166534',
                            marginBottom: '6px'
                          }}>
                            🎯 Gợi ý địa điểm gần (bán kính 2km):
                          </div>
                          
                          {/* Food suggestions */}
                          {nearbyPlaces[getItemId(item)]?.food?.length > 0 && (
                            <div style={{ marginBottom: '6px' }}>
                              <div style={{ fontSize: '11px', color: '#166534', fontWeight: '500' }}>
                                🍽️ Quán ăn:
                              </div>
                              {nearbyPlaces[getItemId(item)].food.map((place, idx) => (
                                <div key={idx} style={{ 
                                  fontSize: '11px', 
                                  color: '#374151',
                                  padding: '4px 6px',
                                  backgroundColor: 'white',
                                  borderRadius: '4px',
                                  border: '1px solid #d1fae5',
                                  marginTop: '2px'
                                }}>
                                  📍 {place.name} - {(place.distance/1000).toFixed(1)}km
                                  {place.rating_avg && (
                                    <span style={{ marginLeft: '4px', color: '#f59e0b' }}>
                                      ⭐ {Number(place.rating_avg).toFixed(1)}
                                    </span>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Drink suggestions */}
                          {nearbyPlaces[getItemId(item)]?.drink?.length > 0 && (
                            <div>
                              <div style={{ fontSize: '11px', color: '#166534', fontWeight: '500' }}>
                                🥤 Quán uống:
                              </div>
                              {nearbyPlaces[getItemId(item)].drink.map((place, idx) => (
                                <div key={idx} style={{ 
                                  fontSize: '11px', 
                                  color: '#374151',
                                  padding: '4px 6px',
                                  backgroundColor: 'white',
                                  borderRadius: '4px',
                                  border: '1px solid #d1fae5',
                                  marginTop: '2px'
                                }}>
                                  📍 {place.name} - {(place.distance/1000).toFixed(1)}km
                                  {place.rating_avg && (
                                    <span style={{ marginLeft: '4px', color: '#f59e0b' }}>
                                      ⭐ {Number(place.rating_avg).toFixed(1)}
                                    </span>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}

                          {/* No suggestions found */}
                          {(!nearbyPlaces[getItemId(item)]?.food?.length && 
                            !nearbyPlaces[getItemId(item)]?.drink?.length) && (
                            <div style={{ 
                              fontSize: '11px', 
                              color: '#6b7280',
                              fontStyle: 'italic',
                              textAlign: 'center',
                              padding: '4px'
                            }}>
                              Không tìm thấy quán ăn/uống gần đây
                            </div>
                          )}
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
                  Tổng: {formatMoney(dayTotal(day))}
                </div>
              </div>
            ))
          )}

          {/* Tổng chi phí toàn bộ lịch trình */}
          {groupedByDays.length > 0 && totalCost > 0 && (
            <div style={{ 
              backgroundColor: '#f0f9ff', 
              border: '2px solid #0ea5e9', 
              borderRadius: '8px', 
              padding: '12px', 
              marginTop: '12px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '14px', color: '#0369a1', fontWeight: '600' }}>
                💰 TỔNG CHI PHÍ THỰC TẾ
              </div>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#0c4a6e', marginTop: '4px' }}>
                {formatMoney(it.total_cost || totalCost)}
              </div>
              <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
                Bao gồm vé tham quan + di chuyển
              </div>
            </div>
          )}

          <div style={{ fontSize:12, color:'#64748b', marginTop:6, textAlign:'center' }}>
            📅 Lịch trình đã được lưu
          </div>
        </div>
      </aside>
    </div>
  );
}
