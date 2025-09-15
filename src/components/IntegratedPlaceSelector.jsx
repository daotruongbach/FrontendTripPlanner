import { useState, useEffect } from 'react';
import { listPlaces } from '../api/places';
import { usePlanner } from '../contexts/PlannerContext';

export default function IntegratedPlaceSelector({ dayIndex }) {
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const { addPlace } = usePlanner();

  useEffect(() => {
    loadPlaces();
  }, []);

  const loadPlaces = async () => {
    setLoading(true);
    try {
      const response = await listPlaces();
      setPlaces(response.data.results || response.data || []);
    } catch (error) {
      console.error('Error loading places:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPlaces = places.filter(place => 
    place.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (place.address && place.address.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleSelectPlace = (place) => {
    console.log('Selected place with coordinates:', {
      name: place.name,
      latitude: place.latitude,
      longitude: place.longitude,
      lat: place.lat,
      lng: place.lng
    });
    addPlace(dayIndex, place);
    setSearchTerm('');
    setShowDropdown(false);
  };

  return (
    <div style={{ position: 'relative', marginBottom: 16 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <input
          className="input"
          placeholder="🔍 Tìm và thêm địa điểm..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setShowDropdown(e.target.value.length > 0);
          }}
          onFocus={() => setShowDropdown(searchTerm.length > 0)}
          style={{ flex: 1 }}
        />
        {loading && <span style={{ fontSize: 12, color: '#64748b' }}>Đang tải...</span>}
      </div>

      {/* Dropdown results */}
      {showDropdown && filteredPlaces.length > 0 && (
        <div style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          right: 0,
          backgroundColor: 'white',
          border: '1px solid #e5e7eb',
          borderRadius: 8,
          maxHeight: 300,
          overflowY: 'auto',
          zIndex: 1000,
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
        }}>
          {filteredPlaces.slice(0, 8).map(place => (
            <div
              key={place.id}
              onClick={() => handleSelectPlace(place)}
              style={{
                padding: '12px 16px',
                borderBottom: '1px solid #f3f4f6',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#f8fafc'}
              onMouseLeave={(e) => e.target.style.backgroundColor = 'white'}
            >
              <div>
                <div style={{ fontWeight: 500 }}>{place.name}</div>
                {place.address && (
                  <div style={{ fontSize: 12, color: '#64748b' }}>{place.address}</div>
                )}
              </div>
              <div style={{ fontSize: 12, color: '#059669' }}>
                {(place.ticket_price || 0) > 0 ? `${(place.ticket_price || 0).toLocaleString()} ₫` : 'Miễn phí'}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Click outside to close */}
      {showDropdown && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 999
          }}
          onClick={() => setShowDropdown(false)}
        />
      )}
    </div>
  );
}