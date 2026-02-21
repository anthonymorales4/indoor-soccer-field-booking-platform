import { getAdminStats } from '@/lib/utils/analytics';
import { StatCard } from '@/components/admin/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ClipboardList, CalendarCheck, DollarSign, Clock } from 'lucide-react';
import Link from 'next/link';

export default async function AdminDashboardPage() {
  const stats = await getAdminStats();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">Overview of your field bookings.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/admin/requests">
          <StatCard
            title="Pending Requests"
            value={stats.pendingCount}
            icon={ClipboardList}
          />
        </Link>
        <StatCard
          title="Upcoming (7 days)"
          value={stats.upcomingCount}
          icon={CalendarCheck}
        />
        <StatCard
          title="Revenue This Month"
          value={`$${stats.revenue.toLocaleString()}`}
          icon={DollarSign}
        />
        <StatCard
          title="Popular Slots"
          value={stats.popularSlots[0]?.time || 'N/A'}
          subtitle={stats.popularSlots[0] ? `${stats.popularSlots[0].count} bookings` : ''}
          icon={Clock}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Popular Time Slots</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.popularSlots.length === 0 ? (
              <p className="text-sm text-muted-foreground">No data yet.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Time</TableHead>
                    <TableHead className="text-right">Bookings</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stats.popularSlots.map((slot, i) => (
                    <TableRow key={i}>
                      <TableCell>{slot.time}</TableCell>
                      <TableCell className="text-right">{slot.count}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Frequent Customers</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.frequentCustomers.length === 0 ? (
              <p className="text-sm text-muted-foreground">No data yet.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead className="text-right">Bookings</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stats.frequentCustomers.map((customer, i) => (
                    <TableRow key={i}>
                      <TableCell>{customer.email}</TableCell>
                      <TableCell className="text-right">{customer.count}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
