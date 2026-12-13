import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authStorage } from '../api/client';
import { authApi } from '../api/auth';

export default function LoginPage() {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const data = await authApi.login(login, password);
      authStorage.setUser(data.user, data.access_token);
      navigate('/tasks');
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          'Login error. Please check your username and password.'
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-md bg-[#F4F4F4] p-8 shadow-sm"
    >
      {error && (
        <div className="mb-4 rounded bg-red-50 p-2 text-xs text-red-600">
          {error}
        </div>
      )}

      <div className="mb-6">
        <input
          type="text"
          placeholder="Email or login"
          value={login}
          onChange={(e) => setLogin(e.target.value)}
          required
          className="w-full border-b border-gray-300 bg-transparent py-2 text-sm text-gray-700 focus:border-[#5B3AC9] focus:outline-none"
        />
      </div>

      <div className="mb-2">
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="w-full border-b border-gray-300 bg-transparent py-2 text-sm text-gray-700 focus:border-[#5B3AC9] focus:outline-none"
        />
      </div>

      <div className="mb-6 text-right">
        <span className="cursor-pointer text-xs text-[#6B5CE7] hover:underline">
          Forget password?
        </span>
      </div>

      <div className="flex flex-col items-center gap-3">
        <button
          type="submit"
          className="w-28 cursor-pointer rounded-[3px] bg-[#5B3AC9] py-2 text-sm font-medium text-white transition hover:bg-[#4c2eb3]"
        >
          Login
        </button>
        <Link to="/register" className="text-xs text-[#6B5CE7] hover:underline">
          Create account
        </Link>
      </div>
    </form>
  );
}
