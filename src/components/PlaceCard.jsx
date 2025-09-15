import { formatMoney } from '../utils/format';
import { useNavigate } from 'react-router-dom';

export default function PlaceCard({ place, onAdd, isUsingReco = false }){
  const navigate = useNavigate();

  // Consistent price logic như PlacesList - kiểm tra nhiều field hơn
  const priceOf = (p) => {
    const price = p?.ticket_price ?? p?.ticket_fee ?? p?.admission_fee ?? p?.entry_fee ?? p?.price ?? 0;
    console.log('🎟 Price check for', p?.name, ':', {
      ticket_price: p?.ticket_price,
      ticket_fee: p?.ticket_fee, 
      admission_fee: p?.admission_fee,
      entry_fee: p?.entry_fee,
      price: p?.price,
      result: price
    });
    return price;
  };

  const handleCardClick = (e) => {
    // Don't navigate if clicking the "Add" button
    if (e.target.closest('button')) return;
    navigate(`/places/${place.id}`);
  };

  return (
    <div 
      className="card" 
      onClick={handleCardClick}
      style={{ 
        overflow:'hidden', 
        cursor: 'pointer',
        transition: 'transform 0.2s, box-shadow 0.2s',
        position: 'relative', // For absolute positioning of badges
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
        }
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '';
      }}
    >
      {/* Rank and Score badges */}
      <div style={{
        position: 'absolute',
        top: '8px',
        right: '8px',
        zIndex: 10,
        display: 'flex',
        flexDirection: 'column',
        gap: '4px'
      }}>
        {/* Rank badge */}
        {(place.rank || place.calculatedRank) && (
          <div style={{
            backgroundColor: '#dc2626',
            color: 'white',
            padding: '4px 8px',
            borderRadius: '12px',
            fontSize: '11px',
            fontWeight: 'bold',
            textAlign: 'center',
            boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
          }}>
            #{place.rank || place.calculatedRank}
          </div>
        )}
        
        {/* Score badge */}
        {place.score && (
          <div style={{
            backgroundColor: '#059669',
            color: 'white',
            padding: '4px 8px',
            borderRadius: '12px',
            fontSize: '11px',
            fontWeight: 'bold',
            textAlign: 'center',
            boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
          }}>
            {Number(place.score).toFixed(2)}
          </div>
        )}
      </div>
      {place.image_url && (
        <img 
          src={place.image_url} 
          alt={place.name} 
          style={{ 
            width:'100%', 
            height:140, 
            objectFit:'cover',
            transition: 'transform 0.2s'
          }}
        />
      )} 
      <div style={{ padding:12 }}>
        <div className="title" style={{ marginBottom: '4px' }}>{place.name}</div>
        <div style={{ color:'#64748b', fontSize:13, marginBottom: '8px' }}>{place.address}</div>
        
        {/* Category badge */}
        {place.category && (
          <div style={{ 
            display: 'inline-block',
            padding: '2px 8px',
            backgroundColor: '#e1f5fe',
            color: '#0277bd',
            borderRadius: '12px',
            fontSize: '11px',
            fontWeight: '500',
            marginBottom: '8px'
          }}>
            {place.category}
          </div>
        )}
        
        {/* Chỉ hiển thị giá và thời gian khi KHÔNG dùng reco API */}
        {!isUsingReco && (
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom: onAdd ? '8px' : '0' }}>
            <span style={{ fontSize: '13px' }}>🎟 {priceOf(place) ? formatMoney(priceOf(place)) : 'Miễn phí'}</span>
            <span style={{ fontSize: '13px' }}>🕗 {place.open_time} - {place.close_time}</span>
          </div>
        )}
        
        {/* Rating display */}
        {place.rating_avg && place.reviews_count && Number(place.rating_avg) > 0 ? (
          <div style={{ 
            fontSize: '12px', 
            color: '#64748b', 
            marginBottom: onAdd ? '8px' : '0' 
          }}>
            ⭐ {Number(place.rating_avg).toFixed(1)} ({place.reviews_count} đánh giá)
          </div>
        ) : null}
        
        {onAdd && (
          <button 
            className="btn" 
            style={{ width:'100%', marginTop:8 }} 
            onClick={(e) => {
              e.stopPropagation(); // Prevent card click
              onAdd();
            }}
          >
            ➕ Thêm vào lịch trình
          </button>
        )}
      </div>
    </div>
  );
}