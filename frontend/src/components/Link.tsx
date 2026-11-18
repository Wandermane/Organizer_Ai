type Props = {
  label: string;
  href: string;
};

export default function Link({ label, href }: Props) {
  return (
    <a href={href} className="text-[#8164df] font-medium">
      {label}
    </a>
  );
}
