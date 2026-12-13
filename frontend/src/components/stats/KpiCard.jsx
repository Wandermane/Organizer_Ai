export default function KpiCard({ icon, label, value, color }) {
  return (
    <div className="rounded-xl border border-gray-200/70 bg-white p-4 shadow-xs">
      <div className={`mb-2 flex items-center gap-2 ${color}`}>
        {icon}
        <span className="text-[11px] font-medium text-gray-500">{label}</span>
      </div>
      <div className="text-2xl font-semibold text-gray-800">{value}</div>
    </div>
  );
}
