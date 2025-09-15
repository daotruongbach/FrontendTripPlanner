import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register as apiRegister } from '../api/auth';
import Toast from '../components/Toast';

export default function Register(){
  const nav = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    first_name: '',
    last_name: '',
    date_of_birth: '',
    is_student: false,
    customer_type: null
  });

  // Customer type options
  const customerTypes = [
    { value: null, label: '-- Tự động gợi ý theo tuổi --' },
    { value: 1, label: 'Trẻ em (<6 tuổi)' },
    { value: 2, label: 'Học sinh/Sinh viên (<23 tuổi)' },
    { value: 3, label: 'Người lớn (23-60 tuổi)' },
    { value: 4, label: 'Người già (>60 tuổi)' }
  ];

  // Calculate age from date of birth
  const calculateAge = (dateOfBirth) => {
    if (!dateOfBirth) return null;
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return Math.max(age, 0);
  };

  // Auto-suggest customer type based on age and student status
  useEffect(() => {
    if (formData.date_of_birth) {
      const age = calculateAge(formData.date_of_birth);
      if (age !== null) {
        let suggestedType = null;
        
        if (age <= 5) {
          suggestedType = 1; // Child
        } else if (age <= 22) {
          suggestedType = formData.is_student ? 2 : 3; // Student or Adult
        } else if (age <= 60) {
          suggestedType = 3; // Adult
        } else {
          suggestedType = 4; // Senior
        }
        
        // Only auto-set if user hasn't manually selected
        if (formData.customer_type === null) {
          setFormData(prev => ({ ...prev, customer_type: suggestedType }));
        }
      }
    }
  }, [formData.date_of_birth, formData.is_student]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Reset customer_type to null when date_of_birth or is_student changes
    // so auto-suggestion can work
    if (field === 'date_of_birth' || field === 'is_student') {
      setFormData(prev => ({ ...prev, customer_type: null }));
    }
  };

  const validateForm = () => {
    if (!formData.email.trim()) {
      Toast.error('Vui lòng nhập email');
      return false;
    }
    
    if (!formData.email.includes('@')) {
      Toast.error('Email không hợp lệ');
      return false;
    }
    
    if (!formData.password) {
      Toast.error('Vui lòng nhập mật khẩu');
      return false;
    }
    
    if (formData.password.length < 8) {
      Toast.error('Mật khẩu phải có ít nhất 8 ký tự');
      return false;
    }
    
    if (formData.password !== formData.confirmPassword) {
      Toast.error('Mật khẩu xác nhận không khớp');
      return false;
    }
    
    if (!formData.first_name.trim() || !formData.last_name.trim()) {
      Toast.error('Vui lòng nhập đầy đủ họ và tên');
      return false;
    }
    
    if (formData.date_of_birth) {
      const age = calculateAge(formData.date_of_birth);
      if (age !== null && age > 120) {
        Toast.error('Ngày sinh không hợp lý (>120 tuổi)');
        return false;
      }
      
      if (new Date(formData.date_of_birth) > new Date()) {
        Toast.error('Ngày sinh không được ở tương lai');
        return false;
      }
    }
    
    return true;
  };

  const submit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);
    
    try {
      // Prepare data for backend (remove confirmPassword)
      const { confirmPassword, ...registrationData } = formData;
      
      await apiRegister(registrationData);
      Toast.success('Đăng ký thành công! Vui lòng đăng nhập.');
      nav('/login');
    } catch (error) {
      console.error('Registration error:', error);
      const errorMessage = error.response?.data?.detail || 
                          error.response?.data?.email?.[0] || 
                          error.message || 
                          'Có lỗi xảy ra khi đăng ký';
      Toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const currentAge = formData.date_of_birth ? calculateAge(formData.date_of_birth) : null;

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
        maxWidth: '500px',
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
            Tạo tài khoản mới
          </h1>
          <p style={{ 
            color: '#64748b', 
            margin: 0,
            fontSize: '14px'
          }}>
            Điền thông tin để tạo tài khoản TripPlanner của bạn
          </p>
        </div>

        {/* Registration Form */}
        <form onSubmit={submit}>
          {/* Personal Information */}
          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ 
              fontSize: '16px', 
              fontWeight: 600, 
              margin: '0 0 16px 0',
              color: '#374151'
            }}>
              📝 Thông tin cá nhân
            </h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
              <div>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '6px', 
                  fontWeight: 500,
                  color: '#374151',
                  fontSize: '14px'
                }}>
                  Họ <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input 
                  type="text"
                  className="input"
                  placeholder="Nhập họ của bạn"
                  value={formData.first_name} 
                  onChange={(e) => handleInputChange('first_name', e.target.value)}
                  disabled={loading}
                  required
                />
              </div>
              
              <div>
                <label style={{ 
                  display: 'block', 
                  marginBottom: '6px', 
                  fontWeight: 500,
                  color: '#374151',
                  fontSize: '14px'
                }}>
                  Tên <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input 
                  type="text"
                  className="input"
                  placeholder="Nhập tên của bạn"
                  value={formData.last_name} 
                  onChange={(e) => handleInputChange('last_name', e.target.value)}
                  disabled={loading}
                  required
                />
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ 
                display: 'block', 
                marginBottom: '6px', 
                fontWeight: 500,
                color: '#374151',
                fontSize: '14px'
              }}>
                Ngày sinh {currentAge !== null && <span style={{ color: '#64748b' }}>({currentAge} tuổi)</span>}
              </label>
              <input 
                type="date"
                className="input"
                value={formData.date_of_birth} 
                onChange={(e) => handleInputChange('date_of_birth', e.target.value)}
                disabled={loading}
                max={new Date().toISOString().split('T')[0]}
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '8px',
                fontSize: '14px',
                fontWeight: 500,
                color: '#374151',
                cursor: 'pointer'
              }}>
                <input 
                  type="checkbox" 
                  checked={formData.is_student}
                  onChange={(e) => handleInputChange('is_student', e.target.checked)}
                  disabled={loading}
                />
                🎓 Tôi là học sinh/sinh viên
              </label>
            </div>

            <div>
              <label style={{ 
                display: 'block', 
                marginBottom: '6px', 
                fontWeight: 500,
                color: '#374151',
                fontSize: '14px'
              }}>
                Loại khách hàng
              </label>
              <select
                className="input"
                value={formData.customer_type || ''}
                onChange={(e) => handleInputChange('customer_type', e.target.value || null)}
                disabled={loading}
              >
                {customerTypes.map(type => (
                  <option key={type.value} value={type.value || ''}>
                    {type.label}
                  </option>
                ))}
              </select>
              <p style={{ fontSize: '12px', color: '#64748b', margin: '4px 0 0 0' }}>
                💡 Hệ thống sẽ tự động gợi ý dựa trên tuổi và trạng thái học sinh/sinh viên
              </p>
            </div>
          </div>

          {/* Account Information */}
          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ 
              fontSize: '16px', 
              fontWeight: 600, 
              margin: '0 0 16px 0',
              color: '#374151'
            }}>
              🔐 Thông tin tài khoản
            </h3>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ 
                display: 'block', 
                marginBottom: '6px', 
                fontWeight: 500,
                color: '#374151',
                fontSize: '14px'
              }}>
                Email <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <input 
                type="email"
                className="input"
                placeholder="example@email.com"
                value={formData.email} 
                onChange={(e) => handleInputChange('email', e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ 
                display: 'block', 
                marginBottom: '6px', 
                fontWeight: 500,
                color: '#374151',
                fontSize: '14px'
              }}>
                Mật khẩu <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <div style={{ position: 'relative' }}>
                <input 
                  type={showPassword ? 'text' : 'password'}
                  className="input"
                  placeholder="Ít nhất 8 ký tự"
                  value={formData.password} 
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  disabled={loading}
                  style={{ 
                    paddingRight: '48px',
                    width: 'calc(100% - 32px)',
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

            <div>
              <label style={{ 
                display: 'block', 
                marginBottom: '6px', 
                fontWeight: 500,
                color: '#374151',
                fontSize: '14px'
              }}>
                Xác nhận mật khẩu <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <div style={{ position: 'relative' }}>
                <input 
                  type={showConfirmPassword ? 'text' : 'password'}
                  className="input"
                  placeholder="Nhập lại mật khẩu"
                  value={formData.confirmPassword} 
                  onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                  disabled={loading}
                  style={{ 
                    paddingRight: '48px',
                    width: 'calc(100% - 32px)',
                    boxSizing: 'border-box'
                  }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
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
                  {showConfirmPassword ? '🙈' : '👁️'}
                </button>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <button 
            type="submit"
            className="btn"
            disabled={loading}
            style={{
              width: '100%',
              padding: '12px',
              fontSize: '16px',
              fontWeight: 600,
              backgroundColor: loading ? '#94a3b8' : '#22c55e',
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? 'Đang tạo tài khoản...' : '✨ Tạo tài khoản'}
          </button>
        </form>

        {/* Login Link */}
        <div style={{ textAlign: 'center', marginTop: '24px' }}>
          <span style={{ color: '#64748b', fontSize: '14px' }}>
            Đã có tài khoản? 
          </span>
          {' '}
          <Link 
            to="/login"
            style={{ 
              color: '#3b82f6', 
              textDecoration: 'none',
              fontWeight: 600,
              fontSize: '14px'
            }}
          >
            Đăng nhập ngay
          </Link>
        </div>
      </div>
    </div>
  );
}