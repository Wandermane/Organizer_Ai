import { useId, type InputHTMLAttributes } from 'react';

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
};

export default function Input({
  label,
  id: providedId,
  className = 'border-b border-black/50 focus:outline-none',
  ...inputProps
}: Props) {
  const generatedId = useId();
  const id = providedId ?? generatedId;

  return (
    <label htmlFor={id} className="flex w-full flex-col text-black/50">
      <span className="mb-3">{label}</span>
      <input id={id} type="text" className={className} {...inputProps} />
    </label>
  );
}
