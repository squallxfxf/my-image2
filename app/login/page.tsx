import { signIn } from '@/auth';

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md space-y-4 rounded bg-white p-6 shadow">
      <h1 className="text-xl font-semibold">登录</h1>
      <form
        action={async (formData) => {
          'use server';
          await signIn('credentials', {
            email: formData.get('email'),
            password: formData.get('password'),
            redirectTo: '/'
          });
        }}
        className="space-y-3"
      >
        <input name="email" type="email" placeholder="邮箱" className="w-full rounded border p-2" required />
        <input name="password" type="password" placeholder="密码" className="w-full rounded border p-2" required />
        <button className="w-full rounded bg-blue-600 p-2 text-white">登录</button>
      </form>
      <form
        action={async () => {
          'use server';
          await signIn('google', { redirectTo: '/' });
        }}
      >
        <button className="w-full rounded border p-2">Google 登录</button>
      </form>
    </div>
  );
}
