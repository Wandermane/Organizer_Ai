import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, authStorage } from '../api/client';

export default function LoginPage() {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/auth/login/json', { login, password });
      authStorage.setUser(res.data.user, res.data.access_token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Ошибка входа. Проверьте логин и пароль.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Левая колонка с градиентом */}
      <div
        className="w-full md:w-[62%] flex flex-col justify-between p-10 text-white"
        style={{ background: 'linear-gradient(135deg, #9775FF 0%, #492FA1 100%)' }}
      >
        <div className="text-2xl font-semibold tracking-wide">Task Manager</div>

        <div className="flex flex-col items-center my-auto">
          <img src="/logo.png" alt="Logo" className="w-80 md:w-96 object-contain mb-8" />
          <p className="text-base md:text-lg font-medium opacity-95">
            Login your account to create tasks
          </p>
        </div>

        <div className="text-xs opacity-75">Portfolio project. Non commercial</div>
      </div>

      {/* Правая колонка с формой */}
      <div className="w-full md:w-[38%] bg-[#EAEAEA] flex flex-col justify-center items-center p-8">
        <div className="w-full max-w-sm">
          <h1 className="text-2xl font-semibold text-[#6B5CE7] mb-6">Hello!</h1>

          <form onSubmit={handleSubmit} className="bg-[#F4F4F4] p-8 rounded-md shadow-sm">
            {error && (
              <div className="mb-4 text-xs text-red-600 bg-red-50 p-2 rounded">{error}</div>
            )}

            <div className="mb-6">
              <input
                type="text"
                placeholder="Email или логин"
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                required
                className="w-full bg-transparent border-b border-gray-300 py-2 text-sm text-gray-700 focus:outline-none focus:border-[#5B3AC9]"
              />
            </div>

            <div className="mb-2">
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-transparent border-b border-gray-300 py-2 text-sm text-gray-700 focus:outline-none focus:border-[#5B3AC9]"
              />
            </div>

            <div className="text-right mb-6">
              <span className="text-xs text-[#6B5CE7] cursor-pointer hover:underline">
                Forget password?
              </span>
            </div>

            <div className="flex flex-col items-center gap-3">
              <button
                type="submit"
                className="w-28 py-2 bg-[#5B3AC9] hover:bg-[#4c2eb3] text-white text-sm font-medium rounded-[3px] transition cursor-pointer"
              >
                Login
              </button>
              <Link to="/register" className="text-xs text-[#6B5CE7] hover:underline">
                Create account
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
