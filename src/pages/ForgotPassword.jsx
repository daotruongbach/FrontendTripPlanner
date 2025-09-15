import { useState } from 'react';
import { forgotPassword } from '../api/auth';

export default function ForgotPassword(){
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const submit = async ()=>{
    await forgotPassword(email);
    setMsg('Đã gửi hướng dẫn reset (console email backend).');
  };
  return (
    <div className="container card" style={{ maxWidth:480 }}>
      <h1>Quên mật khẩu</h1>
      <input className="input" placeholder="Email" value={email} onChange={(e)=>setEmail(e.target.value)} />
      <button className="btn" onClick={submit}>Gửi</button>
      {msg && <div className="note">{msg}</div>}
    </div>
  );
}