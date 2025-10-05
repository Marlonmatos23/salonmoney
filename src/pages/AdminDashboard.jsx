import React, { useEffect, useState } from 'react';
import { auth, getOwnerUid } from '../firebase';
import { getFirestore, collection, addDoc, getDocs, doc, setDoc, getDoc, deleteDoc } from "firebase/firestore";
import { onAuthStateChanged } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';

const db = getFirestore();
const salonId = 'uniqueSalonId';

const AdminDashboard = () => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  // Dados do salão
  const [salonName, setSalonName] = useState('');
  const [lat, setLat] = useState(null);
  const [lng, setLng] = useState(null);

  // Funcionários
  const [employees, setEmployees] = useState([]);
  const [employeeName, setEmployeeName] = useState('');

  // Serviços
  const [services, setServices] = useState([]);
  const [serviceName, setServiceName] = useState('');
  const [servicePrice, setServicePrice] = useState('');
  const [serviceDuration, setServiceDuration] = useState('');

  // Estado de edição de serviço
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [editingServiceName, setEditingServiceName] = useState('');
  const [editingServicePrice, setEditingServicePrice] = useState('');
  const [editingServiceDuration, setEditingServiceDuration] = useState('');

  // Agendamentos
  const [appointments, setAppointments] = useState([]);

  const navigate = useNavigate();

  // Verificação de dono
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const ownerUid = await getOwnerUid(salonId);
        if (user.uid === ownerUid) setIsAdmin(true);
        else navigate('/');
      } else navigate('/');
      setLoading(false);
    });
    return unsubscribe;
  }, [navigate]);

  // Carregar dados
  useEffect(() => {
    if (!isAdmin) return;

    const loadEmployees = async () => {
      const snapshot = await getDocs(collection(db, `salons/${salonId}/employees`));
      setEmployees(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    };

    const loadServices = async () => {
      const snapshot = await getDocs(collection(db, `salons/${salonId}/services`));
      setServices(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    };

    const loadAppointments = async () => {
      const snapshot = await getDocs(collection(db, `salons/${salonId}/appointments`));
      setAppointments(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    };

    const loadSalonData = async () => {
      const salonRef = doc(db, 'salons', salonId);
      const docSnap = await getDoc(salonRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        setSalonName(data.name || '');
        setLat(data.lat || null);
        setLng(data.lng || null);
      }
    };

    loadEmployees();
    loadServices();
    loadAppointments();
    loadSalonData();
  }, [isAdmin]);

  // Funcionários
  const handleAddEmployee = async () => {
    if (!employeeName) return;
    await addDoc(collection(db, `salons/${salonId}/employees`), { name: employeeName });
    setEmployeeName('');
    const snapshot = await getDocs(collection(db, `salons/${salonId}/employees`));
    setEmployees(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  // Serviços
  const handleAddService = async () => {
    if (!serviceName || !servicePrice || !serviceDuration) return;
    await addDoc(collection(db, `salons/${salonId}/services`), {
      name: serviceName,
      price: parseFloat(servicePrice),
      duration: serviceDuration
    });
    setServiceName(''); setServicePrice(''); setServiceDuration('');
    const snapshot = await getDocs(collection(db, `salons/${salonId}/services`));
    setServices(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  const handleUpdateService = async (serviceId) => {
    try {
      const serviceRef = doc(db, `salons/${salonId}/services`, serviceId);
      await setDoc(serviceRef, {
        name: editingServiceName,
        price: parseFloat(editingServicePrice),
        duration: editingServiceDuration
      }, { merge: true });

      setServices(prev => prev.map(s => s.id === serviceId ? {
        ...s,
        name: editingServiceName,
        price: parseFloat(editingServicePrice),
        duration: editingServiceDuration
      } : s));

      setEditingServiceId(null);
      alert('Serviço atualizado com sucesso!');
    } catch (err) {
      console.error('Erro ao atualizar serviço:', err);
      alert('Erro ao atualizar serviço.');
    }
  };

  const handleDeleteService = async (serviceId) => {
    if (!window.confirm('Deseja realmente apagar este serviço?')) return;
    try {
      const serviceRef = doc(db, `salons/${salonId}/services`, serviceId);
      await deleteDoc(serviceRef);
      setServices(prev => prev.filter(s => s.id !== serviceId));
    } catch (err) {
      console.error('Erro ao apagar serviço:', err);
      alert('Erro ao apagar serviço.');
    }
  };

  // Geolocalização
  const handleSetLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLat(pos.coords.latitude);
          setLng(pos.coords.longitude);
          alert(`Localização definida: ${pos.coords.latitude}, ${pos.coords.longitude}`);
        },
        (err) => alert('Erro ao obter localização: ' + err.message)
      );
    } else alert('Geolocalização não suportada');
  };

  const handlePublishSalon = async () => {
    try {
      const salonRef = doc(db, 'salons', salonId);
      await setDoc(salonRef, { name: salonName, lat, lng }, { merge: true });
      alert('Salão publicado/atualizado com sucesso!');
    } catch (err) {
      console.error(err);
      alert('Erro ao publicar salão.');
    }
  };

  if (loading) return <div>Carregando...</div>;

  return (
    <div className="admin-dashboard content">

      {/* Salão */}
      <section className="salon-info">
        <h2>Informações do Salão</h2>
        <input type="text" placeholder="Nome do salão" value={salonName} onChange={e => setSalonName(e.target.value)} />
        <button onClick={handlePublishSalon}>Publicar / Atualizar Salão</button>
        <button onClick={handleSetLocation}>Usar minha localização</button>
      </section>

      {/* Funcionários */}
      <section className="cards-section">
        <h2>Funcionários</h2>
        <div className="cards-container">
          {employees.map(emp => <div key={emp.id} className="card neon-card">{emp.name}</div>)}
          <div className="card add-card">
            <input type="text" placeholder="Novo funcionário" value={employeeName} onChange={e => setEmployeeName(e.target.value)} />
            <button onClick={handleAddEmployee}>Adicionar</button>
          </div>
        </div>
      </section>

      {/* Serviços */}
      <section className="cards-section">
        <h2>Serviços</h2>
        <div className="cards-container">
          {services.map(svc => (
            <div key={svc.id} className="card neon-card">
              {editingServiceId === svc.id ? (
                <>
                  <input type="text" value={editingServiceName} onChange={e => setEditingServiceName(e.target.value)} />
                  <input type="number" value={editingServicePrice} onChange={e => setEditingServicePrice(e.target.value)} />
                  <input type="text" value={editingServiceDuration} onChange={e => setEditingServiceDuration(e.target.value)} />
                  <button onClick={() => handleUpdateService(svc.id)}>Salvar</button>
                  <button onClick={() => setEditingServiceId(null)}>Cancelar</button>
                </>
              ) : (
                <>
                  <p>{svc.name}</p>
                  <p>R${svc.price} - {svc.duration}</p>
                  <button onClick={() => {
                    setEditingServiceId(svc.id);
                    setEditingServiceName(svc.name);
                    setEditingServicePrice(svc.price);
                    setEditingServiceDuration(svc.duration);
                  }}>Editar</button>
                  <button onClick={() => handleDeleteService(svc.id)}>Apagar</button>
                </>
              )}
            </div>
          ))}
          {/* Adicionar novo serviço */}
          <div className="card add-card">
            <input type="text" placeholder="Nome do serviço" value={serviceName} onChange={e => setServiceName(e.target.value)} />
            <input type="number" placeholder="Preço" value={servicePrice} onChange={e => setServicePrice(e.target.value)} />
            <input type="text" placeholder="Duração" value={serviceDuration} onChange={e => setServiceDuration(e.target.value)} />
            <button onClick={handleAddService}>Adicionar</button>
          </div>
        </div>
      </section>

      {/* Agendamentos */}
      <section className="appointments-section">
        <h2>Agendamentos</h2>
        <table className="appointments-table">
          <thead>
            <tr>
              <th>Cliente</th>
              <th>Serviço</th>
              <th>Profissional</th>
              <th>Horário</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map(app => (
              <tr key={app.id}>
                <td>{app.clientName && app.clientName !== '' ? app.clientName : app.clientId}</td>
                <td>{app.serviceName}</td>
                <td>{app.employeeName}</td>
                <td>{app.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
};

export default AdminDashboard;
