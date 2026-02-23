import { getAdminStats } from '@/lib/utils/analytics';
import { StatCard } from '@/components/admin/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ClipboardList, CalendarCheck, DollarSign, Clock } from 'lucide-react';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';

export default async function AdminDashboardPage() {
  const stats = await getAdminStats();
  const t = await getTranslations('AdminDashboard');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t('heading')}</h1>
        <p className="text-muted-foreground">{t('subtitle')}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/admin/requests">
          <StatCard
            title={t('pendingRequests')}
            value={stats.pendingCount}
            icon={ClipboardList}
          />
        </Link>
        <StatCard
          title={t('upcoming')}
          value={stats.upcomingCount}
          icon={CalendarCheck}
        />
        <StatCard
          title={t('revenue')}
          value={`$${stats.revenue.toLocaleString()}`}
          icon={DollarSign}
        />
        <StatCard
          title={t('popularSlots')}
          value={stats.popularSlots[0]?.time || 'N/A'}
          subtitle={stats.popularSlots[0] ? `${stats.popularSlots[0].count} ${t('bookings')}` : ''}
          icon={Clock}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t('popularTimeSlots')}</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.popularSlots.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t('noData')}</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('time')}</TableHead>
                    <TableHead className="text-right">{t('bookings')}</TableHead>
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
            <CardTitle className="text-base">{t('frequentCustomers')}</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.frequentCustomers.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t('noData')}</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('customer')}</TableHead>
                    <TableHead className="text-right">{t('bookings')}</TableHead>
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
