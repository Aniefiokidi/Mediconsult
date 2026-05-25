import React, { useEffect, useState } from 'react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { StatusBadge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Tabs } from '../../components/ui/Tabs';
import { EmptyState } from '../../components/ui/EmptyState';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { patientApi, bookingApi } from '../../services/api';
import { toast } from '../../store/toastStore';
import type { Booking } from '../../types';
import { formatDateTime, formatCurrency, getModeIcon } from '../../utils/format';
import { CalendarDays } from 'lucide-react';
import { AxiosError } from 'axios';

export const PatientBookings: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('all');

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await patientApi.getBookings({ limit: 50 });
      setBookings(res.data.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBookings(); }, []);

  const handleCancel = async (id: string) => {
    try {
      await bookingApi.cancelBooking(id);
      toast.success('Booking cancelled');
      fetchBookings();
    } catch (err) {
      const error = err as AxiosError<{ error: string }>;
      toast.error(error.response?.data?.error || 'Failed to cancel');
    }
  };

  const filtered = tab === 'all' ? bookings : bookings.filter((b) => {
    if (tab === 'upcoming') return ['PENDING', 'ACCEPTED'].includes(b.status);
    if (tab === 'completed') return b.status === 'COMPLETED';
    if (tab === 'cancelled') return ['CANCELLED', 'REJECTED'].includes(b.status);
    return true;
  });

  const tabs = [
    { id: 'all', label: 'All', count: bookings.length },
    { id: 'upcoming', label: 'Upcoming', count: bookings.filter((b) => ['PENDING', 'ACCEPTED'].includes(b.status)).length },
    { id: 'completed', label: 'Completed', count: bookings.filter((b) => b.status === 'COMPLETED').length },
    { id: 'cancelled', label: 'Cancelled', count: bookings.filter((b) => ['CANCELLED', 'REJECTED'].includes(b.status)).length },
  ];

  return (
    <PageWrapper title="My Bookings" subtitle="Manage your consultation appointments">
      <div className="card">
        <div className="px-5 border-b border-border">
          <Tabs tabs={tabs} activeTab={tab} onChange={setTab} />
        </div>

        {loading ? (
          <div className="p-5"><TableSkeleton rows={5} cols={5} /></div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<CalendarDays size={28} />}
            title="No bookings found"
            description="Book a consultation to get started."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-bg-secondary border-b border-border">
                  <th className="text-left px-5 py-3 text-xs font-medium text-text-muted uppercase tracking-wide">Doctor</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-text-muted uppercase tracking-wide">Date & Time</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-text-muted uppercase tracking-wide">Mode</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-text-muted uppercase tracking-wide">Status</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-text-muted uppercase tracking-wide">Amount</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-text-muted uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((b, idx) => (
                  <tr key={b.id} className={idx % 2 === 0 ? '' : 'bg-bg-secondary/40'}>
                    <td className="px-5 py-4">
                      <p className="font-medium text-text-primary">Dr. {b.doctor?.firstName} {b.doctor?.lastName}</p>
                      <p className="text-xs text-text-muted">{b.doctor?.specialty}</p>
                    </td>
                    <td className="px-5 py-4 text-text-secondary">{formatDateTime(b.scheduledAt)}</td>
                    <td className="px-5 py-4">
                      <span className="text-base">{getModeIcon(b.mode)}</span>
                      <span className="ml-1 text-xs text-text-muted">{b.mode}</span>
                    </td>
                    <td className="px-5 py-4"><StatusBadge status={b.status} /></td>
                    <td className="px-5 py-4 font-medium">{formatCurrency(b.amount)}</td>
                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        {b.status === 'PENDING' && (
                          <Button variant="danger" size="sm" onClick={() => handleCancel(b.id)}>
                            Cancel
                          </Button>
                        )}
                        {b.status === 'ACCEPTED' && (
                          <Button size="sm" variant="outline">Join</Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PageWrapper>
  );
};
