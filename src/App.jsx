import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import SignUpPage from './pages/SignUpPage';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/AdminDashboard';
import CustomerPage from './pages/CustomerPage';
import CustomerBookingPage from './pages/CustomerBookingPage';
import './App.css';

const App = () => {
  return (
    <Router>
      <Header />

      <Routes>
        {/* Página inicial */}
        <Route path="/" element={<Navigate to="/customer" />} />

        {/* Cadastro e login do dono */}
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/login" element={<LoginPage />} />

        {/* Painel do dono do salão */}
        <Route path="/admin-dashboard" element={<AdminDashboard />} />

        {/* Tela do cliente (lista de salões + filtro) */}
        <Route path="/customer" element={<CustomerPage />} />

        {/* Página de agendamento público de um salão */}
        <Route path="/booking/:salonId" element={<CustomerBookingPage />} />

        {/* Rota catch-all */}
        <Route path="*" element={<h2>Página não encontrada</h2>} />
      </Routes>

      <Footer />
    </Router>
  );
};

export default App;
