import { useState } from 'react';
import { resetPassword } from '../api/auth';

export default function ResetPassword(){
  const [uid, setUid] = useState('');
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [done, setDone] = useState(false);

  const submit = async ()=>{
    await resetPassword(uid, token, password);
    setDone(true);
  };

  return (
    <div className="container card" style={{ maxWidth:520 }}>
      <h1>Đặt lại mật khẩu</h1>
      <p>Nhập <b>uid</b> và <b>token</b> lấy từ email console.</p>
      <input className="input" placeholder="UID" value={uid} onChange={(e)=>setUid(e.target.value)} />
      <input className="input" placeholder="Token" value={token} onChange={(e)=>setToken(e.target.value)} />
      <input className="input" type="password" placeholder="Mật khẩu mới" value={password} onChange={(e)=>setPassword(e.target.value)} />
      <button className="btn" onClick={submit}>Đổi mật khẩu</button>
      {done && <div className="note">Đổi mật khẩu thành công, hãy đăng nhập lại.</div>}
    </div>
  );
}