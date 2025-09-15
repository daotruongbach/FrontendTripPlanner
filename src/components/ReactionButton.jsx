import { useState } from 'react';

export default function ReactionButton({ post, onReact }){
  const [type, setType] = useState(post.my_reaction || '');
  const react = async (t)=>{ setType(t); await onReact(t); };
  return (
    <div style={{ display:'flex', gap:6 }}>
      {['LIKE','LOVE','WOW'].map(t=> (
        <button key={t} className={`btn ${type===t? '':'ghost'}`} onClick={()=>react(t)}>{t}</button>
      ))}
    </div>
  );
}