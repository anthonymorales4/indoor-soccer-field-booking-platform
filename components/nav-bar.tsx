'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { UserRole } from '@/types';
import { LogOut, Calendar, LayoutDashboard, Shield } from 'lucide-react';

interface NavBarProps {
  email?: string;
  role?: UserRole;
}

export function NavBar({ email, role }: NavBarProps) {
  const router = useRouter();
  const supabase = createClient();

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  }

  return (
    <nav className="border-b bg-white dark:bg-zinc-950">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link href="/dashboard" className="text-lg font-bold">
            FieldBook
          </Link>
          <div className="hidden items-center gap-4 sm:flex">
            <Link
              href="/book"
              className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
            >
              <Calendar className="h-4 w-4" />
              Book Field
            </Link>
            <Link
              href="/dashboard"
              className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
            >
              <LayoutDashboard className="h-4 w-4" />
              My Bookings
            </Link>
            {role === 'admin' && (
              <Link
                href="/admin/dashboard"
                className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
              >
                <Shield className="h-4 w-4" />
                Admin
              </Link>
            )}
          </div>
        </div>
        <div className="flex items-center gap-4">
          {email && (
            <span className="hidden text-sm text-muted-foreground sm:block">
              {email}
            </span>
          )}
          <Button variant="ghost" size="sm" onClick={handleLogout}>
            <LogOut className="mr-1.5 h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </div>
    </nav>
  );
}
