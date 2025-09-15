import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { estimateLegDistance } from '../api/distance';

const Ctx = createContext(null);
// eslint-disable-next-line react-refresh/only-export-components
export const usePlanner = () => useContext(Ctx);

const priceOf = (p) => p?.ticket_price ?? p?.ticket_fee ?? 0;

export default function PlannerProvider({ children }) {
  const [name, setName] = useState('Lịch trình 1');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  // [{date,label,items:[{...place, transport, leg?}], totalCost}]
  const [days, setDays] = useState([]);

  // load/persist localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem('planner');
      if (raw) {
        const s = JSON.parse(raw);
        setName(s.name ?? 'Lịch trình 1');
        setStartDate(s.startDate ?? '');
        setEndDate(s.endDate ?? '');
        setDays(s.days ?? []);
      }
    } catch {
      // Ignore parsing errors
    }
  }, []);
  useEffect(() => {
    localStorage.setItem('planner', JSON.stringify({ name, startDate, endDate, days }));
  }, [name, startDate, endDate, days]);

  // tạo dải ngày
  const setRange = useCallback((s, e) => {
    if (!s || !e) return setDays([]);
    const S = new Date(s), E = new Date(e); if (E < S) return;
    const arr = [];
    for (let cur = new Date(S); cur <= E; cur.setDate(cur.getDate() + 1)) {
      arr.push({
        date: new Date(cur).toISOString().split('T')[0],
        label: new Date(cur).toLocaleDateString('vi-VN', { weekday: 'short', day: '2-digit', month: '2-digit' }),
        items: [],
        totalCost: 0,
      });
    }
    setDays(arr);
  }, []);

  const computeDayTotal = (d) =>
    d.items.reduce((sum, p, i) => sum + priceOf(p) + (i > 0 ? (p.leg?.cost_vnd || 0) : 0), 0);

  // tính lại leg cho cặp (pi-1 -> pi)
  const recalcLeg = useCallback((di, pi) => {
    setDays(prev => {
      const draft = structuredClone(prev);
      const d = draft[di];
      if (!d || pi <= 0 || pi >= d.items.length) return draft;

      const a = d.items[pi - 1], b = d.items[pi];
      const aLat = a.latitude ?? a.lat, aLng = a.longitude ?? a.lng;
      const bLat = b.latitude ?? b.lat, bLng = b.longitude ?? b.lng;
      if ([aLat, aLng, bLat, bLng].some(v => v == null)) return draft;

      (async () => {
        try {
          const leg = await estimateLegDistance(
            { lat: aLat, lng: aLng },
            { lat: bLat, lng: bLng },
            b.transport || 'walk'
          );
          setDays(curr => {
            const nd = structuredClone(curr);
            const day = nd[di]; if (!day || pi >= day.items.length) return nd;
            day.items[pi].leg = { distance_m: leg.distance_m, duration_s: leg.duration_s, cost_vnd: leg.cost_vnd };
            day.totalCost = computeDayTotal(day);
            return nd;
          });
        } catch (e) { console.error('distance error', e); }
      })();

      return draft;
    });
  }, []);

  // thêm điểm vào ngày di
  const addPlace = useCallback((di, place) => {
    setDays(prev => {
      const d = structuredClone(prev);
      if (!d[di]) return d;
      if (!d[di].items.find(x => x.id === place.id)) d[di].items.push({ ...place, transport: 'walk' });
      return d;
    });
    setTimeout(() => {
      setDays(prev => {
        const d = structuredClone(prev); const day = d[di];
        if (!day || day.items.length < 2) return d;
        const pi = day.items.length - 1; recalcLeg(di, pi);
        return d;
      });
    }, 0);
  }, [recalcLeg]);

  // cập nhật place trong ngày
  const updatePlace = useCallback((di, pi, updatedPlace) => {
    setDays(prev => {
      const d = structuredClone(prev);
      if (d[di]?.items?.[pi]) {
        d[di].items[pi] = { ...d[di].items[pi], ...updatedPlace };
        // Tính lại tổng chi phí ngày
        d[di].totalCost = computeDayTotal(d[di]);
      }
      return d;
    });
  }, []);

  // xóa place khỏi ngày
  const removePlace = useCallback((di, pi) => {
    setDays(prev => {
      const d = structuredClone(prev);
      if (d[di]?.items?.[pi]) {
        d[di].items.splice(pi, 1);
        // Tính lại tổng chi phí ngày
        d[di].totalCost = computeDayTotal(d[di]);
      }
      return d;
    });
  }, []);

  // đổi phương tiện
  const setTransport = useCallback((di, pi, mode) => {
    setDays(prev => {
      const d = structuredClone(prev);
      if (d[di]?.items?.[pi]) d[di].items[pi].transport = mode;
      return d;
    });
    if (pi >= 1) recalcLeg(di, pi);
  }, [recalcLeg]);

  const clear = useCallback(() => {
    setName('Lịch trình 1'); setStartDate(''); setEndDate(''); setDays([]);
    localStorage.removeItem('planner');
  }, []);

  const value = useMemo(() => ({
    name, setName,
    startDate, setStartDate,
    endDate, setEndDate,
    days, setDays,
    setRange, addPlace, setTransport, recalcLeg, clear, updatePlace, removePlace,
  }), [name, startDate, endDate, days, setRange, addPlace, setTransport, recalcLeg, clear, updatePlace, removePlace]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}


