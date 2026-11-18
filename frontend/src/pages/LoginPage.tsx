import Button from '@/components/Button';
import Input from '@/components/Input';
import Link from '@/components/Link';

export default function LoginPage() {
  return (
    <div className="w-full flex flex-col gap-25 px-6">
      <div className="flex flex-col gap-5">
        <Input label="Email" />
        <div className="flex flex-col items-end gap-2">
          <Input label="Password" />
          <Link label="Forgot password?" href="" />
        </div>
      </div>

      <div className="flex flex-col items-center gap-4">
        <Button label="Login" style="auth" />
        <Link label="Create account" href="/register" />
      </div>
    </div>
  );
}
