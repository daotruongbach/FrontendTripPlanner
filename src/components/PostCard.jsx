import { useState, useEffect, useRef } from 'react';
import ReactionButton from './ReactionButton';
import { getCategoryLabel } from '../api/places';

export default function PostCard({ post, onReact, onComment, onEdit, onDelete }){
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  // Hiển thị ảnh (from Django backend)
  const renderImages = () => {
    const images = [];
    
    // Django backend image_url field
    if (post.image_url) {
      images.push(post.image_url);
    }
    
    // Fallback: check if there's an image field (for direct URL)
    if (post.image && !post.image_url) {
      // Build full URL for Django media files
      const imageUrl = post.image.startsWith('http') ? post.image : `http://localhost:8000/media/${post.image}`;
      images.push(imageUrl);
    }
    
    if (images.length === 0) return null;
    
    return (
      <div style={{ 
        marginTop: '16px',
        borderRadius: '12px',
        overflow: 'hidden',
        position: 'relative'
      }}>
        {images.slice(0, 3).map((imageUrl, index) => (
          <div key={index} style={{ position: 'relative' }}>
            <img 
              src={imageUrl} 
              alt={`Post image ${index + 1}`} 
              style={{ 
                width: '100%', 
                height: 'auto',
                maxHeight: '500px',
                objectFit: 'cover',
                display: 'block'
              }}
              onError={(e) => {
                console.error('Image load error:', imageUrl);
                e.target.style.display = 'none';
              }}
              onLoad={(e) => {
                // Auto-resize based on aspect ratio for better display
                const img = e.target;
                const aspectRatio = img.naturalWidth / img.naturalHeight;
                
                if (aspectRatio < 1) {
                  // Portrait image - show full height, limit width if needed
                  img.style.height = 'auto';
                  img.style.maxHeight = '600px';
                } else if (aspectRatio > 2) {
                  // Very wide image - limit height more
                  img.style.height = '300px';
                  img.style.objectFit = 'cover';
                } else {
                  // Normal landscape - standard size
                  img.style.height = 'auto';
                  img.style.maxHeight = '400px';
                }
              }}
            />
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="card" style={{
      borderRadius: '16px',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
      border: '1px solid #e5e7eb',
      overflow: 'hidden',
      backgroundColor: 'white'
    }}>
      <div style={{ padding: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: '#3b82f6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontWeight: '600',
              fontSize: '16px'
            }}>
              {(post.user_name || post.user?.email || post.user || 'U').charAt(0).toUpperCase()}
            </div>
            <div>
              <div style={{ 
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '4px'
              }}>
                <span style={{ 
                  fontWeight: '600',
                  fontSize: '16px',
                  color: '#1f2937'
                }}>
                  {post.user_name || post.user?.email || post.user || 'Người dùng'}
                </span>
                {post.category && (
                  <span style={{
                    fontSize: '12px',
                    backgroundColor: '#3b82f6',
                    color: 'white',
                    padding: '2px 8px',
                    borderRadius: '12px',
                    fontWeight: '500'
                  }}>
                    {getCategoryLabel(post.category)}
                  </span>
                )}
              </div>
              <div style={{
                fontSize: '12px',
                color: '#6b7280'
              }}>
                {post.created_at ? new Date(post.created_at).toLocaleDateString('vi-VN', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                }) : 'Vừa xong'}
              </div>
            </div>

            {/* Menu dropdown chỉ hiện cho chủ bài viết và chỉ có xóa bài */}
            {(post.can_delete || post.can_edit) && (
              <div style={{ position: 'relative' }} ref={menuRef}>
                <button 
                  onClick={() => {
                    console.log('Menu button clicked, can_delete:', post.can_delete, 'can_edit:', post.can_edit);
                    setShowMenu(!showMenu);
                  }}
                  style={{ 
                    background: 'none', 
                    border: 'none', 
                    cursor: 'pointer',
                    fontSize: '18px',
                    color: '#6b7280',
                    padding: '8px',
                    borderRadius: '50%',
                    transition: 'background-color 0.2s'
                  }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = '#f3f4f6'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                >
                  ⋯
                </button>
                {showMenu && (
                  <div style={{
                    position: 'absolute',
                    top: '100%',
                    right: 0,
                    backgroundColor: 'white',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.15)',
                    zIndex: 10,
                    minWidth: '140px',
                    overflow: 'hidden'
                  }}>
                    {post.can_delete && (
                      <button 
                        onClick={() => {
                          console.log('Delete button clicked for post:', post.id);
                          console.log('Post object:', post);
                          console.log('onDelete function:', onDelete);
                          setShowMenu(false);
                          onDelete && onDelete(post.id);
                        }}
                        style={{
                          width: '100%',
                          padding: '12px 16px',
                          border: 'none',
                          background: 'none',
                          textAlign: 'left',
                          cursor: 'pointer',
                          fontSize: '14px',
                          color: '#ef4444',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          transition: 'background-color 0.2s'
                        }}
                        onMouseEnter={(e) => e.target.style.backgroundColor = '#fef2f2'}
                        onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                      >
                        🗑️ Xóa bài
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        
        <div style={{ 
          whiteSpace: 'pre-wrap', 
          lineHeight: '1.7',
          fontSize: '16px',
          color: '#374151',
          marginBottom: '12px'
        }}>
          {post.content}
        </div>
      </div>
      
      {renderImages()}
      
      {post.place && (
        <div style={{ 
          padding: '0 20px',
          marginTop: '12px'
        }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 12px',
            backgroundColor: '#f0f9ff',
            borderRadius: '20px',
            fontSize: '13px',
            color: '#0369a1',
            border: '1px solid #bae6fd'
          }}>
            📍 {post.place?.name || `Place #${post.place}`}
          </div>
        </div>
      )}
      
      <div style={{ 
        padding: '16px 20px 20px',
        borderTop: '1px solid #f3f4f6',
        marginTop: '16px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <button 
            onClick={() => onReact && onReact(post.id)}
            style={{ 
              background: 'none', 
              border: 'none', 
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 12px',
              borderRadius: '20px',
              fontSize: '14px',
              fontWeight: '600',
              transition: 'all 0.2s',
              color: (post.user_liked || post.my_reaction === 'LIKE') ? '#ef4444' : '#6b7280',
              backgroundColor: (post.user_liked || post.my_reaction === 'LIKE') ? '#fef2f2' : 'transparent'
            }}
            onMouseEnter={(e) => {
              if (!(post.user_liked || post.my_reaction === 'LIKE')) {
                e.target.style.backgroundColor = '#f3f4f6';
              }
            }}
            onMouseLeave={(e) => {
              if (!(post.user_liked || post.my_reaction === 'LIKE')) {
                e.target.style.backgroundColor = 'transparent';
              }
            }}
          >
            {(post.user_liked || post.my_reaction === 'LIKE') ? '❤️' : '🤍'} 
            <span>{post.like_count || 0} thích</span>
          </button>
          
          <button 
            onClick={() => onComment && onComment(post.id)}
            style={{ 
              background: 'none', 
              border: 'none', 
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 12px',
              borderRadius: '20px',
              fontSize: '14px',
              fontWeight: '600',
              color: '#6b7280',
              transition: 'background-color 0.2s'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#f3f4f6'}
            onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
          >
            💬 <span>{post.comment_count || 0} bình luận</span>
          </button>
        </div>
      </div>
    </div>
  );
}