import api from './client';


export const listReviews = (placeId, params={})=> api.get('/api/reviews/', { params: { place: placeId, ...params }});
export const createReview = (payload)=> api.post('/api/reviews/', payload); // {place, rating, comment}
export const updateReview = (id, payload)=> api.patch(`/api/reviews/${id}/`, payload);
export const deleteReview = (id)=> api.delete(`/api/reviews/${id}/`);