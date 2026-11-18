const styles = {
  auth: 'bg-[#5b3ac9] text-white rounded-md px-10 py-1.5 font-medium',
  filter: 'rounded-xl bg-white px-3 py-0.5 text-black/70 text-sm items-center',
} as const;

type Props = {
  label: string;
  style: keyof typeof styles;
};

export default function Button({ label, style }: Props) {
  return (
    <button className={styles[style]}>
      <span>{label}</span>
    </button>
  );
}
