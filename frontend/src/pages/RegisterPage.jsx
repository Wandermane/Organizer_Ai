import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../api/auth';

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
      await authApi.register({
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
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-sm rounded-md bg-[#F2F2F2] p-8 shadow-sm"
    >
      {error && (
        <div className="mb-4 rounded bg-red-50 p-2 text-xs text-red-600">
          {error}
        </div>
      )}

      <div className="space-y-5">
        <input
          name="login"
          type="text"
          placeholder="Login"
          value={formData.login}
          onChange={handleChange}
          required
          className="w-full border-b border-gray-300 bg-transparent py-1.5 text-sm focus:border-[#5B3AC9] focus:outline-none"
        />
        <input
          name="email"
          type="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
          required
          className="w-full border-b border-gray-300 bg-transparent py-1.5 text-sm focus:border-[#5B3AC9] focus:outline-none"
        />
        <input
          name="password"
          type="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          required
          className="w-full border-b border-gray-300 bg-transparent py-1.5 text-sm focus:border-[#5B3AC9] focus:outline-none"
        />
        <input
          name="second_name"
          type="text"
          placeholder="Last name"
          value={formData.second_name}
          onChange={handleChange}
          required
          className="w-full border-b border-gray-300 bg-transparent py-1.5 text-sm focus:border-[#5B3AC9] focus:outline-none"
        />
        <input
          name="first_name"
          type="text"
          placeholder="First name"
          value={formData.first_name}
          onChange={handleChange}
          required
          className="w-full border-b border-gray-300 bg-transparent py-1.5 text-sm focus:border-[#5B3AC9] focus:outline-none"
        />
        <input
          name="middle_name"
          type="text"
          placeholder="Middle name"
          value={formData.middle_name}
          onChange={handleChange}
          className="w-full border-b border-gray-300 bg-transparent py-1.5 text-sm focus:border-[#5B3AC9] focus:outline-none"
        />
      </div>

      <div className="mt-8 flex flex-col items-center gap-3">
        <button
          type="submit"
          className="w-36 cursor-pointer rounded-[3px] bg-[#5B3AC9] py-2 text-sm font-medium text-white transition hover:bg-[#4c2eb3]"
        >
          Create
        </button>
        <Link to="/login" className="text-xs text-[#6B5CE7] hover:underline">
          Login
        </Link>
      </div>
    </form>
  );
}
