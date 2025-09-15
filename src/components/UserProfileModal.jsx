import { useState, useEffect } from 'react';
import { me, updateMe, changePassword } from '../api/auth';
import Toast from './Toast';

export default function UserProfileModal({ isOpen, onClose, user, onUserUpdate }) {
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);
  
  // Profile form state
  const [profileForm, setProfileForm] = useState({
    first_name: '',
    last_name: '',
    date_of_birth: '',
    is_student: false,
    customer_type: null
  });

  // Password form state
  const [passwordForm, setPasswordForm] = useState({
    old_password: '',
    new_password: '',
    confirm_password: ''
  });

  // Customer type options
  const customerTypes = [
    { value: 1, label: 'Trẻ em (<6)' },
    { value: 2, label: 'HSSV (<23)' },
    { value: 3, label: 'Người lớn' },
    { value: 4, label: 'Người già (>60)' }
  ];

  useEffect(() => {
    if (isOpen && user) {
      setProfileForm({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        date_of_birth: user.date_of_birth || '',
        is_student: user.is_student || false,
        customer_type: user.customer_type || null
      });
    }
  }, [isOpen, user]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await updateMe(profileForm);
      onUserUpdate(response.data);
      Toast.success('Cập nhật thông tin thành công!');
    } catch (error) {
      console.error('Update profile error:', error);
      Toast.error('Có lỗi khi cập nhật: ' + (error.response?.data?.detail || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      Toast.error('Mật khẩu xác nhận không khớp');
      return;
    }
    
    setLoading(true);
    
    try {
      await changePassword(passwordForm.old_password, passwordForm.new_password);
      Toast.success('Đổi mật khẩu thành công!');
      setPasswordForm({ old_password: '', new_password: '', confirm_password: '' });
    } catch (error) {
      console.error('Change password error:', error);
      Toast.error('Có lỗi khi đổi mật khẩu: ' + (error.response?.data?.detail || error.message));
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        width: '90%',
        maxWidth: '600px',
        maxHeight: '80vh',
        overflow: 'auto',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
      }}>
        {/* Header */}
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid #e2e8f0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 600 }}>
            Tài khoản của tôi
          </h2>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '24px',
              cursor: 'pointer',
              color: '#64748b'
            }}
          >
            ×
          </button>
        </div>

        {/* User Info Banner */}
        <div style={{
          padding: '20px 24px',
          backgroundColor: '#f8fafc',
          borderBottom: '1px solid #e2e8f0'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              backgroundColor: '#3b82f6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '24px',
              fontWeight: 'bold'
            }}>
              {user?.first_name?.[0] || user?.email?.[0] || 'U'}
            </div>
            <div>
              <div style={{ fontSize: '18px', fontWeight: 600 }}>
                {user?.first_name || user?.last_name ? 
                  `${user.first_name} ${user.last_name}`.trim() : 
                  'Người dùng'
                }
              </div>
              <div style={{ color: '#64748b', fontSize: '14px' }}>
                {user?.email}
              </div>
              {user?.age && (
                <div style={{ color: '#64748b', fontSize: '14px' }}>
                  {user.age} tuổi
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{
          display: 'flex',
          borderBottom: '1px solid #e2e8f0'
        }}>
          <button
            onClick={() => setActiveTab('profile')}
            style={{
              flex: 1,
              padding: '12px 16px',
              border: 'none',
              background: activeTab === 'profile' ? '#3b82f6' : 'transparent',
              color: activeTab === 'profile' ? 'white' : '#64748b',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 500
            }}
          >
            ⚙️ Thông tin cá nhân
          </button>
          <button
            onClick={() => setActiveTab('password')}
            style={{
              flex: 1,
              padding: '12px 16px',
              border: 'none',
              background: activeTab === 'password' ? '#3b82f6' : 'transparent',
              color: activeTab === 'password' ? 'white' : '#64748b',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 500
            }}
          >
            🔒 Đổi mật khẩu
          </button>
        </div>

        {/* Tab Content */}
        <div style={{ padding: '24px' }}>
          {activeTab === 'profile' && (
            <form onSubmit={handleProfileSubmit}>
              <div style={{ display: 'grid', gap: '16px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '4px', fontWeight: 500 }}>
                      Họ
                    </label>
                    <input
                      type="text"
                      className="input"
                      value={profileForm.first_name}
                      onChange={(e) => setProfileForm(prev => ({...prev, first_name: e.target.value}))}
                      placeholder="Nhập họ của bạn"
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '4px', fontWeight: 500 }}>
                      Tên
                    </label>
                    <input
                      type="text"
                      className="input"
                      value={profileForm.last_name}
                      onChange={(e) => setProfileForm(prev => ({...prev, last_name: e.target.value}))}
                      placeholder="Nhập tên của bạn"
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '4px', fontWeight: 500 }}>
                    Ngày sinh
                  </label>
                  <input
                    type="date"
                    className="input"
                    value={profileForm.date_of_birth}
                    onChange={(e) => setProfileForm(prev => ({...prev, date_of_birth: e.target.value}))}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '4px', fontWeight: 500 }}>
                    Loại khách hàng
                  </label>
                  <select
                    className="input"
                    value={profileForm.customer_type || ''}
                    onChange={(e) => setProfileForm(prev => ({...prev, customer_type: e.target.value || null}))}
                  >
                    <option value="">-- Tự động gợi ý --</option>
                    {customerTypes.map(type => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input
                    type="checkbox"
                    id="is_student"
                    checked={profileForm.is_student}
                    onChange={(e) => setProfileForm(prev => ({...prev, is_student: e.target.checked}))}
                  />
                  <label htmlFor="is_student" style={{ fontWeight: 500 }}>
                    Tôi là học sinh/sinh viên
                  </label>
                </div>
              </div>

              <div style={{ marginTop: '24px', display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={onClose}
                  className="btn ghost"
                  disabled={loading}
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="btn"
                  disabled={loading}
                >
                  {loading ? 'Đang lưu...' : 'Lưu thay đổi'}
                </button>
              </div>
            </form>
          )}

          {activeTab === 'password' && (
            <form onSubmit={handlePasswordSubmit}>
              <div style={{ display: 'grid', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '4px', fontWeight: 500 }}>
                    Mật khẩu hiện tại
                  </label>
                  <input
                    type="password"
                    className="input"
                    value={passwordForm.old_password}
                    onChange={(e) => setPasswordForm(prev => ({...prev, old_password: e.target.value}))}
                    placeholder="Nhập mật khẩu hiện tại"
                    required
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '4px', fontWeight: 500 }}>
                    Mật khẩu mới
                  </label>
                  <input
                    type="password"
                    className="input"
                    value={passwordForm.new_password}
                    onChange={(e) => setPasswordForm(prev => ({...prev, new_password: e.target.value}))}
                    placeholder="Nhập mật khẩu mới"
                    required
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '4px', fontWeight: 500 }}>
                    Xác nhận mật khẩu mới
                  </label>
                  <input
                    type="password"
                    className="input"
                    value={passwordForm.confirm_password}
                    onChange={(e) => setPasswordForm(prev => ({...prev, confirm_password: e.target.value}))}
                    placeholder="Nhập lại mật khẩu mới"
                    required
                  />
                </div>
              </div>

              <div style={{ marginTop: '24px', display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={onClose}
                  className="btn ghost"
                  disabled={loading}
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="btn"
                  disabled={loading}
                >
                  {loading ? 'Đang đổi...' : 'Đổi mật khẩu'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}