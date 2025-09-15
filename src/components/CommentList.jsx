import { useState } from 'react';

export default function CommentList({ comments=[], onLikeComment, onReplyComment }){
  const [replyTo, setReplyTo] = useState(null);
  const [replyContent, setReplyContent] = useState('');

  const handleReply = async (commentId) => {
    if (!replyContent.trim()) return;
    
    if (onReplyComment) {
      await onReplyComment(commentId, replyContent);
      setReplyContent('');
      setReplyTo(null);
    }
  };

  const renderComment = (comment, isReply = false) => (
    <div 
      key={comment.id} 
      style={{ 
        padding: '16px',
        marginLeft: isReply ? 32 : 0,
        backgroundColor: isReply ? '#f8fafc' : 'white',
        borderRadius: '12px',
        border: '1px solid #e5e7eb',
        position: 'relative'
      }}
    >
      {isReply && (
        <div style={{
          position: 'absolute',
          left: '-16px',
          top: '20px',
          width: '12px',
          height: '2px',
          backgroundColor: '#d1d5db'
        }} />
      )}
      
      <div style={{ 
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        marginBottom: '12px'
      }}>
        <div style={{
          width: '32px',
          height: '32px',
          borderRadius: '50%',
          backgroundColor: '#8b5cf6',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontWeight: '600',
          fontSize: '14px'
        }}>
          {(comment.user_name || 'U').charAt(0).toUpperCase()}
        </div>
        <div>
          <div style={{ 
            fontWeight: '600',
            fontSize: '14px',
            color: '#1f2937'
          }}>
            {comment.user_name || 'Người dùng'}
          </div>
          <div style={{
            fontSize: '12px',
            color: '#6b7280'
          }}>
            {comment.created_at ? new Date(comment.created_at).toLocaleDateString('vi-VN', {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            }) : 'Vừa xong'}
          </div>
        </div>
      </div>
      
      <div style={{ 
        marginBottom: '12px',
        lineHeight: '1.6',
        fontSize: '14px',
        color: '#374151'
      }}>
        {comment.content}
      </div>
      
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: 16, 
        fontSize: '12px'
      }}>
        <button 
          onClick={() => onLikeComment && onLikeComment(comment.id)}
          style={{ 
            background: 'none', 
            border: 'none', 
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 10px',
            borderRadius: '16px',
            fontSize: '12px',
            fontWeight: '500',
            transition: 'all 0.2s',
            color: comment.user_liked ? '#ef4444' : '#6b7280',
            backgroundColor: comment.user_liked ? '#fef2f2' : 'transparent'
          }}
          onMouseEnter={(e) => {
            if (!comment.user_liked) {
              e.target.style.backgroundColor = '#f3f4f6';
            }
          }}
          onMouseLeave={(e) => {
            if (!comment.user_liked) {
              e.target.style.backgroundColor = 'transparent';
            }
          }}
        >
          {comment.user_liked ? '❤️' : '🤍'} {comment.like_count || 0}
        </button>
        
        <button 
          onClick={() => setReplyTo(replyTo === comment.id ? null : comment.id)}
          style={{ 
            background: 'none', 
            border: 'none', 
            cursor: 'pointer',
            padding: '6px 10px',
            borderRadius: '16px',
            fontSize: '12px',
            fontWeight: '500',
            color: '#6b7280',
            transition: 'background-color 0.2s'
          }}
          onMouseEnter={(e) => e.target.style.backgroundColor = '#f3f4f6'}
          onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
        >
          💬 Phản hồi
        </button>
      </div>
      
      {replyTo === comment.id && (
        <div style={{ 
          marginTop: '12px', 
          padding: '12px',
          backgroundColor: '#f9fafb',
          borderRadius: '8px',
          border: '1px solid #e5e7eb'
        }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
            <input 
              className="input"
              placeholder="💭 Viết phản hồi..."
              value={replyContent}
              onChange={(e) => setReplyContent(e.target.value)}
              style={{ 
                flex: 1, 
                fontSize: '14px',
                borderRadius: '16px',
                border: '2px solid #e5e7eb',
                padding: '8px 12px'
              }}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && replyContent.trim()) {
                  handleReply(comment.id);
                }
              }}
            />
            <button 
              className="btn"
              onClick={() => handleReply(comment.id)}
              disabled={!replyContent.trim()}
              style={{
                borderRadius: '16px',
                padding: '8px 16px',
                fontSize: '12px',
                fontWeight: '600',
                backgroundColor: replyContent.trim() ? '#3b82f6' : '#9ca3af',
                opacity: replyContent.trim() ? 1 : 0.6
              }}
            >
              📤
            </button>
            <button 
              className="btn ghost"
              onClick={() => setReplyTo(null)}
              style={{
                borderRadius: '16px',
                padding: '8px 12px',
                fontSize: '12px'
              }}
            >
              ✕
            </button>
          </div>
        </div>
      )}
      
      {/* Hiển thị replies */}
      {comment.replies && comment.replies.length > 0 && (
        <div style={{ marginTop: '12px', paddingLeft: '8px' }}>
          {comment.replies.map(reply => renderComment(reply, true))}
        </div>
      )}
    </div>
  );

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      gap: '12px'
    }}>
      {comments.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '40px 20px',
          color: '#6b7280',
          fontSize: '14px',
          fontStyle: 'italic'
        }}>
          <div style={{ fontSize: '32px', marginBottom: '8px' }}>💬</div>
          Chưa có bình luận nào. Hãy là người đầu tiên!
        </div>
      ) : (
        comments.map(comment => renderComment(comment))
      )}
    </div>
  );
}