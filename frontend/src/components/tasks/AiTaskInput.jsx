import { useState } from 'react';
import { Loader2, Sparkles } from 'lucide-react';

export default function AiTaskInput({ onSubmit }) {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!prompt.trim() || loading) return;
    setLoading(true);
    try {
      await onSubmit(prompt.trim());
      setPrompt('');
    } catch (err) {
      alert(
        err.response?.data?.detail || 'Ошибка при обработке задачи ИИ-агентом'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="min-w-64 flex-1 md:max-w-xl">
      <div className="relative">
        {loading ? (
          <Loader2 className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 animate-spin text-[#5B3AC9]" />
        ) : (
          <Sparkles className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#5B3AC9]" />
        )}
        <input
          type="text"
          disabled={loading}
          placeholder={
            loading
              ? 'ИИ анализирует задачу...'
              : 'Enter your task (например: Сделать физику к пятнице)'
          }
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          className="w-full rounded-lg border border-[#5B3AC9]/20 bg-white py-2.5 pr-4 pl-10 text-xs shadow-xs transition placeholder:text-gray-400 focus:border-[#5B3AC9] focus:ring-2 focus:ring-[#5B3AC9]/20 focus:outline-none disabled:opacity-70"
        />
      </div>
    </form>
  );
}
