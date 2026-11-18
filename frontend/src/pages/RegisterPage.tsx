import Button from '@/components/Button';
import Input from '@/components/Input';
import Link from '@/components/Link';

export default function RegisterPage() {
  return (
    <div className="w-full flex flex-col items-center px-6 gap-9">
      <div className="flex flex-col gap-5 w-full">
        <Input label="Email" />
        <Input label="Password" />
        <Input label="Last name" />
        <Input label="First name" />
      </div>
      <div className="flex flex-col items-center gap-4 w-full">
        <Button label="Create" style="auth" />
        <Link label="Login" href="/login" />
      </div>
    </div>
  );
}
