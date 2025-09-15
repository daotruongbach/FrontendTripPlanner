import { useEffect, useState } from 'react';
import { listItineraries, deleteItinerary } from '../api/itineraries';
import { Link } from 'react-router-dom';

export default function PlannedItineraries(){
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { 
    (async () => { 
      try {
        const r = await listItineraries(); 
        setItems(r.data.results ?? r.data);
      } catch (error) {
        console.error('Error loading itineraries:', error);
      } finally {
        setLoading(false);
      }
    })(); 
  }, []);

  const del = async (id) => { 
    if (!confirm('Xoá lịch trình này?')) return; 
    try {
      await deleteItinerary(id); 
      setItems(prev => prev.filter(x => x.id !== id));
    } catch (error) {
      console.error('Error deleting itinerary:', error);
      alert('Có lỗi khi xóa lịch trình');
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '60px 20px' }}>
        <div style={{ fontSize: '24px', marginBottom: '16px' }}>⏳</div>
        <div style={{ color: '#6b7280' }}>Đang tải lịch trình...</div>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: '900px', margin: '0 auto', padding: '20px' }}>
      {/* Header đẹp */}
      <div style={{ 
        textAlign: 'center', 
        marginBottom: '40px',
        padding: '30px 20px',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: '20px',
        color: 'white'
      }}>
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>🗺️</div>
        <h1 style={{ 
          fontSize: '32px', 
          fontWeight: '700', 
          margin: '0 0 12px 0',
          textShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          Lịch trình của tôi
        </h1>
        <p style={{ 
          fontSize: '16px', 
          opacity: '0.9', 
          margin: 0,
          fontWeight: '300'
        }}>
          Quản lý và khám phá các chuyến đi đã lên kế hoạch
        </p>
      </div>

      {/* Danh sách lịch trình */}
      {items.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          backgroundColor: '#f8fafc',
          borderRadius: '16px',
          border: '2px dashed #e2e8f0'
        }}>
          <div style={{ fontSize: '64px', marginBottom: '20px', opacity: '0.5' }}>📅</div>
          <h3 style={{ 
            fontSize: '20px', 
            color: '#374151', 
            marginBottom: '12px',
            fontWeight: '600'
          }}>
            Chưa có lịch trình nào
          </h3>
          <p style={{ 
            color: '#6b7280', 
            marginBottom: '24px',
            fontSize: '16px'
          }}>
            Hãy bắt đầu tạo lịch trình đầu tiên của bạn!
          </p>
          <Link 
            to="/places-list"
            style={{
              display: 'inline-block',
              padding: '12px 24px',
              backgroundColor: '#3b82f6',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '12px',
              fontWeight: '600',
              transition: 'all 0.3s ease',
              boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = '#2563eb';
              e.target.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = '#3b82f6';
              e.target.style.transform = 'translateY(0)';
            }}
          >
            🚀 Tạo lịch trình mới
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '20px' }}>
          {items.map(it => (
            <div 
              key={it.id} 
              style={{
                backgroundColor: 'white',
                borderRadius: '16px',
                padding: '24px',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
                border: '1px solid #f1f5f9',
                transition: 'all 0.3s ease',
                position: 'relative',
                overflow: 'hidden'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-4px)';
                e.target.style.boxShadow = '0 8px 30px rgba(0, 0, 0, 0.12)';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.08)';
              }}
            >
              {/* Gradient accent */}
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '4px',
                background: 'linear-gradient(90deg, #3b82f6, #8b5cf6, #06b6d4)'
              }} />
              
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '16px'
              }}>
                <div style={{ flex: 1, minWidth: '200px' }}>
                  <div style={{ 
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    marginBottom: '8px'
                  }}>
                    <div style={{
                      width: '12px',
                      height: '12px',
                      borderRadius: '50%',
                      backgroundColor: '#10b981'
                    }} />
                    <h3 style={{ 
                      fontWeight: '700',
                      fontSize: '20px',
                      margin: 0,
                      color: '#111827'
                    }}>
                      {it.name}
                    </h3>
                  </div>
                  <div style={{ 
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '14px', 
                    color: '#6b7280',
                    marginBottom: '12px'
                  }}>
                    <span>🆔</span>
                    <span>#{it.id}</span>
                    {it.created_at && (
                      <>
                        <span>•</span>
                        <span>📅 {new Date(it.created_at).toLocaleDateString('vi-VN')}</span>
                      </>
                    )}
                  </div>
                  {it.description && (
                    <p style={{ 
                      color: '#4b5563',
                      fontSize: '15px',
                      margin: 0,
                      lineHeight: '1.5'
                    }}>
                      {it.description}
                    </p>
                  )}
                </div>
                
                <div style={{ 
                  display: 'flex', 
                  gap: '12px',
                  alignItems: 'center'
                }}>
                  <Link 
                    to={`/itinerary/${it.id}`}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '10px 20px',
                      backgroundColor: '#3b82f6',
                      color: 'white',
                      textDecoration: 'none',
                      borderRadius: '12px',
                      fontSize: '14px',
                      fontWeight: '600',
                      transition: 'all 0.3s ease',
                      boxShadow: '0 2px 8px rgba(59, 130, 246, 0.3)'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.backgroundColor = '#2563eb';
                      e.target.style.transform = 'translateY(-1px)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.backgroundColor = '#3b82f6';
                      e.target.style.transform = 'translateY(0)';
                    }}
                  >
                    <span>👁️</span>
                    <span>Xem chi tiết</span>
                  </Link>
                  
                  <button 
                    onClick={() => del(it.id)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '10px 16px',
                      backgroundColor: '#fef2f2',
                      color: '#dc2626',
                      border: '1px solid #fecaca',
                      borderRadius: '12px',
                      fontSize: '14px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.backgroundColor = '#dc2626';
                      e.target.style.color = 'white';
                      e.target.style.transform = 'translateY(-1px)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.backgroundColor = '#fef2f2';
                      e.target.style.color = '#dc2626';
                      e.target.style.transform = 'translateY(0)';
                    }}
                  >
                    <span>🗑️</span>
                    <span>Xóa</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Quick actions */}
      {items.length > 0 && (
        <div style={{
          textAlign: 'center',
          marginTop: '40px',
          padding: '20px'
        }}>
          <Link 
            to="/places-list"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '14px 28px',
              backgroundColor: 'white',
              color: '#3b82f6',
              textDecoration: 'none',
              borderRadius: '16px',
              fontSize: '16px',
              fontWeight: '600',
              border: '2px solid #3b82f6',
              transition: 'all 0.3s ease',
              boxShadow: '0 4px 12px rgba(59, 130, 246, 0.2)'
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = '#3b82f6';
              e.target.style.color = 'white';
              e.target.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = 'white';
              e.target.style.color = '#3b82f6';
              e.target.style.transform = 'translateY(0)';
            }}
          >
            <span>➕</span>
            <span>Tạo lịch trình mới</span>
          </Link>
        </div>
      )}
    </div>
  );
}