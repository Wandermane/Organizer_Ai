import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    login: '',
    email: '',
    password: '',
    second_name: '',
    first_name: '',
    middle_name: '',
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/users/', {
        ...formData,
        middle_name: formData.middle_name || null,
        role: 'user',
      });
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.detail || 'Ошибка при создании аккаунта');
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#E5E5E5]">
      <div className="h-5 w-full" style={{ background: 'linear-gradient(90deg, #9775FF 0%, #492FA1 100%)' }} />

      <div className="flex justify-center items-center p-4 my-auto">
        <form onSubmit={handleSubmit} className="w-full max-w-sm bg-[#F2F2F2] p-8 rounded-md shadow-sm">
          {error && (
            <div className="mb-4 text-xs text-red-600 bg-red-50 p-2 rounded">{error}</div>
          )}

          <div className="space-y-5">
            <input
              name="login"
              type="text"
              placeholder="Login"
              value={formData.login}
              onChange={handleChange}
              required
              className="w-full bg-transparent border-b border-gray-300 py-1.5 text-sm focus:outline-none focus:border-[#5B3AC9]"
            />
            <input
              name="email"
              type="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full bg-transparent border-b border-gray-300 py-1.5 text-sm focus:outline-none focus:border-[#5B3AC9]"
            />
            <input
              name="password"
              type="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              required
              className="w-full bg-transparent border-b border-gray-300 py-1.5 text-sm focus:outline-none focus:border-[#5B3AC9]"
            />
            <input
              name="second_name"
              type="text"
              placeholder="Last name"
              value={formData.second_name}
              onChange={handleChange}
              required
              className="w-full bg-transparent border-b border-gray-300 py-1.5 text-sm focus:outline-none focus:border-[#5B3AC9]"
            />
            <input
              name="first_name"
              type="text"
              placeholder="First name"
              value={formData.first_name}
              onChange={handleChange}
              required
              className="w-full bg-transparent border-b border-gray-300 py-1.5 text-sm focus:outline-none focus:border-[#5B3AC9]"
            />
            <input
              name="middle_name"
              type="text"
              placeholder="Middle name"
              value={formData.middle_name}
              onChange={handleChange}
              className="w-full bg-transparent border-b border-gray-300 py-1.5 text-sm focus:outline-none focus:border-[#5B3AC9]"
            />
          </div>

          <div className="mt-8 flex flex-col items-center gap-3">
            <button
              type="submit"
              className="w-36 py-2 bg-[#5B3AC9] hover:bg-[#4c2eb3] text-white text-sm font-medium rounded-[3px] transition cursor-pointer"
            >
              Create
            </button>
            <Link to="/login" className="text-xs text-[#6B5CE7] hover:underline">
              Login
            </Link>
          </div>
        </form>
      </div>

      <div className="h-5 w-full" style={{ background: 'linear-gradient(90deg, #9775FF 0%, #492FA1 100%)' }} />
    </div>
  );
}
