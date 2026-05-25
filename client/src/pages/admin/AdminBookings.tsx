import React, { useEffect, useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { StatusBadge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Select } from '../../components/ui/Select';
import { Pagination } from '../../components/ui/Pagination';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { adminApi } from '../../services/api';
import { toast } from '../../store/toastStore';
import type { Booking } from '../../types';
import { formatDateTime, formatCurrency } from '../../utils/format';

const STATUSES = ['', 'PENDING', 'ACCEPTED', 'COMPLETED', 'REJECTED', 'CANCELLED'];

export const AdminBookings: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getBookings({ status: status || undefined, page, limit: 20 });
      setBookings(res.data.data || []);
      setTotalPages(res.data.pagination?.totalPages || 1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBookings(); }, [status, page]);

  const handleRefund = async (id: string) => {
    try {
      await adminApi.refundBooking(id);
      toast.success('Booking refunded');
      fetchBookings();
    } catch { toast.error('Failed to refund'); }
  };

  return (
    <PageWrapper title="Bookings" subtitle="All platform consultation bookings">
      <div className="flex gap-3 mb-4">
        <Select
          options={[{ value: '', label: 'All statuses' }, ...STATUSES.slice(1).map((s) => ({ value: s, label: s }))]}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="w-44"
        />
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-5"><TableSkeleton rows={8} cols={6} /></div>
        ) : bookings.length === 0 ? (
          <EmptyState icon={<CalendarDays size={28} />} title="No bookings found" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-bg-secondary border-b border-border text-left">
                  {['Patient', 'Doctor', 'Date', 'Mode', 'Amount', 'Status', 'Payment', 'Actions'].map((h) => (
                    <th key={h} className="px-5 py-3 text-xs font-medium text-text-muted uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {bookings.map((b, i) => (
                  <tr key={b.id} className={i % 2 === 0 ? '' : 'bg-bg-secondary/40'}>
                    <td className="px-5 py-4">
                      <p className="font-medium">{b.patient?.firstName} {b.patient?.lastName}</p>
                    </td>
                    <td className="px-5 py-4 text-text-muted">Dr. {b.doctor?.firstName} {b.doctor?.lastName}</td>
                    <td className="px-5 py-4 text-text-muted whitespace-nowrap">{formatDateTime(b.scheduledAt)}</td>
                    <td className="px-5 py-4 text-text-muted">{b.mode}</td>
                    <td className="px-5 py-4 font-medium">{formatCurrency(b.amount)}</td>
                    <td className="px-5 py-4"><StatusBadge status={b.status} /></td>
                    <td className="px-5 py-4"><StatusBadge status={b.paymentStatus} /></td>
                    <td className="px-5 py-4">
                      {b.paymentStatus === 'PAID' && b.status !== 'CANCELLED' && (
                        <Button size="sm" variant="danger" onClick={() => handleRefund(b.id)}>Refund</Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
    </PageWrapper>
  );
};
