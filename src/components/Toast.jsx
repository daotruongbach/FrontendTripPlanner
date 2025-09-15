// let sub = null; // unused for now
export const Toast = ()=> null; // placeholder nếu đã có lib ngoài
Toast.success = (m)=> alert('✅ ' + m);
Toast.error   = (m)=> alert('❌ ' + m);
Toast.warn    = (m)=> alert('⚠️ ' + m);
Toast.info    = (m)=> alert('ℹ️ ' + m);
export default Toast;