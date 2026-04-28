import './globals.css';
import Link from 'next/link';
import { auth, signOut } from '@/auth';

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  return (
    <html lang="zh-CN">
      <body>
        <header className="border-b bg-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between p-4">
            <nav className="flex gap-4 text-sm">
              <Link href="/">Image Studio</Link>
              <Link href="/admin">Admin</Link>
            </nav>
            <div className="flex items-center gap-3 text-sm">
              <span>{session?.user?.email ?? '未登录'}</span>
              {session?.user && (
                <form
                  action={async () => {
                    'use server';
                    await signOut({ redirectTo: '/login' });
                  }}
                >
                  <button className="rounded bg-slate-900 px-3 py-1 text-white">退出</button>
                </form>
              )}
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-7xl p-4">{children}</main>
      </body>
    </html>
  );
}
