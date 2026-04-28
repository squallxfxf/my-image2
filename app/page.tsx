import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { CreditBalance } from '@/components/CreditBalance';
import { ImageStudioPage } from '@/components/ImageStudioPage';

export default async function Home() {
  const session = await auth();
  if (!session?.user) redirect('/login');

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Image Studio</h1>
      <CreditBalance credits={(session.user as any).credits ?? 0} />
      <ImageStudioPage />
    </div>
  );
}
