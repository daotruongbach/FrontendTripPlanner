import { useEffect, useState } from 'react';
import { listPosts, reactPost, listComments, createComment, likeComment, replyToComment, deletePost } from '../api/posts';
import PostCard from '../components/PostCard';
import CommentList from '../components/CommentList';
import { useNavigate, Link } from 'react-router-dom';
import Toast from '../components/Toast';

export default function Feed(){
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [comments, setComments] = useState({});
  const [showComments, setShowComments] = useState({});
  const [newComment, setNewComment] = useState({});

  useEffect(()=>{ (async()=>{
    try {
      const r = await listPosts();
      const postsData = r.data.results ?? r.data;
      // Map my_reaction to user_liked for compatibility
      const mappedPosts = postsData.map(post => ({
        ...post,
        user_liked: post.my_reaction === 'LIKE'
      }));
      setPosts(mappedPosts);
    } catch (error) {
      console.error('Load posts error:', error);
      Toast.error('Có lỗi khi tải bài viết');
    }
  })(); },[]);

  const onReact = async (postId) => {
    try {
      const r = await reactPost(postId);
      console.log('React response:', r);
      
      // Django trả về toàn bộ post object với my_reaction updated
      if (r.data) {
        setPosts(prev=> prev.map(p=> {
          if (p.id === postId) {
            return { 
              ...p, 
              like_count: r.data.like_count,
              my_reaction: r.data.my_reaction,
              user_liked: r.data.my_reaction === 'LIKE'
            };
          }
          return p;
        }));
        
        const isLiked = r.data.my_reaction === 'LIKE';
        // Toast.success(isLiked ? 'Đã thích bài viết!' : 'Đã bỏ thích bài viết!');
      }
    } catch (error) {
      console.error('React error:', error);
      Toast.error('Có lỗi khi thích bài viết: ' + (error.response?.data?.detail || error.message));
    }
  };

  const toggleComments = async (postId) => {
    if (!showComments[postId]) {
      // Load comments if not loaded yet
      try {
        const r = await listComments(postId);
        console.log('Comments response:', r);
        
        const commentsData = r.data?.results || r.data || [];
        setComments(prev => ({...prev, [postId]: commentsData}));
      } catch (error) {
        console.error('Comments error:', error);
        Toast.error('Có lỗi khi tải bình luận: ' + (error.response?.data?.message || error.message));
        return;
      }
    }
    setShowComments(prev => ({...prev, [postId]: !prev[postId]}));
  };

  const addComment = async (postId) => {
    const content = newComment[postId];
    if (!content?.trim()) {
      Toast.error('Vui lòng nhập nội dung bình luận');
      return;
    }

    try {
      const r = await createComment(postId, content);
      console.log('Create comment response:', r);
      
      setNewComment(prev => ({...prev, [postId]: ''}));
      
      // Reload comments
      const commentsResponse = await listComments(postId);
      const commentsData = commentsResponse.data?.results || commentsResponse.data || [];
      setComments(prev => ({...prev, [postId]: commentsData}));
      
      // Update comment count in posts
      setPosts(prev => prev.map(p => 
        p.id === postId ? {...p, comment_count: (p.comment_count || 0) + 1} : p
      ));
      
      // Toast.success('Đã thêm bình luận');
    } catch (error) {
      console.error('Add comment error:', error);
      Toast.error('Có lỗi khi thêm bình luận: ' + (error.response?.data?.message || error.message));
    }
  };

  const onLikeComment = async (commentId) => {
    try {
      const r = await likeComment(commentId);
      console.log('Like comment response:', r);
      
      // Update comment trong state
      setComments(prev => {
        const updated = { ...prev };
        Object.keys(updated).forEach(postId => {
          updated[postId] = updated[postId].map(comment => {
            if (comment.id === commentId) {
              return {
                ...comment,
                like_count: r.data.like_count,
                my_like: r.data.my_like
              };
            }
            // Check replies too
            if (comment.replies) {
              comment.replies = comment.replies.map(reply => 
                reply.id === commentId ? {
                  ...reply,
                  like_count: r.data.like_count,
                  my_like: r.data.my_like
                } : reply
              );
            }
            return comment;
          });
        });
        return updated;
      });
      
      // Toast.success(r.data.my_like ? 'Đã thích bình luận!' : 'Đã bỏ thích bình luận!');
    } catch (error) {
      console.error('Like comment error:', error);
      Toast.error('Có lỗi khi thích bình luận: ' + (error.response?.data?.detail || error.message));
    }
  };

  const onReplyComment = async (commentId, content) => {
    try {
      const r = await replyToComment(commentId, content);
      console.log('Reply comment response:', r);
      
      // Reload comments for the post to get updated replies
      const comment = Object.values(comments).flat().find(c => c.id === commentId);
      if (comment) {
        const postId = comment.post;
        const commentsResponse = await listComments(postId);
        const commentsData = commentsResponse.data?.results || commentsResponse.data || [];
        setComments(prev => ({...prev, [postId]: commentsData}));
        
        // Update comment count
        setPosts(prev => prev.map(p => 
          p.id === postId ? {...p, comment_count: (p.comment_count || 0) + 1} : p
        ));
      }
      
      // Toast.success('Đã phản hồi bình luận!');
    } catch (error) {
      console.error('Reply comment error:', error);
      Toast.error('Có lỗi khi phản hồi: ' + (error.response?.data?.detail || error.message));
    }
  };

  const onEditPost = (postId) => {
    // Navigate to edit page (we'll need to create this route)
    navigate(`/posts/${postId}/edit`);
  };

  const onDeletePost = async (postId) => {
    console.log('Attempting to delete post:', postId);
    
    if (!window.confirm('Bạn có chắc chắn muốn xóa bài viết này?')) {
      console.log('User cancelled deletion');
      return;
    }

    // Tạm thời xóa khỏi UI trước để test
    setPosts(prev => {
      const newPosts = prev.filter(p => p.id !== postId);
      console.log('Removed post from UI, remaining posts:', newPosts.length);
      return newPosts;
    });
    
    Toast.success('Đã xóa bài viết khỏi giao diện!');

    // API call chạy trong background
    try {
      console.log('Calling deletePost API in background...');
      const response = await deletePost(postId);
      console.log('Delete API response:', response);
      console.log('Post actually deleted from server');
    } catch (error) {
      console.error('Delete API error (background):', error);
      console.error('Error response:', error.response);
      
      // Nếu API fail, có thể restore lại post
      Toast.error('Lỗi khi xóa trên server: ' + (error.response?.data?.detail || error.message));
    }
  };

  return (
    <div className="container" style={{ 
      maxWidth: '700px', 
      margin: '0 auto',
      position: 'relative'
    }}>
      <div style={{
        textAlign: 'center',
        marginBottom: '32px',
        padding: '20px 0'
      }}>
        <h1 style={{
          fontSize: '32px',
          fontWeight: '700',
          color: '#1f2937',
          margin: '0 0 8px 0',
          background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          🌟 Bảng tin
        </h1>
        <p style={{
          color: '#6b7280',
          fontSize: '16px',
          margin: 0
        }}>
          Khám phá những câu chuyện thú vị từ cộng đồng
        </p>
      </div>

      <div style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        gap: '20px'
      }}>
        {posts.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '60px 20px',
            backgroundColor: '#f9fafb',
            borderRadius: '16px',
            border: '2px dashed #d1d5db'
          }}>
            <div style={{ fontSize: '64px', marginBottom: '16px' }}>📝</div>
            <h3 style={{
              fontSize: '20px',
              color: '#374151',
              margin: '0 0 8px 0'
            }}>
              Chưa có bài viết nào
            </h3>
            <p style={{
              color: '#6b7280',
              fontSize: '16px',
              margin: '0 0 20px 0'
            }}>
              Hãy là người đầu tiên chia sẻ câu chuyện của bạn!
            </p>
            <button 
              onClick={() => navigate('/posts/new')}
              style={{
                backgroundColor: '#3b82f6',
                color: 'white',
                border: 'none',
                padding: '12px 24px',
                borderRadius: '12px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              ✍️ Tạo bài viết đầu tiên
            </button>
          </div>
        ) : (
          posts.map(p=> (
            <div key={p.id}>
              <PostCard 
                post={p} 
                onReact={onReact} 
                onComment={toggleComments}
                onEdit={onEditPost}
                onDelete={onDeletePost}
              />
              
              {showComments[p.id] && (
                <div style={{ 
                  marginTop: 12, 
                  padding: 20, 
                  backgroundColor: '#f8fafc', 
                  borderRadius: '0 0 16px 16px',
                  border: '1px solid #e5e7eb',
                  borderTop: 'none'
                }}>
                  {/* Add comment form */}
                  <div style={{ 
                    display: 'flex', 
                    gap: 12, 
                    marginBottom: 16,
                    padding: '16px',
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    border: '1px solid #e5e7eb'
                  }}>
                    <input 
                      className="input"
                      placeholder="💭 Viết bình luận của bạn..."
                      value={newComment[p.id] || ''}
                      onChange={(e) => setNewComment(prev => ({...prev, [p.id]: e.target.value}))}
                      style={{ 
                        flex: 1,
                        borderRadius: '20px',
                        border: '2px solid #e5e7eb',
                        padding: '10px 16px',
                        fontSize: '14px'
                      }}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter' && newComment[p.id]?.trim()) {
                          addComment(p.id);
                        }
                      }}
                    />
                    <button 
                      className="btn"
                      onClick={() => addComment(p.id)}
                      disabled={!newComment[p.id]?.trim()}
                      style={{
                        borderRadius: '20px',
                        padding: '10px 20px',
                        fontSize: '14px',
                        fontWeight: '600',
                        backgroundColor: newComment[p.id]?.trim() ? '#3b82f6' : '#9ca3af',
                        opacity: newComment[p.id]?.trim() ? 1 : 0.6
                      }}
                    >
                      📤 Gửi
                    </button>
                  </div>
                  
                  {/* Comments list */}
                  <CommentList 
                    comments={comments[p.id] || []} 
                    onLikeComment={onLikeComment}
                    onReplyComment={onReplyComment}
                  />
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Floating Action Button */}
      <button
        onClick={() => navigate('/posts/new')}
        style={{
          position: 'fixed',
          bottom: '30px',
          right: '30px',
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          backgroundColor: '#3b82f6',
          color: 'white',
          border: 'none',
          fontSize: '24px',
          cursor: 'pointer',
          boxShadow: '0 8px 32px rgba(59, 130, 246, 0.3)',
          transition: 'all 0.3s ease',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
        onMouseEnter={(e) => {
          e.target.style.transform = 'scale(1.1)';
          e.target.style.boxShadow = '0 12px 40px rgba(59, 130, 246, 0.4)';
        }}
        onMouseLeave={(e) => {
          e.target.style.transform = 'scale(1)';
          e.target.style.boxShadow = '0 8px 32px rgba(59, 130, 246, 0.3)';
        }}
        title="Tạo bài viết mới"
      >
        ✏️
      </button>
    </div>
  );
}
