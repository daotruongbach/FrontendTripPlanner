import api from './client';

export const login = (email, password)=> api.post('/api/auth/token/', { email, password });
export const register = (payload)=> api.post('/api/auth/register/', payload);
export const me = ()=> api.get('/api/auth/me/');
export const updateMe = (userData)=> api.put('/api/auth/me/', userData);
export const changePassword = (old_password, new_password)=> api.post('/api/auth/change-password/', { old_password, new_password });
export const forgotPassword = (email)=> api.post('/api/auth/password-reset/', { email });
export const resetPassword = (uidb64, token, new_password)=> api.post('/api/auth/password-reset-confirm/', { uidb64, token, new_password });
export const refreshToken = (refresh)=> api.post('/api/auth/token/refresh/', { refresh });