import React, { useEffect, useState } from 'react';
import { Calendar, FileText, CreditCard, Clock, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { StatCard } from '../../components/ui/StatCard';
import { StatCardSkeleton } from '../../components/ui/Skeleton';
import { StatusBadge } from '../../components/ui/Badge';
import { patientApi } from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import type { Booking, Prescription } from '../../types';
import { formatDateTime, formatDate, getDaysUntil } from '../../utils/format';
import type { Patient } from '../../types';

export const PatientDashboard: React.FC = () => {
  const { profile } = useAuthStore();
  const patient = profile as Patient;
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([patientApi.getBookings({ limit: 5 }), patientApi.getPrescriptions()])
      .then(([b, p]) => {
        setBookings(b.data.data || []);
        setPrescriptions(p.data.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const upcoming = bookings.filter((b) => ['PENDING', 'ACCEPTED'].includes(b.status));
  const nextAppt = upcoming.sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime())[0];

  return (
    <PageWrapper
      title={`Good morning, ${patient?.firstName || 'there'}`}
      subtitle="Here's your health overview"
    >
      {/* Welcome card with next appointment */}
      {nextAppt && (
        <div className="card p-6 bg-gradient-to-r from-accent to-accent-hover text-white mb-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-200 text-sm font-medium mb-1">Next appointment</p>
              <p className="text-xl font-serif">Dr. {nextAppt.doctor?.firstName} {nextAppt.doctor?.lastName}</p>
              <p className="text-green-100 text-sm mt-1">{formatDateTime(nextAppt.scheduledAt)}</p>
              {getDaysUntil(nextAppt.scheduledAt) >= 0 && (
                <p className="text-green-200 text-xs mt-2">
                  {getDaysUntil(nextAppt.scheduledAt) === 0 ? 'Today!' : `In ${getDaysUntil(nextAppt.scheduledAt)} day(s)`}
                </p>
              )}
            </div>
            <div className="w-16 h-16 bg-white/20 rounded-xl flex items-center justify-center">
              <Calendar size={28} />
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {loading ? (
          <>
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </>
        ) : (
          <>
            <StatCard
              label="Total Consultations"
              value={bookings.filter((b) => b.status === 'COMPLETED').length}
              icon={<Calendar size={18} />}
            />
            <StatCard
              label="Active Prescriptions"
              value={prescriptions.length}
              icon={<FileText size={18} />}
            />
            <StatCard
              label="Upcoming Bookings"
              value={upcoming.length}
              icon={<Clock size={18} />}
            />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming bookings */}
        <div className="card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <h3 className="font-serif text-text-primary">Upcoming Bookings</h3>
            <Link to="/patient/bookings" className="text-xs text-accent hover:text-accent-hover flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-border">
            {upcoming.slice(0, 3).map((b) => (
              <div key={b.id} className="px-5 py-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-text-primary">Dr. {b.doctor?.firstName} {b.doctor?.lastName}</p>
                  <p className="text-xs text-text-muted mt-0.5">{formatDateTime(b.scheduledAt)}</p>
                </div>
                <StatusBadge status={b.status} />
              </div>
            ))}
            {upcoming.length === 0 && (
              <div className="px-5 py-8 text-center text-sm text-text-muted">
                No upcoming bookings.{' '}
                <Link to="/patient/book" className="text-accent">Book a consultation</Link>
              </div>
            )}
          </div>
        </div>

        {/* Recent prescriptions */}
        <div className="card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <h3 className="font-serif text-text-primary">Recent Prescriptions</h3>
            <Link to="/patient/prescriptions" className="text-xs text-accent hover:text-accent-hover flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-border">
            {prescriptions.slice(0, 3).map((p) => (
              <div key={p.id} className="px-5 py-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-text-primary">
                      Dr. {p.doctor?.firstName} {p.doctor?.lastName}
                    </p>
                    <p className="text-xs text-text-muted mt-0.5">{formatDate(p.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-accent">
                    <FileText size={12} />
                    {(p.medications as unknown[]).length} med(s)
                  </div>
                </div>
              </div>
            ))}
            {prescriptions.length === 0 && (
              <div className="px-5 py-8 text-center text-sm text-text-muted">No prescriptions yet.</div>
            )}
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Book Consultation', to: '/patient/book', icon: <Calendar size={18} /> },
          { label: 'My Prescriptions', to: '/patient/prescriptions', icon: <FileText size={18} /> },
          { label: 'Health Store', to: '/patient/store', icon: <CreditCard size={18} /> },
          { label: 'Health Blog', to: '/patient/blog', icon: <CreditCard size={18} /> },
        ].map((q) => (
          <Link
            key={q.to}
            to={q.to}
            className="card p-4 flex flex-col items-center gap-2 text-center hover:border-accent transition-colors group"
          >
            <div className="w-10 h-10 bg-accent-light rounded-xl flex items-center justify-center text-accent group-hover:bg-accent group-hover:text-white transition-colors">
              {q.icon}
            </div>
            <span className="text-xs font-medium text-text-secondary">{q.label}</span>
          </Link>
        ))}
      </div>
    </PageWrapper>
  );
};
