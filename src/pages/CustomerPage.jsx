import React, { useEffect, useState } from 'react';
import { getFirestore, collection, getDocs } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';

const db = getFirestore();

const CustomerPage = () => {
  const [salons, setSalons] = useState([]);
  const [filteredSalons, setFilteredSalons] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const [maxDistance, setMaxDistance] = useState(50);

  const navigate = useNavigate();

  useEffect(() => {
    const loadSalons = async () => {
      const snapshot = await getDocs(collection(db, 'salons'));
      const salonList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setSalons(salonList);
      setFilteredSalons(salonList);
    };
    loadSalons();
  }, []);

  const handleGetLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => setUserLocation({ lat: position.coords.latitude, lng: position.coords.longitude }),
        (error) => console.error('Erro ao obter localização', error)
      );
    } else alert('Geolocalização não suportada');
  };

  const getDistance = (lat1, lon1, lat2, lon2) => {
    const toRad = (v) => (v * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat/2)**2 + Math.cos(toRad(lat1))*Math.cos(toRad(lat2))*Math.sin(dLon/2)**2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const handleFilterByDistance = () => {
    if (!userLocation) return;
    const filtered = salons.filter(salon =>
      getDistance(userLocation.lat, userLocation.lng, salon.lat, salon.lng) <= maxDistance
    );
    setFilteredSalons(filtered);
  };

  return (
    <div className="customer-page content">
      <h2>Salões Disponíveis</h2>

      <div className="filter-section">
        <button onClick={handleGetLocation}>Obter minha localização</button>
        {userLocation && (
          <>
            <input 
              type="number" 
              value={maxDistance} 
              onChange={e => setMaxDistance(Number(e.target.value))} 
              placeholder="Distância máxima (km)" 
            />
            <button onClick={handleFilterByDistance}>Filtrar</button>
          </>
        )}
      </div>

      <ul className="salon-list">
        {filteredSalons.map(salon => (
          <li key={salon.id} className="salon-card">
            <div className="salon-info">
              <h3>{salon.name}</h3>
              <p>{salon.address}</p>
              <p>Avaliação: {salon.rating?.toFixed(1) || 0} ⭐ ({salon.totalReviews || 0} avaliações)</p>
              <button onClick={() => navigate(`/booking/${salon.id}`)}>Agendar / Avaliar</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default CustomerPage;
