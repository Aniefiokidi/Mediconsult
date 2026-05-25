import React, { useEffect, useState } from 'react';
import { Calendar, Users, DollarSign, Clock, CheckCircle, X } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { StatCard } from '../../components/ui/StatCard';
import { StatCardSkeleton } from '../../components/ui/Skeleton';
import { StatusBadge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Avatar } from '../../components/ui/Avatar';
import { doctorApi } from '../../services/api';
import { toast } from '../../store/toastStore';
import type { Booking, Doctor } from '../../types';
import { formatDateTime, formatCurrency } from '../../utils/format';
import { useAuthStore } from '../../store/authStore';
import { AxiosError } from 'axios';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export const DoctorDashboard: React.FC = () => {
  const { profile } = useAuthStore();
  const doctor = profile as Doctor;
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [earnings, setEarnings] = useState<{ summary: Record<string, number> }>({ summary: { allTime: 0, thisMonth: 0, thisWeek: 0 } });
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [b, e] = await Promise.all([doctorApi.getMyBookings({ limit: 20 }), doctorApi.getMyEarnings()]);
      setBookings(b.data.data || []);
      setEarnings(e.data.data || { summary: {} });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleStatus = async (id: string, status: 'ACCEPTED' | 'REJECTED') => {
    try {
      await doctorApi.updateBookingStatus(id, { status });
      toast.success(`Booking ${status.toLowerCase()}`);
      fetchData();
    } catch (err) {
      const error = err as AxiosError<{ error: string }>;
      toast.error(error.response?.data?.error || 'Action failed');
    }
  };

  const pending = bookings.filter((b) => b.status === 'PENDING');
  const today = new Date().toDateString();
  const todayBookings = bookings.filter((b) => new Date(b.scheduledAt).toDateString() === today);

  const earningsData = [
    { label: 'This Week', value: earnings.summary?.thisWeek || 0 },
    { label: 'This Month', value: earnings.summary?.thisMonth || 0 },
  ];

  return (
    <PageWrapper
      title={`Welcome, Dr. ${doctor?.firstName || ''}`}
      subtitle="Here's your practice overview"
    >
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
        ) : (
          <>
            <StatCard label="Today's Appointments" value={todayBookings.length} icon={<Calendar size={18} />} />
            <StatCard label="Pending Requests" value={pending.length} icon={<Clock size={18} />} />
            <StatCard label="Total Patients" value={bookings.length} icon={<Users size={18} />} />
            <StatCard label="This Month" value={formatCurrency(earnings.summary?.thisMonth || 0)} icon={<DollarSign size={18} />} />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Pending requests */}
        <div className="card">
          <div className="px-5 py-4 border-b border-border">
            <h3 className="font-serif text-text-primary">Pending Requests</h3>
          </div>
          <div className="divide-y divide-border">
            {pending.slice(0, 5).map((b) => (
              <div key={b.id} className="px-5 py-4 flex items-center gap-4">
                <Avatar name={`${b.patient?.firstName} ${b.patient?.lastName}`} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text-primary truncate">
                    {b.patient?.firstName} {b.patient?.lastName}
                  </p>
                  <p className="text-xs text-text-muted">{formatDateTime(b.scheduledAt)} Â· {b.mode}</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    icon={<CheckCircle size={12} />}
                    className="text-green-600 hover:bg-green-50 hover:border-green-200"
                    onClick={() => handleStatus(b.id, 'ACCEPTED')}
                  >
                    Accept
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    icon={<X size={12} />}
                    className="text-red-500 hover:bg-red-50 hover:border-red-200"
                    onClick={() => handleStatus(b.id, 'REJECTED')}
                  >
                    Reject
                  </Button>
                </div>
              </div>
            ))}
            {pending.length === 0 && (
              <div className="px-5 py-8 text-center text-sm text-text-muted">No pending requests</div>
            )}
          </div>
        </div>

        {/* Earnings chart */}
        <div className="card p-5">
          <h3 className="font-serif text-text-primary mb-4">Earnings Overview</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={earningsData}>
              <XAxis dataKey="label" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
              <Tooltip formatter={(v) => formatCurrency(v as number)} />
              <Bar dataKey="value" fill="#1B6B4A" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-4 flex justify-between text-sm">
            <div>
              <p className="text-text-muted">All Time</p>
              <p className="font-bold text-text-primary">{formatCurrency(earnings.summary?.allTime || 0)}</p>
            </div>
            <div>
              <p className="text-text-muted">This Week</p>
              <p className="font-bold text-text-primary">{formatCurrency(earnings.summary?.thisWeek || 0)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Today's schedule */}
      <div className="card">
        <div className="px-5 py-4 border-b border-border">
          <h3 className="font-serif text-text-primary">Today's Schedule</h3>
        </div>
        <div className="divide-y divide-border">
          {todayBookings.length === 0 ? (
            <div className="px-5 py-8 text-center text-sm text-text-muted">No appointments today</div>
          ) : (
            todayBookings
              .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime())
              .map((b) => (
                <div key={b.id} className="px-5 py-4 flex items-center gap-4">
                  <div className="text-xs text-text-muted w-12 font-mono">
                    {new Date(b.scheduledAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                  <Avatar name={`${b.patient?.firstName} ${b.patient?.lastName}`} size="sm" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">{b.patient?.firstName} {b.patient?.lastName}</p>
                    <p className="text-xs text-text-muted">{b.reason || 'General consultation'}</p>
                  </div>
                  <StatusBadge status={b.status} />
                </div>
              ))
          )}
        </div>
      </div>
    </PageWrapper>
  );
};
