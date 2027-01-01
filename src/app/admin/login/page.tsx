import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { LoginForm } from '@/components/login-form';
import { getAdminSession } from '@/lib/auth';
import { isMockBackend } from '@/server/config';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin login',
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) redirect('/admin');
  let mockMode = false;
  try {
    mockMode = isMockBackend();
  } catch {
    mockMode = false;
  }
  return <LoginForm mockMode={mockMode} />;
}
