import axios from 'axios';
import { BASE_URL } from '../config/api';

const api = axios.create({ baseURL: BASE_URL, withCredentials: false });

api.interceptors.request.use((cfg)=>{
  const token = localStorage.getItem('access');
  if(token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

api.interceptors.response.use(
  (res)=>res,
  async (err)=>{
    const original = err.config;
    if(err.response?.status===401 && !original._retry){
      original._retry = true;
      const refresh = localStorage.getItem('refresh');
      if(refresh){
        try{
          const r = await axios.post(`${BASE_URL}/api/auth/token/refresh/`, { refresh });
          localStorage.setItem('access', r.data.access);
          original.headers.Authorization = `Bearer ${r.data.access}`;
          return api(original);
        }catch{
          localStorage.removeItem('access');
          localStorage.removeItem('refresh');
        }
      }
    }
    return Promise.reject(err);
  }
);

export default api;
