import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { 
  getFirestore, 
  collection, 
  getDocs, 
  addDoc, 
  query, 
  orderBy, 
  doc, 
  getDoc, 
  updateDoc 
} from 'firebase/firestore';
import { v4 as uuidv4 } from 'uuid';

const db = getFirestore();

const CustomerBookingPage = () => {
  const { salonId } = useParams();

  const [salon, setSalon] = useState(null);
  const [services, setServices] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [appointments, setAppointments] = useState([]);

  const [clientName, setClientName] = useState(''); // nome opcional
  const [selectedService, setSelectedService] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [selectedTime, setSelectedTime] = useState('');

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');

  // Carregar dados do salão
  useEffect(() => {
    const loadSalon = async () => {
      const salonRef = doc(db, 'salons', salonId);
      const salonSnap = await getDoc(salonRef);
      if (salonSnap.exists()) setSalon(salonSnap.data());
      else console.error('Salão não encontrado.');
    };

    const loadServices = async () => {
      const svcSnap = await getDocs(collection(db, `salons/${salonId}/services`));
      setServices(svcSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    };

    const loadEmployees = async () => {
      const empSnap = await getDocs(collection(db, `salons/${salonId}/employees`));
      setEmployees(empSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    };

    const loadAppointments = async () => {
      const appSnap = await getDocs(query(collection(db, `salons/${salonId}/appointments`), orderBy('time', 'asc')));
      setAppointments(appSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    };

    loadSalon();
    loadServices();
    loadEmployees();
    loadAppointments();
  }, [salonId]);

  // Criar agendamento
  const handleBooking = async () => {
    if (!selectedService || !selectedEmployee || !selectedTime) {
      alert('Selecione serviço, profissional e horário.');
      return;
    }

    const tempClientId = uuidv4();

    try {
      await addDoc(collection(db, `salons/${salonId}/appointments`), {
        clientId: tempClientId,
        clientName: clientName || '', // salva nome opcional
        serviceId: selectedService.id,
        serviceName: selectedService.name,
        employeeId: selectedEmployee.id,
        employeeName: selectedEmployee.name,
        time: selectedTime,
        createdAt: new Date()
      });

      alert('Agendamento realizado com sucesso!');
      setClientName('');
      setSelectedService('');
      setSelectedEmployee('');
      setSelectedTime('');
    } catch (err) {
      console.error(err);
      alert('Erro ao agendar.');
    }
  };

  // Adicionar avaliação
  const handleAddReview = async () => {
    if (!rating) {
      alert('Selecione a nota da avaliação.');
      return;
    }

    const tempClientId = uuidv4();

    try {
      await addDoc(collection(db, `salons/${salonId}/reviews`), {
        clientId: tempClientId,
        clientName: clientName || '', // salva nome opcional
        rating,
        comment,
        createdAt: new Date()
      });

      const salonRef = doc(db, 'salons', salonId);
      const newTotal = (salon.totalReviews || 0) + 1;
      const newRating = ((salon.rating || 0) * (salon.totalReviews || 0) + rating) / newTotal;

      await updateDoc(salonRef, {
        rating: newRating,
        totalReviews: newTotal
      });

      setSalon({ ...salon, rating: newRating, totalReviews: newTotal });
      setRating(0);
      setComment('');
      setClientName('');
      alert('Avaliação enviada com sucesso!');
    } catch (err) {
      console.error(err);
      alert('Erro ao enviar avaliação.');
    }
  };

  if (!salon) return <div>Carregando salão...</div>;

  return (
    <div className="booking-page content">
      <h2>{salon.name}</h2>
      <p>{salon.address}</p>
      <p>Avaliação: {salon.rating?.toFixed(1) || 0} ⭐ ({salon.totalReviews || 0} avaliações)</p>

      {/* Nome do cliente */}
      <div className="booking-section">
        <input
          type="text"
          placeholder="Seu nome (opcional)"
          value={clientName}
          onChange={e => setClientName(e.target.value)}
        />
      </div>

      {/* Agendamento */}
      <div className="booking-section">
        <h3>Agendar Serviço</h3>
        <select onChange={e => setSelectedService(services.find(s => s.id === e.target.value))} value={selectedService?.id || ''}>
          <option value="">Selecione serviço</option>
          {services.map(s => (
            <option key={s.id} value={s.id}>{s.name} - R${s.price} ({s.duration})</option>
          ))}
        </select>

        <select onChange={e => setSelectedEmployee(employees.find(emp => emp.id === e.target.value))} value={selectedEmployee?.id || ''}>
          <option value="">Selecione profissional</option>
          {employees.map(emp => (
            <option key={emp.id} value={emp.id}>{emp.name}</option>
          ))}
        </select>

        <input type="time" value={selectedTime} onChange={e => setSelectedTime(e.target.value)} />
        <button onClick={handleBooking}>Confirmar Agendamento</button>
      </div>

      {/* Avaliação */}
      <div className="booking-section">
        <h3>Deixe sua Avaliação</h3>
        <select value={rating} onChange={e => setRating(Number(e.target.value))}>
          <option value={0}>Selecione nota</option>
          <option value={1}>1 ⭐</option>
          <option value={2}>2 ⭐</option>
          <option value={3}>3 ⭐</option>
          <option value={4}>4 ⭐</option>
          <option value={5}>5 ⭐</option>
        </select>
        <textarea placeholder="Comentário (opcional)" value={comment} onChange={e => setComment(e.target.value)}></textarea>
        <button onClick={handleAddReview}>Enviar Avaliação</button>
      </div>
    </div>
  );
};

export default CustomerBookingPage;
