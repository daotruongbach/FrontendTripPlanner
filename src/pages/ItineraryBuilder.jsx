import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePlanner } from '../contexts/PlannerContext';
import { createItinerary } from '../api/itineraries';
import { formatMoney } from '../utils/format';
import ItineraryDay from '../components/ItineraryDay';
import Toast from '../components/Toast';

export default function ItineraryBuilder(){
  const nav = useNavigate();
  const { name, setName, startDate, endDate, days, updatePlace, removePlace, addPlace, setDays } = usePlanner();
  const [saving, setSaving] = useState(false);

  const valid = useMemo(()=> name && startDate && endDate && days.length && days.every(d=>d.items.length>0), [name,startDate,endDate,days]);

  const totalAll = useMemo(()=> days.reduce((sum,d)=> sum + d.items.reduce(
      (s,p,i)=> s + (p.ticket_price??p.ticket_fee??0) + (i>0?(p.leg?.cost_vnd||0):0), 0
    ),0), [days]);

  const save = async () => {
    if (!valid) {
      Toast.error('Hãy nhập đủ tên + khoảng ngày và đảm bảo mỗi ngày có ít nhất 1 điểm.');
      return;
    }

    setSaving(true);
    try {
      // Dựng items theo ngày; thời gian demo 08:00, mỗi điểm 1.5 giờ
      const items = [];
      let globalOrder = 1; // Order liên tục qua các ngày
      
      days.forEach((d) => {
        const base = 8; // 08:00
        d.items.forEach((p, i) => {
          const hh1 = String(base + i * 2).padStart(2, '0');
          const hh2 = String(base + i * 2 + 1).padStart(2, '0');
          items.push({
            place: Number(p.id),
            visit_start: `${d.date}T${hh1}:00:00`,
            visit_end: `${d.date}T${hh2}:30:00`,
            transport_mode: p.transport || 'walk',
            order: globalOrder++, // Tăng liên tục
          });
        });
      });

      const payload = { name, is_public: false, items };
      console.log('Saving payload:', payload);
      
      const response = await createItinerary(payload);
      console.log('Save response:', response);
      
      if (response.status === 201) {
        const itinerary = response.data;
        console.log('Itinerary data:', itinerary);
        Toast.success(`Đã tạo lịch trình #${itinerary.id}`);
        
        // Đồng bộ lại state từ response backend
        if (itinerary.items_detail) {
          console.log('Syncing with backend data:', itinerary.items_detail);
          
          // Tạo map theo order để dễ tìm
          const backendItemsMap = {};
          itinerary.items_detail.forEach(item => {
            backendItemsMap[item.order] = item;
          });
          
          let currentOrder = 1;
          const newDays = days.map((day) => ({
            ...day,
            items: day.items.map((item) => {
              const backendItem = backendItemsMap[currentOrder++];
              
              if (backendItem && backendItem.place === Number(item.id)) {
                return {
                  ...item,
                  ticket_price: backendItem.ticket_cost_vnd,
                  leg_distance_m: backendItem.leg_distance_m,
                  leg_duration_s: backendItem.leg_duration_s,
                  leg_cost_vnd: backendItem.leg_cost_vnd
                };
              }
              return item;
            })
          }));
          
          console.log('New days data:', newDays);
          setDays(newDays);
        }
        
        // Navigation thành công - có thể chuyển sang trang xem chi tiết
        setTimeout(() => {
          // Option 1: Ở lại trang này để tiếp tục chỉnh sửa
          // nav(`/itinerary/${itinerary.id}`);
          
          // Option 2: Chuyển sang danh sách đã lưu
          nav('/planned-itineraries');
        }, 1500);
      }
    } catch (error) {
      console.error('Save itinerary error:', error);
      if (error.response?.status === 400) {
        Toast.error('Dữ liệu không hợp lệ. Vui lòng kiểm tra lại.');
      } else if (error.response?.status === 401) {
        Toast.error('Bạn cần đăng nhập để lưu lịch trình.');
      } else {
        Toast.error('Lỗi khi lưu lịch trình. Vui lòng thử lại.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container">
      <h1>Lịch trình của tôi</h1>

      <div className="card" style={{ marginBottom:12 }}>
        <div className="row" style={{ gap:8 }}>
          <div className="flex-1">
            <label>Tên lịch trình</label>
            <input className="input" value={name} onChange={(e)=>setName(e.target.value)} />
          </div>
          <div className="flex-1">
            <label>Khoảng ngày</label>
            <input className="input" readOnly value={`${startDate || '…'}  →  ${endDate || '…'}`} />
          </div>
        </div>
      </div>

      {/* Instructions nếu chưa có ngày */}
      {!startDate || !endDate ? (
        <div className="card" style={{ 
          textAlign: 'center', 
          padding: 32,
          background: '#f8fafc',
          border: '2px dashed #cbd5e1'
        }}>
          <h3 style={{ color: '#64748b', margin: 0 }}>👆 Bắt đầu bằng cách chọn ngày bắt đầu và kết thúc</h3>
          <p style={{ color: '#94a3b8', margin: '8px 0 0 0' }}>
            Sau khi chọn ngày, bạn có thể thêm địa điểm cho từng ngày
          </p>
        </div>
      ) : days.length === 0 ? (
        <div className="card" style={{ 
          textAlign: 'center', 
          padding: 32,
          background: '#f0fdf4',
          border: '2px dashed #22c55e'
        }}>
          <h3 style={{ color: '#16a34a', margin: 0 }}>🎯 Sẵn sàng! Hãy thêm địa điểm vào lịch trình</h3>
          <p style={{ color: '#65a30d', margin: '8px 0 0 0' }}>
            Sử dụng ô tìm kiếm để thêm địa điểm, khoảng cách sẽ được tính tự động
          </p>
        </div>
      ) : null}

      {/* Summary card - hiển thị tổng ở trên đầu */}
      {days.length > 0 && (
        <div className="card" style={{ 
          marginBottom: 20, 
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          textAlign: 'center'
        }}>
          <h2 style={{ margin: 0, fontSize: 24 }}>TỔNG CHI PHÍ: {formatMoney(totalAll)}</h2>
          <div style={{ marginTop: 8, opacity: 0.9 }}>
            Tổng cộng {days.reduce((sum, day) => sum + day.items.length, 0)} địa điểm • {days.length} ngày
          </div>
        </div>
      )}

      {/* Danh sách ngày với component mới */}
      {days.map((day, dayIndex) => (
        <ItineraryDay
          key={day.date}
          day={day}
          dayIndex={dayIndex}
          onUpdatePlace={updatePlace}
          onAddPlace={(di, newPlace) => addPlace(di, newPlace)}
          onRemovePlace={removePlace}
        />
      ))}

      {/* Actions - chỉ giữ nút lưu */}
      {days.length > 0 && (
        <div className="card" style={{ textAlign: 'center' }}>
          <button 
            className="btn" 
            disabled={!valid || saving} 
            onClick={save}
            style={{ 
              fontSize: 18, 
              padding: '16px 32px',
              background: valid ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : undefined,
              color: 'white',
              border: 'none'
            }}
          >
            {saving ? '⏳ Đang tạo...' : '🎯 Tạo lịch trình'}
          </button>
          {!valid && (
            <div style={{ color: '#dc2626', fontSize: 14, marginTop: 12 }}>
              Hãy nhập đủ tên lịch trình + ngày tháng và đảm bảo mỗi ngày có ít nhất 1 địa điểm
            </div>
          )}
        </div>
      )}
    </div>
  );
}
