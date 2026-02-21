import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Calendar, Shield, CreditCard } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b bg-white dark:bg-zinc-950">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <span className="text-lg font-bold">FieldBook</span>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">Sign In</Button>
            </Link>
            <Link href="/signup">
              <Button size="sm">Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-4 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Book Your Indoor
            <br />
            Soccer Field
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            View real-time availability, request your time slot, and pay online.
            Simple booking for players, powerful management for admins.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Link href="/signup">
              <Button size="lg">Book Now</Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline">Sign In</Button>
            </Link>
          </div>
        </div>

        <div className="mt-20 grid max-w-4xl gap-8 sm:grid-cols-3">
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
              <Calendar className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-semibold">Real-Time Availability</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              See open time slots and book instantly. 1-hour blocks from 8 AM to 11 PM.
            </p>
          </div>
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-semibold">Admin Approval</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Requests are reviewed by the facility admin. Get approved within hours.
            </p>
          </div>
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
              <CreditCard className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-semibold">Secure Payments</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Pay securely via Stripe after approval. 24-hour payment window.
            </p>
          </div>
        </div>
      </main>

      <footer className="border-t py-6 text-center text-sm text-muted-foreground">
        <Link href="/admin/dashboard" className="hover:underline">Admin Login</Link>
      </footer>
    </div>
  );
}
