export default function EmptyState({ icon: Icon, text, className = 'h-64' }) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-2 text-sm text-gray-400 ${className}`}
    >
      {Icon && <Icon className="h-8 w-8 text-gray-300" strokeWidth={1.5} />}
      {text}
    </div>
  );
}
