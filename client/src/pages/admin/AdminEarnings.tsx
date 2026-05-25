import React, { useEffect, useState } from 'react';
import { DollarSign, TrendingUp } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { StatCard } from '../../components/ui/StatCard';
import { adminApi } from '../../services/api';
import { formatCurrency } from '../../utils/format';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

interface EarningData {
  total: { amount: number; platformFee: number; netAmount: number };
  thisMonth: { amount: number; platformFee: number };
  byDoctor: Array<{
    doctorId: string;
    _sum: { amount: number; netAmount: number; platformFee: number };
    _count: { id: number };
    doctor: { firstName: string; lastName: string; specialty: string };
  }>;
}

export const AdminEarnings: React.FC = () => {
  const [data, setData] = useState<EarningData | null>(null);

  useEffect(() => {
    adminApi.getEarnings().then((r) => setData(r.data.data));
  }, []);

  const chartData = data?.byDoctor.slice(0, 8).map((d) => ({
    name: `Dr. ${d.doctor?.lastName || ''}`,
    revenue: d._sum?.amount || 0,
    fee: d._sum?.platformFee || 0,
  })) || [];

  return (
    <PageWrapper title="Earnings Report" subtitle="Platform revenue overview">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard label="Total Revenue" value={formatCurrency(data?.total?.amount || 0)} icon={<DollarSign size={18} />} />
        <StatCard label="Platform Fees (Total)" value={formatCurrency(data?.total?.platformFee || 0)} icon={<TrendingUp size={18} />} />
        <StatCard label="This Month Revenue" value={formatCurrency(data?.thisMonth?.amount || 0)} icon={<DollarSign size={18} />} />
      </div>

      {chartData.length > 0 && (
        <div className="card p-6 mb-6">
          <h3 className="font-serif text-text-primary mb-4">Revenue by Doctor</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8E8E4" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
              <Tooltip formatter={(v) => formatCurrency(v as number)} />
              <Bar dataKey="revenue" fill="#1B6B4A" radius={[4, 4, 0, 0]} name="Gross Revenue" />
              <Bar dataKey="fee" fill="#E8F4EE" radius={[4, 4, 0, 0]} name="Platform Fee" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-border">
          <h3 className="font-serif text-text-primary">Doctor Earnings Breakdown</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-bg-secondary border-b border-border text-left">
                {['Doctor', 'Specialty', 'Consultations', 'Gross', 'Platform Fee (15%)', 'Net Payout'].map((h) => (
                  <th key={h} className="px-5 py-3 text-xs font-medium text-text-muted uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data?.byDoctor.map((d, i) => (
                <tr key={d.doctorId} className={i % 2 === 0 ? '' : 'bg-bg-secondary/40'}>
                  <td className="px-5 py-4 font-medium text-text-primary">Dr. {d.doctor?.firstName} {d.doctor?.lastName}</td>
                  <td className="px-5 py-4 text-text-muted">{d.doctor?.specialty}</td>
                  <td className="px-5 py-4">{d._count?.id || 0}</td>
                  <td className="px-5 py-4">{formatCurrency(d._sum?.amount || 0)}</td>
                  <td className="px-5 py-4 text-red-500">-{formatCurrency(d._sum?.platformFee || 0)}</td>
                  <td className="px-5 py-4 font-semibold text-accent">{formatCurrency(d._sum?.netAmount || 0)}</td>
                </tr>
              ))}
              {(!data?.byDoctor || data.byDoctor.length === 0) && (
                <tr><td colSpan={6} className="px-5 py-12 text-center text-text-muted">No earnings data yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </PageWrapper>
  );
};
