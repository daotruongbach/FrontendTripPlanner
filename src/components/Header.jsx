import { useState, useEffect, useRef } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import UserProfileModal from './UserProfileModal';
import { getRoleName, getRoleBadgeColor, isStaffOrAdmin } from '../utils/roles';
import { usePendingReviews } from '../hooks/usePendingReviews';

export default function Header(){
  const { user, logout, refreshUser } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const menuRef = useRef(null);
  const { pendingCount, refresh: refreshPendingCount } = usePendingReviews();

  // Refresh pending count khi user thay đổi
  useEffect(() => {
    if (user && isStaffOrAdmin(user)) {
      refreshPendingCount();
    }
  }, [user]);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
  };

  const handleUserUpdate = (updatedUser) => {
    refreshUser();
    setShowProfileModal(false);
  };

  return (
    <>
      <header className="container" style={{ 
        display:'flex', 
        alignItems:'center', 
        gap:16, 
        padding:'12px 0',
        borderBottom: '1px solid #e2e8f0',
        backgroundColor: 'white',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}>
        <Link to="/" className="logo" style={{ 
          fontSize: '20px', 
          fontWeight: 'bold', 
          textDecoration: 'none',
          color: '#3b82f6'
        }}>
          🗺️ TripPlanner
        </Link>
        
        <nav style={{ display:'flex', gap:12 }}>
          <NavLink to="/places-list" style={{ textDecoration: 'none', padding: '8px 12px' }}>
            📍 Địa điểm
          </NavLink>
          <NavLink to="/planned-itineraries" style={{ textDecoration: 'none', padding: '8px 12px' }}>
            📅 Lịch trình
          </NavLink>
          <NavLink to="/feed" style={{ textDecoration: 'none', padding: '8px 12px' }}>
            👥 Cộng đồng
          </NavLink>
          
          {/* Thông báo duyệt chỉ cho Staff/Admin */}
          {user && isStaffOrAdmin(user) && (
            <div style={{ 
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              padding: '8px 12px',
              backgroundColor: pendingCount > 0 ? '#fef3c7' : '#f8f9fa',
              borderRadius: '8px',
              border: '1px solid ' + (pendingCount > 0 ? '#fbbf24' : '#e2e8f0'),
              fontSize: '14px',
              fontWeight: '500',
              color: pendingCount > 0 ? '#92400e' : '#64748b'
            }}>
              <span style={{ marginRight: '6px' }}>🔔</span>
              <span>Duyệt đánh giá</span>
              {pendingCount > 0 && (
                <span style={{
                  marginLeft: '6px',
                  backgroundColor: '#dc2626',
                  color: 'white',
                  borderRadius: '50%',
                  padding: '2px 6px',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  minWidth: '20px',
                  textAlign: 'center'
                }}>
                  {pendingCount}
                </span>
              )}
            </div>
          )}
        </nav>

        <div style={{ marginLeft:'auto', display:'flex', alignItems:'center', gap:12 }}>
          {user ? (
            <div style={{ position: 'relative' }} ref={menuRef}>
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 12px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  background: 'white',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: '#3b82f6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '14px',
                  fontWeight: 'bold'
                }}>
                  {user.first_name?.[0] || user.email?.[0] || 'U'}
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: 500, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span>
                      {user.first_name || user.last_name ? 
                        `${user.first_name} ${user.last_name}`.trim() : 
                        'Người dùng'
                      }
                    </span>
                    {user.role && user.role > 1 && (
                      <span 
                        style={{
                          padding: '2px 6px',
                          borderRadius: '10px',
                          fontSize: '10px',
                          fontWeight: '600',
                          ...getRoleBadgeColor(user.role)
                        }}
                      >
                        {getRoleName(user.role)}
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>
                    {user.email}
                  </div>
                </div>
                <span style={{ color: '#64748b' }}>▼</span>
              </button>

              {showUserMenu && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  marginTop: '4px',
                  backgroundColor: 'white',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  zIndex: 10,
                  minWidth: '200px'
                }}>
                  <button
                    onClick={() => {
                      setShowProfileModal(true);
                      setShowUserMenu(false);
                    }}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: 'none',
                      background: 'none',
                      textAlign: 'left',
                      cursor: 'pointer',
                      fontSize: '14px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}
                  >
                    ⚙️ Xem tất cả trang cá nhân
                  </button>
                  
                  <div style={{ height: '1px', backgroundColor: '#e2e8f0', margin: '4px 0' }}></div>
                  
                  <button
                    onClick={handleLogout}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: 'none',
                      background: 'none',
                      textAlign: 'left',
                      cursor: 'pointer',
                      fontSize: '14px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      color: '#ef4444'
                    }}
                  >
                    🚪 Đăng xuất
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <Link 
                to="/login"
                style={{
                  textDecoration: 'none',
                  padding: '8px 20px',
                  borderRadius: '20px',
                  fontSize: '14px',
                  fontWeight: '600',
                  border: '2px solid #3b82f6',
                  color: '#3b82f6',
                  backgroundColor: 'transparent',
                  transition: 'all 0.3s ease',
                  cursor: 'pointer',
                  display: 'inline-block'
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = '#3b82f6';
                  e.target.style.color = 'white';
                  e.target.style.transform = 'translateY(-1px)';
                  e.target.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.3)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = 'transparent';
                  e.target.style.color = '#3b82f6';
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = 'none';
                }}
              >
                🔑 Đăng nhập
              </Link>
              
              <Link 
                to="/register"
                style={{
                  textDecoration: 'none',
                  padding: '8px 20px',
                  borderRadius: '20px',
                  fontSize: '14px',
                  fontWeight: '600',
                  border: 'none',
                  color: 'white',
                  backgroundColor: '#3b82f6',
                  transition: 'all 0.3s ease',
                  cursor: 'pointer',
                  display: 'inline-block',
                  boxShadow: '0 2px 8px rgba(59, 130, 246, 0.2)'
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = '#2563eb';
                  e.target.style.transform = 'translateY(-1px)';
                  e.target.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.4)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = '#3b82f6';
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 2px 8px rgba(59, 130, 246, 0.2)';
                }}
              >
                🚀 Đăng ký
              </Link>
            </div>
          )}
        </div>
      </header>

      {/* User Profile Modal */}
      <UserProfileModal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        user={user}
        onUserUpdate={handleUserUpdate}
      />
    </>
  );
}
