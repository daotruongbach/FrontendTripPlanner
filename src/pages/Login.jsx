import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Toast from '../components/Toast';

export default function Login(){
  const { login } = useAuth(); 
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    
    if (!email.trim() || !password.trim()) {
      Toast.error('Vui lòng nhập đầy đủ thông tin');
      return;
    }
    
    setLoading(true);
    try {
      await login(email, password);
      Toast.success('Đăng nhập thành công!');
      nav('/feed');
    } catch (error) {
      console.error('Login error:', error);
      Toast.error('Đăng nhập thất bại: ' + (error.response?.data?.detail || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#f8fafc',
      padding: '20px'
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        padding: '32px',
        width: '100%',
        maxWidth: '400px',
        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)'
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <h1 style={{ 
            fontSize: '28px', 
            fontWeight: 'bold', 
            margin: '0 0 8px 0',
            color: '#1e293b'
          }}>
            Đăng nhập
          </h1>
          <p style={{ 
            color: '#64748b', 
            margin: 0,
            fontSize: '14px'
          }}>
            Chào mừng trở lại! Vui lòng đăng nhập vào tài khoản của bạn.
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={submit}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '6px', 
              fontWeight: 500,
              color: '#374151',
              fontSize: '14px'
            }}>
              Email hoặc số điện thoại
            </label>
            <input 
              type="email"
              className="input"
              placeholder="Nhập email của bạn"
              value={email} 
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              style={{ 
                width: 'calc(100% - 32px)',
                padding: '12px 16px',
                fontSize: '16px',
                boxSizing: 'border-box'
              }}
              required
            />
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '6px', 
              fontWeight: 500,
              color: '#374151',
              fontSize: '14px'
            }}>
              Mật khẩu
            </label>
            <div style={{ position: 'relative' }}>
              <input 
                type={showPassword ? 'text' : 'password'}
                className="input"
                placeholder="Nhập mật khẩu"
                value={password} 
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                style={{ 
                  width: 'calc(100% - 32px)',
                  padding: '12px 48px 12px 16px',
                  fontSize: '16px',
                  boxSizing: 'border-box'
                }}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#64748b',
                  fontSize: '14px',
                  padding: '4px',
                  zIndex: 1
                }}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            marginBottom: '24px'
          }}>
            <label style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px',
              fontSize: '14px',
              color: '#64748b',
              cursor: 'pointer'
            }}>
              <input type="checkbox" />
              Ghi nhớ đăng nhập
            </label>
            <Link 
              to="/forgot-password"
              style={{ 
                color: '#3b82f6', 
                textDecoration: 'none',
                fontSize: '14px',
                fontWeight: 500
              }}
            >
              Quên mật khẩu?
            </Link>
          </div>

          <button 
            type="submit"
            className="btn"
            disabled={loading}
            style={{
              width: '100%',
              padding: '12px',
              fontSize: '16px',
              fontWeight: 600,
              backgroundColor: loading ? '#94a3b8' : '#3b82f6',
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </button>
        </form>

        {/* Divider */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          margin: '24px 0',
          gap: '12px'
        }}>
          <div style={{ flex: 1, height: '1px', backgroundColor: '#e2e8f0' }}></div>
          <span style={{ color: '#64748b', fontSize: '14px' }}>hoặc</span>
          <div style={{ flex: 1, height: '1px', backgroundColor: '#e2e8f0' }}></div>
        </div>

        {/* Register Link */}
        <div style={{ textAlign: 'center' }}>
          <span style={{ color: '#64748b', fontSize: '14px' }}>
            Chưa có tài khoản? 
          </span>
          {' '}
          <Link 
            to="/register"
            style={{ 
              color: '#3b82f6', 
              textDecoration: 'none',
              fontWeight: 600,
              fontSize: '14px'
            }}
          >
            Tạo tài khoản mới
          </Link>
        </div>
      </div>
    </div>
  );
}