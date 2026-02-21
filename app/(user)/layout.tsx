import { getCurrentUser } from '@/lib/utils/auth';
import { NavBar } from '@/components/nav-bar';

export default async function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const result = await getCurrentUser();

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <NavBar
        email={result?.user?.email}
        role={result?.profile?.role}
      />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
