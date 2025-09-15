import { createContext, useContext, useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { login as apiLogin, me } from '../api/auth';

const AuthCtx = createContext(null);
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = ()=> useContext(AuthCtx);

export default function AuthProvider({ children }){
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(()=>{ (async()=>{
    try{ if(localStorage.getItem('access')){ const r = await me(); setUser(r.data); } }
    catch{ /* ignore */ } finally{ setLoading(false); }
  })(); },[]);

  const login = async (email, password)=>{
    const { data } = await apiLogin(email, password);
    localStorage.setItem('access', data.access);
    localStorage.setItem('refresh', data.refresh);
    const meRes = await me();
    setUser(meRes.data);
  };

  const logout = ()=>{ 
    localStorage.removeItem('access'); 
    localStorage.removeItem('refresh'); 
    setUser(null);
    // Điều hướng về trang chủ sau khi đăng xuất
    window.location.href = '/';
  };

  const refreshUser = async ()=>{
    try {
      if(localStorage.getItem('access')){
        const r = await me(); 
        setUser(r.data);
      }
    } catch (error) {
      console.error('Error refreshing user:', error);
    }
  };

  return <AuthCtx.Provider value={{ user, setUser, login, logout, refreshUser, loading }}>{children}</AuthCtx.Provider>;
}