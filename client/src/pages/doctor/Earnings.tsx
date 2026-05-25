import React, { useEffect, useState } from 'react';
import { DollarSign, TrendingUp } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { StatCard } from '../../components/ui/StatCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { doctorApi } from '../../services/api';
import type { Earning } from '../../types';
import { formatCurrency, formatDate, getModeIcon } from '../../utils/format';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

interface EarningData {
  summary: { allTime: number; thisMonth: number; thisWeek: number };
  earnings: (Earning & { booking: { patient: { firstName: string; lastName: string }; mode: string } })[];
}

export const DoctorEarnings: React.FC = () => {
  const [data, setData] = useState<EarningData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    doctorApi.getMyEarnings()
      .then((r) => setData(r.data.data))
      .finally(() => setLoading(false));
  }, []);

  const chartData = data?.earnings.reduce<Record<string, number>>((acc, e) => {
    const month = new Date(e.createdAt).toLocaleDateString('en-US', { month: 'short' });
    acc[month] = (acc[month] || 0) + e.netAmount;
    return acc;
  }, {});

  const chartArr = chartData ? Object.entries(chartData).slice(-6).map(([month, amount]) => ({ month, amount })) : [];

  return (
    <PageWrapper title="Earnings" subtitle="Your consultation revenue overview">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard label="All Time" value={formatCurrency(data?.summary.allTime || 0)} icon={<DollarSign size={18} />} />
        <StatCard label="This Month" value={formatCurrency(data?.summary.thisMonth || 0)} icon={<TrendingUp size={18} />} />
        <StatCard label="This Week" value={formatCurrency(data?.summary.thisWeek || 0)} icon={<DollarSign size={18} />} />
      </div>

      {/* Monthly chart */}
      {chartArr.length > 0 && (
        <div className="card p-6 mb-6">
          <h3 className="font-serif text-text-primary mb-4">Monthly Earnings</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartArr}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8E8E4" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
              <Tooltip formatter={(v) => formatCurrency(v as number)} />
              <Bar dataKey="amount" fill="#1B6B4A" radius={[4, 4, 0, 0]} name="Net Earnings" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Earnings table */}
      <div className="card">
        <div className="px-5 py-4 border-b border-border">
          <h3 className="font-serif text-text-primary">Transaction History</h3>
        </div>
        {loading ? (
          <div className="p-5 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-10 skeleton rounded" />)}
          </div>
        ) : !data?.earnings.length ? (
          <EmptyState icon={<DollarSign size={28} />} title="No earnings yet" description="Complete consultations to start earning." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-bg-secondary border-b border-border text-left">
                  <th className="px-5 py-3 text-xs font-medium text-text-muted uppercase tracking-wide">Date</th>
                  <th className="px-5 py-3 text-xs font-medium text-text-muted uppercase tracking-wide">Patient</th>
                  <th className="px-5 py-3 text-xs font-medium text-text-muted uppercase tracking-wide">Mode</th>
                  <th className="px-5 py-3 text-xs font-medium text-text-muted uppercase tracking-wide">Gross</th>
                  <th className="px-5 py-3 text-xs font-medium text-text-muted uppercase tracking-wide">Platform Fee</th>
                  <th className="px-5 py-3 text-xs font-medium text-text-muted uppercase tracking-wide">Net</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.earnings.map((e, i) => (
                  <tr key={e.id} className={i % 2 === 0 ? '' : 'bg-bg-secondary/40'}>
                    <td className="px-5 py-3 text-text-secondary">{formatDate(e.createdAt)}</td>
                    <td className="px-5 py-3 font-medium text-text-primary">
                      {e.booking?.patient?.firstName} {e.booking?.patient?.lastName}
                    </td>
                    <td className="px-5 py-3">
                      <span>{getModeIcon(e.booking?.mode || '')}</span>
                    </td>
                    <td className="px-5 py-3 text-text-secondary">{formatCurrency(e.amount)}</td>
                    <td className="px-5 py-3 text-red-500">-{formatCurrency(e.platformFee)}</td>
                    <td className="px-5 py-3 font-semibold text-accent">{formatCurrency(e.netAmount)}</td>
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
