export default function ChartCard({ title, icon, children }) {
  return (
    <div className="rounded-xl border border-gray-200/70 bg-white p-4 shadow-xs">
      <div className="mb-3 flex items-center gap-2">
        <span className="text-[#5B3AC9]">{icon}</span>
        <h3 className="text-sm font-semibold text-gray-800">{title}</h3>
      </div>
      {children}
    </div>
  );
}
