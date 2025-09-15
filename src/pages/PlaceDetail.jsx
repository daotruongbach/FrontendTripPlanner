import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getPlace, nearby } from '../api/places';
import { listReviews, createReview } from '../api/reviews';
import { estimateLegDistance } from '../api/distance';
import { formatMoney } from '../utils/format';
import { useAuth } from '../contexts/AuthContext';
import Toast from '../components/Toast';
import ReviewManagement from '../components/AdminReviewPanel';

// Category mapping for display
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

export default function PlaceDetail(){
  const { id } = useParams();
  const { user } = useAuth();
  const [place, setPlace] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [foods, setFoods] = useState([]); // [{id,name,address,distance_m}]
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewCount, setReviewCount] = useState(0);
  const [averageRating, setAverageRating] = useState(0);

  const loadReviews = async () => {
    try {
      // Only load approved reviews for regular display
      const rv = await listReviews(id, { approved: true }); 
      setReviews(rv.data.results ?? rv.data);
    } catch (error) {
      console.error('Error loading reviews:', error);
    }
  };

  useEffect(()=>{ (async()=>{
    try {
      const r = await getPlace(id);
      const p = r.data; 
      setPlace(p);

      // Load approved reviews - không cần loadReviews nữa vì ReviewManagement sẽ handle
      
      // Top 3 quán ăn gần đó - tạm thời disable để tránh lỗi
      try{
        const lat = p.latitude ?? p.lat, lng = p.longitude ?? p.lng;
        if(lat!=null && lng!=null){
          // Tạm thời comment out để tránh lỗi 404
          // let f = await nearby(lat, lng, 1500, 'food');
          // let arr = f.data.results ?? f.data;
          // if(!arr?.length){ 
          //   f = await nearby(lat, lng, 1500, 'restaurant');
          //   arr = f.data.results ?? f.data;
          // }
          // arr = arr.slice(0,3);
          // const withDist = await Promise.all(arr.map(async it=>{
          //   const leg = await estimateLegDistance({lat,lng},{lat:(it.latitude??it.lat),lng:(it.longitude??it.lng)}, 'walk');
          //   return { ...it, distance_m: leg?.distance_m ?? 0 };
          // }));
          // setFoods(withDist);
          setFoods([]); // Tạm thời để trống
        }
      }catch(e){ 
        console.error('nearby food error', e);
        setFoods([]);
      }
    } catch(error) {
      console.error('Error loading place:', error);
    }
  })(); },[id]);

  const submit = async ()=>{
    if (!user) {
      Toast.warn('Vui lòng đăng nhập để đánh giá');
      return;
    }
    
    if (!comment.trim()) {
      Toast.warn('Vui lòng nhập nhận xét');
      return;
    }

    setSubmittingReview(true);
    try {
      console.log('Submitting review:', {
        place: Number(id),
        rating,
        comment: comment.trim()
      });
      
      const response = await fetch(`http://127.0.0.1:8000/api/reviews/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access')}`
        },
        body: JSON.stringify({
          place: Number(id),
          rating,
          comment: comment.trim()
        })
      });

      console.log('Response status:', response.status);
      
      if (response.ok) {
        const responseData = await response.json();
        console.log('Review created successfully:', responseData);
        setComment('');
        setRating(5);
        Toast.success('Đánh giá đã được gửi và đang chờ duyệt!');
        // Reload reviews để thấy review mới (nếu là staff/admin)
        window.location.reload();
      } else {
        const errorData = await response.json();
        console.error('Review submission failed:', errorData);
        throw new Error(errorData.detail || errorData.message || 'Failed to submit review');
      }
    } catch (error) {
      console.error('Review submission error:', error);
      Toast.error('Có lỗi khi gửi đánh giá: ' + error.message);
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleReviewUpdate = (count, avgRating) => {
    console.log('Review update received:', { count, avgRating });
    setReviewCount(count);
    setAverageRating(avgRating);
    
    // Reload place data để lấy rating_avg và reviews_count mới
    setTimeout(async () => {
      try {
        const r = await getPlace(id);
        const updatedPlace = r.data;
        setPlace(updatedPlace);
        console.log('Place data reloaded:', updatedPlace);
      } catch (error) {
        console.error('Failed to reload place:', error);
      }
    }, 1000); // Delay 1s để backend kịp cập nhật
  };

  if(!place) return <div className="container">Đang tải…</div>;
  
  return (
    <div className="container" style={{ display:'grid', gridTemplateColumns:'1.2fr .8fr', gap:16 }}>
      <div>
        <div style={{ marginBottom: '16px' }}>
          <h1 style={{ marginBottom: '8px' }}>{place.name}</h1>
          
          {/* Category Badge */}
          {place.category && (
            <div style={{ 
              display: 'inline-block',
              padding: '4px 12px',
              backgroundColor: '#e1f5fe',
              color: '#0277bd',
              borderRadius: '16px',
              fontSize: '13px',
              fontWeight: '500',
              marginBottom: '12px'
            }}>
              🏷️ {CATEGORIES[place.category] || place.category}
            </div>
          )}
        </div>

        {/* Place Information Grid */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
          gap: '12px', 
          marginBottom: '16px' 
        }}>
          <div className="card" style={{ padding: '12px' }}>
            <h4 style={{ margin: '0 0 8px 0', color: '#475569' }}>📍 Địa chỉ</h4>
            <div>{place.address || 'Chưa cập nhật'}</div>
          </div>
          
          <div className="card" style={{ padding: '12px' }}>
            <h4 style={{ margin: '0 0 8px 0', color: '#475569' }}>🎟️ Giá vé</h4>
            <div style={{ fontWeight: '600', color: '#059669' }}>
              {formatMoney(place.ticket_price ?? place.ticket_fee ?? 0)}
            </div>
          </div>
          
          <div className="card" style={{ padding: '12px' }}>
            <h4 style={{ margin: '0 0 8px 0', color: '#475569' }}>🕗 Giờ mở cửa</h4>
            <div>{place.open_time && place.close_time ? `${place.open_time} - ${place.close_time}` : 'Chưa cập nhật'}</div>
          </div>
          
          {(place.website || place.phone) && (
            <div className="card" style={{ padding: '12px' }}>
              <h4 style={{ margin: '0 0 8px 0', color: '#475569' }}>📞 Liên hệ</h4>
              {place.phone && <div>📱 {place.phone}</div>}
              {place.website && (
                <div>
                  🌐 <a href={place.website} target="_blank" rel="noopener noreferrer" style={{ color: '#3b82f6' }}>
                    Website
                  </a>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Rating Summary */}
        {(averageRating > 0 && reviewCount > 0) ? (
          <div className="card" style={{ padding: '12px', marginBottom: '16px', backgroundColor: '#fef3c7' }}>
            <h4 style={{ margin: '0 0 8px 0', color: '#92400e' }}>⭐ Đánh giá tổng quan</h4>
            <div style={{ fontSize: '18px', fontWeight: '600', color: '#92400e' }}>
              {averageRating.toFixed(1)}/5 ⭐ ({reviewCount} đánh giá)
            </div>
          </div>
        ) : (place?.rating_avg && place?.reviews_count && Number(place.rating_avg) > 0) ? (
          <div className="card" style={{ padding: '12px', marginBottom: '16px', backgroundColor: '#fef3c7' }}>
            <h4 style={{ margin: '0 0 8px 0', color: '#92400e' }}>⭐ Đánh giá tổng quan</h4>
            <div style={{ fontSize: '18px', fontWeight: '600', color: '#92400e' }}>
              {Number(place.rating_avg).toFixed(1)}/5 ⭐ ({place.reviews_count} đánh giá)
            </div>
          </div>
        ) : (
          <div className="card" style={{ padding: '12px', marginBottom: '16px', backgroundColor: '#f8f9fa' }}>
            <h4 style={{ margin: '0 0 8px 0', color: '#64748b' }}>⭐ Đánh giá tổng quan</h4>
            <div style={{ fontSize: '14px', color: '#64748b', fontStyle: 'italic' }}>
              Chưa có đánh giá nào
            </div>
          </div>
        )}

        {place.image_url && (
          <img 
            src={place.image_url} 
            alt={place.name} 
            style={{ 
              marginBottom: '16px', 
              width:'100%', 
              maxHeight:360, 
              objectFit:'cover',
              borderRadius: '8px',
              border: '1px solid #e2e8f0'
            }}
          />
        )} 
        
        {/* Description */}
        {place.description && (
          <div className="card" style={{ padding: '16px', marginBottom: '16px' }}>
            <h3 style={{ marginTop: 0 }}>📝 Mô tả</h3>
            <p style={{ margin: 0, lineHeight: '1.6' }}>{place.description}</p>
          </div>
        )}

        {/* Location Coordinates */}
        {place.latitude && place.longitude && (
          <div className="card" style={{ padding: '12px', marginBottom: '16px' }}>
            <h4 style={{ margin: '0 0 8px 0', color: '#475569' }}>🗺️ Tọa độ</h4>
            <div style={{ fontSize: '14px', color: '#64748b' }}>
              Lat: {place.latitude}, Lng: {place.longitude}
            </div>
          </div>
        )}

        {/* Quán ăn gần đây */}
        {foods.length>0 && (
          <div className="card" style={{ marginTop:12 }}>
            <h3>🍜 Quán ăn gần đây</h3>
            <ul style={{ marginTop:8 }}>
              {foods.map(f=>(
                <li key={f.id} style={{ margin:'6px 0' }}>
                  <b>{f.name}</b> — {f.address} • {(f.distance_m/1000).toFixed(1)} km
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div>
        <div className="card">
          <h3>📝 Đánh giá địa điểm</h3>
          
          {user ? (
            <>
              <div style={{ 
                padding: '12px', 
                backgroundColor: '#fef3c7', 
                borderRadius: '6px', 
                marginBottom: '12px',
                fontSize: '14px',
                color: '#92400e'
              }}>
                ℹ️ Đánh giá sẽ được kiểm duyệt trước khi hiển thị công khai
              </div>
              
              <div style={{ display:'flex', gap:8, marginBottom: '12px' }}>
                <select 
                  value={rating} 
                  onChange={(e)=>setRating(+e.target.value)}
                  style={{ padding: '8px', borderRadius: '6px', border: '1px solid #d1d5db' }}
                >
                  {[1,2,3,4,5].map(x=> (
                    <option key={x} value={x}>{x} ⭐</option>
                  ))}
                </select>
              </div>
              
              <textarea
                className="input" 
                placeholder="Chia sẻ trải nghiệm của bạn về địa điểm này..."
                value={comment} 
                onChange={(e)=>setComment(e.target.value)}
                rows={3}
                style={{ width: '100%', marginBottom: '12px', resize: 'vertical' }}
              />
              
              <button 
                className="btn" 
                onClick={submit}
                disabled={submittingReview || !comment.trim()}
                style={{ 
                  width: '100%',
                  opacity: submittingReview || !comment.trim() ? 0.6 : 1 
                }}
              >
                {submittingReview ? 'Đang gửi...' : 'Gửi đánh giá'}
              </button>
            </>
          ) : (
            <div style={{ 
              textAlign: 'center', 
              padding: '20px', 
              color: '#64748b',
              backgroundColor: '#f8f9fa',
              borderRadius: '6px'
            }}>
              Vui lòng đăng nhập để đánh giá địa điểm
            </div>
          )}
          
          <div style={{ marginTop:16 }}>
            <ReviewManagement 
              placeId={id} 
              onReviewUpdate={handleReviewUpdate}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
