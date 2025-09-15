import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Toast from './Toast';
import { isStaffOrAdmin, isAdmin, ROLES } from '../utils/roles';

export default function ReviewManagement({ placeId, onReviewUpdate }) {
  const { user } = useAuth();
  const [allReviews, setAllReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeMenuId, setActiveMenuId] = useState(null);

  // Check user roles using utility functions
  const hasStaffRole = isStaffOrAdmin(user);
  const hasAdminRole = isAdmin(user);

  useEffect(() => {
    if (user && placeId) {
      loadAllReviews();
    }
  }, [user, placeId]);

  const loadAllReviews = async () => {
    try {
      setLoading(true);
      console.log('Loading reviews for place:', placeId, 'User role:', user?.role);
      
      // Fallback: nếu không có endpoint riêng cho place, dùng general endpoint
      let url = `http://127.0.0.1:8000/api/reviews/`;
      
      if (hasStaffRole) {
        // Staff/Admin: xem tất cả reviews 
        url += `?all=1`;
      }

      console.log('Fetching from URL:', url);
      
      const response = await fetch(url, {
        headers: user ? {
          'Authorization': `Bearer ${localStorage.getItem('access')}`
        } : {}
      });
      
      console.log('Response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('Response data:', data);
        const reviewsData = data.results || data;
        
        // Lọc reviews theo place ID
        const placeReviews = reviewsData.filter(r => r.place == placeId);
        console.log('Loaded reviews for place:', placeReviews.length);
        setAllReviews(placeReviews);
        
        // Calculate and update average rating (chỉ từ approved reviews)
        if (onReviewUpdate) {
          const approvedReviews = placeReviews.filter(r => r.status === 'Đã duyệt');
          const avgRating = approvedReviews.length > 0 
            ? approvedReviews.reduce((sum, r) => sum + r.rating, 0) / approvedReviews.length 
            : 0;
          console.log('Approved reviews count:', approvedReviews.length);
          console.log('Average rating:', avgRating);
          onReviewUpdate(approvedReviews.length, avgRating);
        }
      } else {
        console.error('Failed to load reviews:', response.status);
        const errorText = await response.text();
        console.error('Error response:', errorText);
      }
    } catch (error) {
      console.error('Error loading reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveReview = async (reviewId) => {
    console.log('=== APPROVE REVIEW START ===');
    console.log('Review ID:', reviewId);
    console.log('User:', user);
    console.log('Access token:', localStorage.getItem('access') ? 'Available' : 'Missing');
    
    try {
      const url = `http://127.0.0.1:8000/api/reviews/${reviewId}/moderate/`;
      const payload = { status: 2 };
      
      console.log('API URL:', url);
      console.log('Payload:', payload);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      console.log('Response status:', response.status);
      console.log('Response ok:', response.ok);

      if (response.ok) {
        const responseData = await response.json();
        console.log('Response data:', responseData);
        Toast.success('Đánh giá đã được duyệt!');
        await loadAllReviews(); // Reload all reviews
        
        // Cập nhật Place statistics manual qua API
        try {
          await fetch(`http://127.0.0.1:8000/api/places/${placeId}/update-stats/`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('access')}`,
              'Content-Type': 'application/json'
            }
          });
          console.log('Place stats updated');
        } catch (error) {
          console.error('Failed to update place stats:', error);
        }
        
        // Trigger update pending count ở header
        window.dispatchEvent(new CustomEvent('reviewStatusChanged'));
      } else {
        const errorText = await response.text();
        console.error('Error response text:', errorText);
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { detail: errorText };
        }
        console.error('Error data:', errorData);
        throw new Error(errorData.detail || `HTTP ${response.status}: ${errorText}`);
      }
    } catch (error) {
      console.error('=== APPROVE ERROR ===');
      console.error('Error:', error);
      Toast.error('Có lỗi khi duyệt đánh giá: ' + error.message);
    }
    console.log('=== APPROVE REVIEW END ===');
  };

  const handleRejectReview = async (reviewId) => {
    console.log('=== REJECT REVIEW START ===');
    console.log('Review ID:', reviewId);
    
    if (!window.confirm('Bạn có chắc muốn từ chối đánh giá này?')) {
      console.log('User cancelled reject');
      return;
    }

    try {
      const url = `http://127.0.0.1:8000/api/reviews/${reviewId}/moderate/`;
      const payload = { status: 3 };
      
      console.log('API URL:', url);
      console.log('Payload:', payload);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      console.log('Response status:', response.status);

      if (response.ok) {
        const responseData = await response.json();
        console.log('Response data:', responseData);
        Toast.success('Đánh giá đã được từ chối!');
        await loadAllReviews(); // Reload all reviews
        // Trigger update pending count ở header
        window.dispatchEvent(new CustomEvent('reviewStatusChanged'));
      } else {
        const errorText = await response.text();
        console.error('Error response text:', errorText);
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { detail: errorText };
        }
        throw new Error(errorData.detail || `HTTP ${response.status}: ${errorText}`);
      }
    } catch (error) {
      console.error('=== REJECT ERROR ===');
      console.error('Error:', error);
      Toast.error('Có lỗi khi từ chối đánh giá: ' + error.message);
    }
    console.log('=== REJECT REVIEW END ===');
  };

  const handleDeleteReview = async (reviewId, isOwner = false) => {
    const confirmMessage = isOwner 
      ? 'Bạn có chắc muốn xóa đánh giá của mình?'
      : 'Bạn có chắc muốn xóa đánh giá này?';
      
    if (!window.confirm(confirmMessage)) return;

    try {
      const response = await fetch(`http://127.0.0.1:8000/api/reviews/${reviewId}/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access')}`
        }
      });

      if (response.ok) {
        Toast.success('Đánh giá đã được xóa');
        loadAllReviews(); // Reload all reviews
      } else {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Failed to delete review');
      }
    } catch (error) {
      console.error('Error deleting review:', error);
      Toast.error('Có lỗi khi xóa đánh giá: ' + error.message);
    }
    setActiveMenuId(null);
  };

  const getReviewStatusBadge = (review) => {
    if (!hasStaffRole) return null;
    
    const isPending = review.status === 'Chờ duyệt';
    const isApproved = review.status === 'Đã duyệt';
    const isRejected = review.status === 'Từ chối';
    
    if (isApproved) {
      return (
        <span style={{
          padding: '2px 8px',
          backgroundColor: '#059669',
          color: 'white',
          borderRadius: '12px',
          fontSize: '10px',
          fontWeight: '500'
        }}>
          ✅ Đã duyệt
        </span>
      );
    } else if (isRejected) {
      return (
        <span style={{
          padding: '2px 8px',
          backgroundColor: '#dc2626',
          color: 'white',
          borderRadius: '12px',
          fontSize: '10px',
          fontWeight: '500'
        }}>
          ❌ Từ chối
        </span>
      );
    } else {
      return (
        <span style={{
          padding: '2px 8px',
          backgroundColor: '#f59e0b',
          color: 'white',
          borderRadius: '12px',
          fontSize: '10px',
          fontWeight: '500'
        }}>
          ⏳ Chờ duyệt
        </span>
      );
    }
  };

  const canUserManageReview = (review) => {
    const isOwner = user && review.user && review.user.id === user.id;
    return isOwner || hasStaffRole;
  };

  if (!user) return null;

  // Filter reviews for display
  const displayReviews = allReviews.filter(review => {
    const isPending = review.status === 'Chờ duyệt';
    // Staff/Admin see all reviews, regular users only see approved
    return hasStaffRole || !isPending;
  });

  return (
    <div>
      <h4>Đánh giá từ cộng đồng</h4>
      
      {hasStaffRole && (
        <div style={{ 
          padding: '8px 12px', 
          backgroundColor: '#e1f5fe', 
          borderRadius: '6px',
          marginBottom: '12px',
          fontSize: '14px',
          color: '#0277bd'
        }}>
          🛡️ Chế độ {hasAdminRole ? 'Admin' : 'Nhân viên'}: Bạn có thể quản lý tất cả đánh giá
          {hasStaffRole && (
            <span style={{ marginLeft: '8px' }}>
              ({allReviews.filter(r => r.status === 'Chờ duyệt').length} chờ duyệt)
            </span>
          )}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '20px', color: '#64748b' }}>
          Đang tải đánh giá...
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {displayReviews.length > 0 ? displayReviews.map(review => {
            const isOwner = user && review.user && review.user.id === user.id;
            const canManage = canUserManageReview(review);
            const isPending = review.status === 'Chờ duyệt';
            const isRejected = review.status === 'Từ chối';
            
            return (
              <div key={review.id} className="card" style={{ 
                padding: '12px',
                backgroundColor: isPending ? '#fef3c7' : isRejected ? '#fee2e2' : 'white',
                opacity: (isPending || isRejected) && hasStaffRole ? 0.8 : 1, // More visible but still dimmed
                border: isPending ? '2px solid #fbbf24' : isRejected ? '2px solid #dc2626' : '1px solid #e2e8f0',
                filter: (isPending || isRejected) && hasStaffRole ? 'brightness(0.9)' : 'none' // Additional fade effect
              }}>
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'flex-start',
                  marginBottom: '8px'
                }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '8px',
                      marginBottom: '4px' 
                    }}>
                      <div style={{ fontWeight: 600, color: '#f59e0b' }}>
                        {'⭐'.repeat(review.rating)}
                      </div>
                      {getReviewStatusBadge(review)}
                    </div>
                    
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                      Bởi: <span style={{ fontWeight: '500' }}>
                        {review.user_email || 'Người dùng'}
                      </span>
                      {isOwner && <span style={{ color: '#059669' }}> (Bạn)</span>}
                      {' • '}
                      {review.created_at ? new Date(review.created_at).toLocaleDateString('vi-VN') : ''}
                    </div>
                  </div>
                  
                  {canManage && (
                    <div style={{ position: 'relative' }}>
                      <button
                        onClick={() => setActiveMenuId(activeMenuId === review.id ? null : review.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          padding: '4px 8px',
                          fontSize: '16px',
                          color: '#64748b',
                          fontWeight: 'bold'
                        }}
                        title="Tùy chọn"
                      >
                        ⋯
                      </button>
                      
                      {activeMenuId === review.id && (
                        <>
                          {/* Overlay để click outside đóng menu */}
                          <div 
                            style={{
                              position: 'fixed',
                              top: 0,
                              left: 0,
                              right: 0,
                              bottom: 0,
                              zIndex: 999
                            }}
                            onClick={() => setActiveMenuId(null)}
                          />
                          
                          <div style={{
                            position: 'absolute',
                            top: '100%',
                            right: 0,
                            backgroundColor: 'white',
                            border: '1px solid #e2e8f0',
                            borderRadius: '6px',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                            zIndex: 1000,
                            minWidth: '140px'
                          }}>
                            {hasStaffRole && isPending && (
                              <>
                                <div
                                  onClick={() => {
                                    console.log('Approve clicked for review:', review.id);
                                    setActiveMenuId(null); // Đóng menu ngay
                                    handleApproveReview(review.id);
                                  }}
                                  style={{
                                    width: '100%',
                                    padding: '8px 12px',
                                    textAlign: 'left',
                                    cursor: 'pointer',
                                    fontSize: '14px',
                                    color: '#059669',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    borderBottom: '1px solid #f1f5f9',
                                    backgroundColor: 'white',
                                    userSelect: 'none'
                                  }}
                                  onMouseEnter={(e) => e.target.style.backgroundColor = '#f8fafc'}
                                  onMouseLeave={(e) => e.target.style.backgroundColor = 'white'}
                                >
                                  ✅ Duyệt đánh giá
                                </div>
                                <div
                                  onClick={() => {
                                    console.log('Reject clicked for review:', review.id);
                                    setActiveMenuId(null); // Đóng menu ngay
                                    handleRejectReview(review.id);
                                  }}
                                  style={{
                                    width: '100%',
                                    padding: '8px 12px',
                                    textAlign: 'left',
                                    cursor: 'pointer',
                                    fontSize: '14px',
                                    color: '#dc2626',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    borderBottom: '1px solid #f1f5f9',
                                    backgroundColor: 'white',
                                    userSelect: 'none'
                                  }}
                                  onMouseEnter={(e) => e.target.style.backgroundColor = '#f8fafc'}
                                  onMouseLeave={(e) => e.target.style.backgroundColor = 'white'}
                                >
                                  ❌ Từ chối
                                </div>
                              </>
                            )}
                            
                            <div
                              onClick={() => {
                                console.log('Delete clicked for review:', reviewId);
                                handleDeleteReview(review.id, isOwner);
                              }}
                              style={{
                                width: '100%',
                                padding: '8px 12px',
                                textAlign: 'left',
                                cursor: 'pointer',
                                fontSize: '14px',
                                color: '#dc2626',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                backgroundColor: 'white'
                              }}
                              onMouseEnter={(e) => e.target.style.backgroundColor = '#f8fafc'}
                              onMouseLeave={(e) => e.target.style.backgroundColor = 'white'}
                            >
                              🗑️ Xóa đánh giá
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
                
                <div style={{ 
                  lineHeight: '1.4', 
                  marginTop: '8px',
                  color: (isPending || isRejected) && hasStaffRole ? '#64748b' : 'inherit', // Dimmed text for pending
                  fontStyle: (isPending || isRejected) && hasStaffRole ? 'italic' : 'normal' // Italic for pending reviews
                }}>
                  {review.comment}
                </div>
                
                {isPending && hasStaffRole && (
                  <div style={{
                    marginTop: '8px',
                    fontSize: '12px',
                    color: '#f59e0b',
                    fontStyle: 'italic'
                  }}>
                    ⏳ Đánh giá này đang chờ duyệt
                  </div>
                )}
                
                {isRejected && hasStaffRole && (
                  <div style={{
                    marginTop: '8px',
                    fontSize: '12px',
                    color: '#dc2626',
                    fontStyle: 'italic'
                  }}>
                    ❌ Đánh giá này đã bị từ chối
                  </div>
                )}
              </div>
            );
          }) : (
            <div style={{ 
              textAlign: 'center', 
              padding: '20px', 
              color: '#64748b',
              fontStyle: 'italic'
            }}>
              Chưa có đánh giá nào
            </div>
          )}
        </div>
      )}
    </div>
  );
}