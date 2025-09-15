import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Home(){
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div style={{ 
      minHeight: 'calc(100vh - 120px)', // Trừ đi height của header và footer
      background: `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.7)), url('https://res.cloudinary.com/dvrlmtqvl/image/upload/v1756151240/%E1%BA%A3nh_n%E1%BB%81n_yj6xtw.jpg')`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '40px 20px',
      position: 'relative'
    }}>
      
      {/* Hero Content */}
      <div style={{
        textAlign: 'center',
        color: 'white',
        maxWidth: '900px',
        zIndex: 2
      }} 
      className="animate-fade-scale">
        <h1 style={{
          fontSize: 'clamp(2.5rem, 6vw, 4.5rem)',
          fontWeight: '700',
          marginBottom: '20px',
          textShadow: '2px 2px 4px rgba(0, 0, 0, 0.8)',
          lineHeight: '1.2'
        }}>
          🌎 Khám phá thế giới cùng chúng tôi!
        </h1>
        
        <p style={{
          fontSize: 'clamp(1.1rem, 2.5vw, 1.4rem)',
          lineHeight: '1.6',
          marginBottom: '40px',
          textShadow: '1px 1px 2px rgba(0, 0, 0, 0.8)',
          fontWeight: '300',
          opacity: '0.95',
          maxWidth: '600px',
          margin: '0 auto 40px auto'
        }} 
        className="animate-fade-up animate-delay-1">
          Lập kế hoạch du lịch thông minh, chia sẻ trải nghiệm và tạo nên những kỷ niệm đáng nhớ.
        </p>

        <div style={{
          display: 'flex',
          gap: '20px',
          justifyContent: 'center',
          flexWrap: 'wrap',
          marginBottom: '60px'
        }} 
        className="hero-buttons animate-fade-up animate-delay-2">
          {!user ? (
            <>
              <button 
                onClick={() => navigate('/register')}
                style={{
                  backgroundColor: '#3b82f6',
                  color: 'white',
                  border: 'none',
                  padding: '16px 32px',
                  borderRadius: '25px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  boxShadow: '0 6px 20px rgba(59, 130, 246, 0.4)',
                  transition: 'all 0.3s ease',
                  minWidth: '160px'
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 8px 25px rgba(59, 130, 246, 0.5)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 6px 20px rgba(59, 130, 246, 0.4)';
                }}
              >
                🚀 Bắt đầu ngay
              </button>
              <button 
                onClick={() => navigate('/login')}
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  color: 'white',
                  border: '2px solid rgba(255, 255, 255, 0.7)',
                  padding: '14px 30px',
                  borderRadius: '25px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  backdropFilter: 'blur(10px)',
                  transition: 'all 0.3s ease',
                  minWidth: '160px'
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.3)';
                  e.target.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.2)';
                  e.target.style.transform = 'translateY(0)';
                }}
              >
                🔑 Đăng nhập
              </button>
            </>
          ) : (
            <>
              <button 
                onClick={() => navigate('/places-list')}
                style={{
                  backgroundColor: '#10b981',
                  color: 'white',
                  border: 'none',
                  padding: '16px 32px',
                  borderRadius: '25px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  boxShadow: '0 6px 20px rgba(16, 185, 129, 0.4)',
                  transition: 'all 0.3s ease',
                  minWidth: '180px'
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 8px 25px rgba(16, 185, 129, 0.5)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 6px 20px rgba(16, 185, 129, 0.4)';
                }}
              >
                🗺️ Lập kế hoạch du lịch
              </button>
              <button 
                onClick={() => navigate('/feed')}
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  color: 'white',
                  border: '2px solid rgba(255, 255, 255, 0.7)',
                  padding: '14px 30px',
                  borderRadius: '25px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  backdropFilter: 'blur(10px)',
                  transition: 'all 0.3s ease',
                  minWidth: '180px'
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.3)';
                  e.target.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.2)';
                  e.target.style.transform = 'translateY(0)';
                }}
              >
                🌟 Khám phá bảng tin
              </button>
            </>
          )}
        </div>

        {/* Features Grid - 3 cards cùng 1 hàng */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '15px',
          marginTop: '40px',
          maxWidth: '1200px',
          margin: '40px auto 0',
          flexWrap: 'nowrap', // Không cho phép xuống hàng
          overflow: 'hidden' // Ẩn phần thừa nếu có
        }} 
        className="features-grid animate-fade-up animate-delay-3">
          <div 
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.15)',
              padding: '20px 16px',
              borderRadius: '12px',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              transition: 'all 0.3s ease',
              textAlign: 'center',
              flex: '1',
              minWidth: '0', // Cho phép co lại
              maxWidth: 'none',
              cursor: 'pointer'
            }}
            onClick={() => navigate('/places-list')}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-5px)';
              e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.2)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.15)';
            }}
          >
            <div style={{ fontSize: '40px', marginBottom: '12px' }}>🗺️</div>
            <h3 style={{ 
              fontSize: '16px', 
              fontWeight: '600', 
              marginBottom: '8px',
              color: 'white',
              textAlign: 'center'
            }}>
              Lập kế hoạch thông minh
            </h3>
            <p style={{ 
              fontSize: '13px', 
              lineHeight: '1.4',
              color: 'rgba(255, 255, 255, 0.9)',
              textAlign: 'center',
              margin: 0
            }}>
              Tạo lịch trình du lịch tự động với tính toán chi phí, thời gian và khoảng cách di chuyển tối ưu.
            </p>
          </div>

          <div style={{
            backgroundColor: 'rgba(255, 255, 255, 0.15)',
            padding: '20px 16px',
            borderRadius: '12px',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            transition: 'all 0.3s ease',
            textAlign: 'center',
            flex: '1',
            minWidth: '0',
            maxWidth: 'none'
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = 'translateY(-5px)';
            e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.2)';
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'translateY(0)';
            e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.15)';
          }}
          >
            <div style={{ fontSize: '40px', marginBottom: '12px' }}>🌟</div>
            <h3 style={{ 
              fontSize: '16px', 
              fontWeight: '600', 
              marginBottom: '8px',
              color: 'white',
              textAlign: 'center'
            }}>
              Khám phá địa điểm
            </h3>
            <p style={{ 
              fontSize: '13px', 
              lineHeight: '1.4',
              color: 'rgba(255, 255, 255, 0.9)',
              textAlign: 'center',
              margin: 0
            }}>
              Tìm kiếm hàng ngàn địa điểm du lịch với đánh giá chân thực từ cộng đồng du lịch.
            </p>
          </div>

          <div style={{
            backgroundColor: 'rgba(255, 255, 255, 0.15)',
            padding: '20px 16px',
            borderRadius: '12px',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            transition: 'all 0.3s ease',
            textAlign: 'center',
            flex: '1',
            minWidth: '0',
            maxWidth: 'none'
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = 'translateY(-5px)';
            e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.2)';
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'translateY(0)';
            e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.15)';
          }}
          >
            <div style={{ fontSize: '40px', marginBottom: '12px' }}>💬</div>
            <h3 style={{ 
              fontSize: '16px', 
              fontWeight: '600', 
              marginBottom: '8px',
              color: 'white',
              textAlign: 'center'
            }}>
              Chia sẻ trải nghiệm
            </h3>
            <p style={{ 
              fontSize: '13px', 
              lineHeight: '1.4',
              color: 'rgba(255, 255, 255, 0.9)',
              textAlign: 'center',
              margin: 0
            }}>
              Kết nối với cộng đồng du lịch, chia sẻ câu chuyện và nhận gợi ý từ các bạn du lịch.
            </p>
          </div>
        </div>
      </div>

      {/* CSS animations */}
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fadeInScale {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        .animate-fade-up {
          animation: fadeInUp 0.8s ease-out;
        }

        .animate-fade-scale {
          animation: fadeInScale 1s ease-out;
        }

        .animate-delay-1 {
          animation-delay: 0.2s;
          animation-fill-mode: both;
        }

        .animate-delay-2 {
          animation-delay: 0.4s;
          animation-fill-mode: both;
        }

        .animate-delay-3 {
          animation-delay: 0.6s;
          animation-fill-mode: both;
        }

        /* Responsive adjustments */
        @media (max-width: 768px) {
          .features-grid {
            flex-wrap: wrap !important;
            gap: 10px !important;
            margin-top: 30px !important;
          }
          
          .features-grid > div {
            flex: 1 1 calc(33.333% - 10px) !important;
            min-width: 0 !important;
            font-size: 12px !important;
          }
          
          .hero-buttons {
            flex-direction: column !important;
            align-items: center !important;
            gap: 15px !important;
          }
        }

        @media (max-width: 600px) {
          .features-grid {
            flex-direction: column !important;
          }
          
          .features-grid > div {
            flex: none !important;
          }
        }

        @media (max-width: 480px) {
          .hero-content {
            padding: 0 15px !important;
          }
        }
      `}</style>
    </div>
  );
}