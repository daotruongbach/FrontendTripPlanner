import { Link } from 'react-router-dom';

export default function Footer(){
  return (
    <footer
      style={{
        background:'#0f172a',
        color:'#e2e8f0',
        padding:'24px 60px',     // ⟵ thêm 30px hai bên
        marginTop:24
      }}
    >
      <div className="container" style={{ display:'flex', gap:24, justifyContent:'space-between' }}>
        <div>
          <h4>Hỗ trợ</h4>
          <Link 
            to="/privacy" 
            style={{ 
              color: '#e2e8f0', 
              textDecoration: 'none',
              display: 'block',
              marginBottom: '8px',
              transition: 'color 0.2s'
            }}
            onMouseEnter={(e) => e.target.style.color = '#3b82f6'}
            onMouseLeave={(e) => e.target.style.color = '#e2e8f0'}
          >
            📄 Chính sách bảo mật
          </Link>
          <Link 
            to="/terms" 
            style={{ 
              color: '#e2e8f0', 
              textDecoration: 'none',
              display: 'block',
              transition: 'color 0.2s'
            }}
            onMouseEnter={(e) => e.target.style.color = '#3b82f6'}
            onMouseLeave={(e) => e.target.style.color = '#e2e8f0'}
          >
            📑 Điều khoản sử dụng
          </Link>
        </div>
        <div>
          <h4>Liên hệ</h4>
          <div>📧 contact@tripplanner.vn</div>
          <div>📞 +84 123 456 789</div>
          <div>🕘 24/7 Hỗ trợ trực tuyến</div>
        </div>
      </div>

      <div className="container" style={{ borderTop:'1px solid #334155', marginTop:12, paddingTop:12, textAlign:'center' }}>
        © 2025 Dao Truong Bach | TripPlanner. Tất cả quyền được bảo lưu.
      </div>
    </footer>
  );
}
