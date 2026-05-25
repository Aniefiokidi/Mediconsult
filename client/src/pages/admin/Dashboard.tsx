import React, { useEffect, useState } from 'react';
import { Users, UserCheck, CalendarDays, DollarSign } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { StatCard } from '../../components/ui/StatCard';
import { StatCardSkeleton } from '../../components/ui/Skeleton';
import { StatusBadge } from '../../components/ui/Badge';
import { Avatar } from '../../components/ui/Avatar';
import { adminApi } from '../../services/api';
import type { Booking, Doctor, Patient } from '../../types';
import { formatDate, formatDateTime, formatCurrency } from '../../utils/format';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface Stats {
  totalDoctors: number;
  totalPatients: number;
  bookingsToday: number;
  revenueToday: number;
  monthlyRevenue: number;
  recentDoctors: (Doctor & { user: { createdAt: string; email: string } })[];
  recentPatients: (Patient & { user: { createdAt: string; email: string } })[];
  recentBookings: Booking[];
}

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.getStats().then((r) => setStats(r.data.data)).finally(() => setLoading(false));
  }, []);

  const chartData = [
    { label: 'Today', amount: stats?.revenueToday || 0 },
    { label: 'Month', amount: stats?.monthlyRevenue || 0 },
  ];

  return (
    <PageWrapper title="Admin Dashboard" subtitle="Platform overview">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
        ) : (
          <>
            <StatCard label="Total Doctors" value={stats?.totalDoctors || 0} icon={<UserCheck size={18} />} />
            <StatCard label="Total Patients" value={stats?.totalPatients || 0} icon={<Users size={18} />} />
            <StatCard label="Bookings Today" value={stats?.bookingsToday || 0} icon={<CalendarDays size={18} />} />
            <StatCard label="Revenue Today" value={formatCurrency(stats?.revenueToday || 0)} icon={<DollarSign size={18} />} />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Revenue chart */}
        <div className="card p-5">
          <h3 className="font-serif text-text-primary mb-4">Revenue</h3>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={chartData}>
              <XAxis dataKey="label" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
              <Tooltip formatter={(v) => formatCurrency(v as number)} />
              <Bar dataKey="amount" fill="#1B6B4A" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent doctors */}
        <div className="card">
          <div className="px-5 py-4 border-b border-border">
            <h3 className="font-serif text-text-primary">New Doctors</h3>
          </div>
          <div className="divide-y divide-border">
            {stats?.recentDoctors.slice(0, 4).map((d) => (
              <div key={d.id} className="px-5 py-3 flex items-center gap-3">
                <Avatar name={`${d.firstName} ${d.lastName}`} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">Dr. {d.firstName} {d.lastName}</p>
                  <p className="text-xs text-text-muted">{d.specialty}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent patients */}
        <div className="card">
          <div className="px-5 py-4 border-b border-border">
            <h3 className="font-serif text-text-primary">New Patients</h3>
          </div>
          <div className="divide-y divide-border">
            {stats?.recentPatients.slice(0, 4).map((p) => (
              <div key={p.id} className="px-5 py-3 flex items-center gap-3">
                <Avatar name={`${p.firstName} ${p.lastName}`} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{p.firstName} {p.lastName}</p>
                  <p className="text-xs text-text-muted">{formatDate(p.user?.createdAt || '')}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent bookings */}
      <div className="card">
        <div className="px-5 py-4 border-b border-border">
          <h3 className="font-serif text-text-primary">Recent Bookings</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-bg-secondary border-b border-border text-left">
                <th className="px-5 py-3 text-xs font-medium text-text-muted uppercase tracking-wide">Patient</th>
                <th className="px-5 py-3 text-xs font-medium text-text-muted uppercase tracking-wide">Doctor</th>
                <th className="px-5 py-3 text-xs font-medium text-text-muted uppercase tracking-wide">Date</th>
                <th className="px-5 py-3 text-xs font-medium text-text-muted uppercase tracking-wide">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {stats?.recentBookings.map((b, i) => (
                <tr key={b.id} className={i % 2 === 0 ? '' : 'bg-bg-secondary/40'}>
                  <td className="px-5 py-3">{b.patient?.firstName} {b.patient?.lastName}</td>
                  <td className="px-5 py-3 text-text-muted">Dr. {b.doctor?.firstName} {b.doctor?.lastName}</td>
                  <td className="px-5 py-3 text-text-muted">{formatDateTime(b.scheduledAt)}</td>
                  <td className="px-5 py-3"><StatusBadge status={b.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </PageWrapper>
  );
};
