import { Outlet } from 'react-router-dom';
import logo from '../assets/logo.png';

export default function AuthLayout() {
  return (
    <main className="flex min-h-screen w-full bg-linear-to-r from-[#543e9a] to-[#af96fe] px-20 py-10">
      <section className="flex w-[67%] flex-col justify-between rounded-l-3xl bg-linear-to-r from-[#492fa1] to-[#9775ff] px-15 py-10 font-semibold">
        <header className="flex flex-col justify-between">
          <h2 className="text-2xl text-white">Task Manager</h2>
          <div className="flex flex-col items-center justify-center gap-20">
            <img src={logo} alt="Task Manager" className="w-3/5 pt-15" />
            <span className="text-[15px] text-white/70">
              Login your account to create tasks
            </span>
          </div>
        </header>
        <span className="text-[11px] text-white/70">
          Portfolio project. Non commercial
        </span>
      </section>

      <section className="flex w-[37%] flex-col rounded-r-3xl bg-linear-to-r from-[#ecebeb] to-[#f6f6f6] p-10">
        <h2 className="text-2xl font-medium text-[#8164df]">Hello!</h2>
        <div className="flex w-full flex-1 flex-col items-center justify-center px-6">
          <Outlet />
        </div>
      </section>
    </main>
  );
}
