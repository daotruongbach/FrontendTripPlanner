import api from './client';

export const listPosts   = (params={})=> api.get('/api/posts/', { params });
export const getPost     = (id)=> api.get(`/api/posts/${id}/`);
export const createPost  = (payload)=> {
  const config = {};
  // Nếu payload là FormData, thì set Content-Type header để browser tự detect multipart/form-data
  if (payload instanceof FormData) {
    config.headers = {
      'Content-Type': 'multipart/form-data'
    };
  }
  return api.post('/api/posts/', payload, config);
};
export const deletePost  = (id)=> api.delete(`/api/posts/${id}/`);
export const updatePost  = (id,p)=> api.patch(`/api/posts/${id}/`, p);

export const createComment = (postId, content)=> api.post(`/api/posts/${postId}/comments/`, { content });
export const listComments  = (postId)=> api.get(`/api/posts/${postId}/comments/`);
export const reactPost     = (postId)=> api.post(`/api/posts/${postId}/like/`);

// Comment actions
export const likeComment = (commentId) => api.post(`/api/comments/${commentId}/like/`);
export const replyToComment = (commentId, content) => api.post(`/api/comments/${commentId}/reply/`, { content });