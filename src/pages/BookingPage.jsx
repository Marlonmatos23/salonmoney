import React, { useState } from 'react';

const BookingPage = () => {
    const [service, setService] = useState('');
    const [professional, setProfessional] = useState('');
    const [time, setTime] = useState('');

    const handleBooking = () => {
        alert(`Agendamento feito: ${service} com ${professional} às ${time}`);
    };

    return (
        <div>
            <h2>Agendamento de Serviço</h2>
            <select onChange={(e) => setService(e.target.value)}>
                <option value="">Escolha um Serviço</option>
                <option value="Corte de Cabelo">Corte de Cabelo</option>
                <option value="Manicure">Manicure</option>
            </select>
            <select onChange={(e) => setProfessional(e.target.value)}>
                <option value="">Escolha um Profissional</option>
                <option value="João">João</option>
                <option value="Maria">Maria</option>
            </select>
            <input
                type="time"
                onChange={(e) => setTime(e.target.value)}
                value={time}
            />
            <button onClick={handleBooking}>Agendar</button>
        </div>
    );
};

export default BookingPage;
