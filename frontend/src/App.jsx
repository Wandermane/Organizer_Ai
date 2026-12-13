import { Navigate, Route, Routes } from 'react-router-dom';
import AuthLayout from './layouts/AuthLayout';
import RegisterPage from './pages/RegisterPage';
import LoginPage from './pages/LoginPage';
import HomeLayout from './layouts/HomeLayout';
import TasksPage from './pages/TasksPage';
import InactivePage from './pages/InactivePage';
import ArchivePage from './pages/ArchivePage';
import CategoriesPage from './pages/CategoriesPage';
import ChatPage from './pages/ChatPage';
import StatsPage from './pages/StatsPage';
import SchedulePage from './pages/SchedulePage';

export default function App() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
      </Route>
      {/* Приватные страницы: HomeLayout проверяет авторизацию */}
      <Route element={<HomeLayout />}>
        <Route path="/tasks" element={<TasksPage />} />
        <Route path="/inactive" element={<InactivePage />} />
        <Route path="/archive" element={<ArchivePage />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/chat" element={<ChatPage />} />
        <Route path="/stats" element={<StatsPage />} />
        <Route path="/schedule" element={<SchedulePage />} />
      </Route>

      <Route path="*" element={<Navigate to="/tasks" replace />} />
    </Routes>
  );
}
