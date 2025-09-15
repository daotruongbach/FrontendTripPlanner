export const formatMoney = (v) =>
(v ?? 0).toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });
export const n = (x) => Number.isFinite(+x) ? +x : 0;