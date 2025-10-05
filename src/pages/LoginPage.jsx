import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth, getOwnerUid } from '../firebase';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    try {
      // Tentando fazer login com e-mail e senha
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Buscar o UID do dono no Firestore
      const salonId = 'uniqueSalonId';  // Substitua com a ID do salão
      const ownerUid = await getOwnerUid(salonId);

      if (user.uid === ownerUid) {
        navigate('/admin-dashboard');
      } else {
        setError('Você não tem permissão para acessar esta área.');
      }
    } catch (err) {
      setError('Credenciais inválidas.');
    }
  };

  return (
    <div className="login-container">
      <h2>Login do Dono do Salão</h2>
      <form onSubmit={handleLogin}>
        <input
          type="email"
          placeholder="E-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Senha"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && <p className="error-message">{error}</p>}
        <button type="submit">Entrar</button>
      </form>
    </div>
  );
};

export default LoginPage;
