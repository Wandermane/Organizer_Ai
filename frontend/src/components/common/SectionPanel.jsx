export default function SectionPanel({ title, count, dot, children }) {
  return (
    <div className="min-h-135 rounded-xl bg-[#F4F5F7] p-6">
      <div className="mb-6 flex items-center gap-2">
        {dot && <span className={`h-2 w-2 rounded-full ${dot}`} />}
        <h2 className="text-sm font-semibold text-gray-800">{title}</h2>
        {count > 0 && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-gray-200 px-1.5 text-[10px] font-semibold text-gray-600">
            {count}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}
