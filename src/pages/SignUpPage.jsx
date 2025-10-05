import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth, saveOwnerUid } from '../firebase';

const SignUpPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignUp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!email || !password) {
      setError('Por favor, preencha todos os campos.');
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres.');
      setLoading(false);
      return;
    }

    try {
      // Criando o usuário no Firebase
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Salvar o UID do dono no Firestore
      const salonId = 'uniqueSalonId';  // Substitua com a ID do salão (pode ser gerada de forma única)
      saveOwnerUid(user.uid, salonId); // Salva o UID no Firestore

      navigate('/admin-dashboard'); // Redireciona para o painel do dono após cadastro
    } catch (err) {
      if (err.code === 'auth/email-already-in-use') {
        setError('Este e-mail já está registrado. Tente fazer o login ou use outro e-mail.');
      } else {
        setError('Erro ao criar conta. Tente novamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    navigate('/login');  // Se o e-mail já estiver registrado, redireciona para login
  };

  return (
    <div className="sign-up-container">
      <h2>Cadastro do Dono do Salão</h2>
      <form onSubmit={handleSignUp}>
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
        <button type="submit" disabled={loading}>
          {loading ? 'Criando Conta...' : 'Cadastrar'}
        </button>
      </form>
      <p>Já tem uma conta? <button onClick={handleLogin}>Faça login</button></p>
    </div>
  );
};

export default SignUpPage;
