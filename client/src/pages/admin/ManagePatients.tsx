import React, { useEffect, useState } from 'react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { SearchInput } from '../../components/ui/SearchInput';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Pagination } from '../../components/ui/Pagination';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { adminApi } from '../../services/api';
import { toast } from '../../store/toastStore';
import type { Patient } from '../../types';
import { formatDate } from '../../utils/format';

export const ManagePatients: React.FC = () => {
  const [patients, setPatients] = useState<(Patient & { user: { email: string; isActive: boolean; createdAt: string }; _count: { bookings: number } })[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchPatients = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getPatients({ search, page, limit: 20 });
      setPatients(res.data.data || []);
      setTotalPages(res.data.pagination?.totalPages || 1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPatients(); }, [search, page]);

  const handleSuspend = async (id: string, suspend: boolean) => {
    try {
      await adminApi.suspendPatient(id, suspend);
      toast.success(suspend ? 'Patient suspended' : 'Patient reactivated');
      fetchPatients();
    } catch { toast.error('Action failed'); }
  };

  return (
    <PageWrapper title="Manage Patients" subtitle="View and manage all patient accounts">
      <div className="mb-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Search by name, email..." className="max-w-sm" />
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-5"><TableSkeleton rows={6} cols={5} /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-bg-secondary border-b border-border text-left">
                  {['Name', 'Email', 'Joined', 'Bookings', 'Status', 'Actions'].map((h) => (
                    <th key={h} className="px-5 py-3 text-xs font-medium text-text-muted uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {patients.map((p, i) => (
                  <tr key={p.id} className={i % 2 === 0 ? '' : 'bg-bg-secondary/40'}>
                    <td className="px-5 py-4">
                      <p className="font-medium text-text-primary">{p.firstName} {p.lastName}</p>
                      <p className="text-xs text-text-muted">{p.gender}</p>
                    </td>
                    <td className="px-5 py-4 text-text-muted">{p.user?.email}</td>
                    <td className="px-5 py-4 text-text-muted">{formatDate(p.user?.createdAt || '')}</td>
                    <td className="px-5 py-4">{p._count?.bookings || 0}</td>
                    <td className="px-5 py-4">
                      <Badge variant={p.user?.isActive ? 'success' : 'error'}>{p.user?.isActive ? 'Active' : 'Suspended'}</Badge>
                    </td>
                    <td className="px-5 py-4">
                      <Button
                        size="sm"
                        variant={p.user?.isActive ? 'danger' : 'outline'}
                        onClick={() => handleSuspend(p.id, p.user?.isActive)}
                      >
                        {p.user?.isActive ? 'Suspend' : 'Activate'}
                      </Button>
                    </td>
                  </tr>
                ))}
                {patients.length === 0 && (
                  <tr><td colSpan={6} className="px-5 py-12 text-center text-text-muted">No patients found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
    </PageWrapper>
  );
};
