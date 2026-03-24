import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext'; // <-- импортируем хук

export default function Login() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth(); // <-- берём метод login из контекста

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await login(form); // <-- используем метод контекста
      navigate('/dashboard');
    } catch (err) {
      console.error('Login error:', err);
      setError(err.message || 'Ошибка входа. Проверьте логин и пароль.');
    } finally {
      setLoading(false);
    }
  }


  return (
    <div className="flex items-center justify-center min-h-[70vh]">
      <div className="w-[380px] bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-semibold mb-4">Вход в аккаунт</h2>
        
        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-md text-sm">
            {error}
          </div>
        )}
        
        <form onSubmit={submit} className="space-y-3">
          <input 
            required 
            value={form.username} 
            onChange={e => setForm({...form, username: e.target.value})} 
            className="w-full p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" 
            placeholder="Имя пользователя" 
            disabled={loading}
          />
          <input 
            required 
            value={form.password} 
            onChange={e => setForm({...form, password: e.target.value})} 
            type="password" 
            className="w-full p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" 
            placeholder="Пароль" 
            disabled={loading}
          />
          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 text-white py-3 rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Вход...' : 'Войти'}
          </button>
        </form>
        
        <div className="text-sm text-gray-500 mt-3">
          Нет аккаунта?{' '}
          <Link to="/register" className="text-indigo-600 hover:text-indigo-800">
            Зарегистрироваться
          </Link>
        </div>
      </div>
    </div>
  )
}