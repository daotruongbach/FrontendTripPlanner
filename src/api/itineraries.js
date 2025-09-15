import api from './client';

export const listItineraries = (params={})=> api.get('/api/itineraries/', { params });
export const getItinerary    = (id)=> api.get(`/api/itineraries/${id}/`);
export const createItinerary = (payload)=> api.post('/api/itineraries/', payload);
export const updateItinerary = (id, payload)=> api.patch(`/api/itineraries/${id}/`, payload);
export const deleteItinerary = (id)=> api.delete(`/api/itineraries/${id}/`);
export const suggestions     = (id, params)=> api.get(`/api/itineraries/${id}/suggestions/`, { params });