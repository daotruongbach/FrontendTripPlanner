import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { isStaffOrAdmin } from '../utils/roles';

export function usePendingReviews() {
  const { user } = useAuth();
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const loadPendingReviews = async () => {
    if (!user || !isStaffOrAdmin(user)) {
      setPendingCount(0);
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`http://127.0.0.1:8000/api/reviews/?status=pending`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        const reviewsData = data.results || data;
        setPendingCount(reviewsData.length);
      }
    } catch (error) {
      console.error('Error loading pending reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPendingReviews();
    
    // Reload mỗi 30 giây để cập nhật số lượng
    const interval = setInterval(loadPendingReviews, 30000);
    
    // Listen for custom event khi có review được approve/reject
    const handleReviewStatusChanged = () => {
      loadPendingReviews();
    };
    
    window.addEventListener('reviewStatusChanged', handleReviewStatusChanged);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('reviewStatusChanged', handleReviewStatusChanged);
    };
  }, [user]);

  return { pendingCount, loading, refresh: loadPendingReviews };
}