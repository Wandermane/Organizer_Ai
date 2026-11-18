import logo from '@/assets/logo.png';
import { Outlet } from 'react-router-dom';

export default function AuthLayout() {
  return (
    <div
      className="
        flex w-full h-screen
        md:bg-linear-to-r md:from-[#543e9a] md:to-[#af96fe]
        md:px-20 md:py-10
      "
    >
      <div
        className="
          max-md:hidden font-semibold w-[67%] px-15 py-10
          flex flex-col justify-between rounded-l-3xl
          bg-linear-to-r from-[#492fa1] to-[#9775ff]
        "
      >
        <div className="flex flex-col justify-between">
          <span className="text-2xl text-white">Task Manager</span>
          <img src={logo} className="w-full flex items-center pt-15" />
        </div>
        <span className="text-[11px] text-white/70">Portfolio project. Non commercial</span>
      </div>

      <div
        className="
          w-full p-10 bg-linear-to-r from-[#ecebeb] to-[#f6f6f6]
          md:w-[37%] md:rounded-r-3xl flex flex-col
        "
      >
        <span className="text-[#8164df] font-medium text-2xl">Hello!</span>
        <div className="w-full h-full flex flex-col justify-center">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
