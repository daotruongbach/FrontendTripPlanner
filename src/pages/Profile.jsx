import { useEffect, useState } from 'react';
import { me, changePassword } from '../api/auth';

export default function Profile(){
  const [profile, setProfile] = useState(null);
  const [oldp, setOldp] = useState('');
  const [newp, setNewp] = useState('');

  useEffect(()=>{ (async()=>{ const r = await me(); setProfile(r.data); })(); },[]);

  const change = async ()=>{ await changePassword(oldp, newp); alert('Đổi mật khẩu OK'); setOldp(''); setNewp(''); };

  if(!profile) return <div className="container">Đang tải…</div>;
  return (
    <div className="container">
      <h1>Hồ sơ</h1>
      <div className="card">
        <div>Email: <b>{profile.email}</b></div>
        <div>Họ tên: {profile.first_name} {profile.last_name}</div>
        <div>Loại khách: {profile.customer_type}</div>
      </div>

      <div className="card" style={{ marginTop:12 }}>
        <h3>Đổi mật khẩu</h3>
        <input className="input" type="password" placeholder="Mật khẩu cũ" value={oldp} onChange={(e)=>setOldp(e.target.value)} />
        <input className="input" type="password" placeholder="Mật khẩu mới" value={newp} onChange={(e)=>setNewp(e.target.value)} />
        <button className="btn" onClick={change}>Đổi</button>
      </div>
    </div>
  );
}