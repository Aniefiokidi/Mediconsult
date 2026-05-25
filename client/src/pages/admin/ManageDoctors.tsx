import React, { useEffect, useState } from 'react';
import { Plus, CheckCircle, XCircle, UserCheck } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';
import { SearchInput } from '../../components/ui/SearchInput';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { Pagination } from '../../components/ui/Pagination';
import { adminApi } from '../../services/api';
import { toast } from '../../store/toastStore';
import type { Doctor } from '../../types';
import { formatCurrency } from '../../utils/format';
import { AxiosError } from 'axios';
import { useForm, type Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const createSchema = z.object({
  email: z.string().email(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  specialty: z.string().min(1),
  licenseNumber: z.string().min(1),
  phone: z.string().min(7),
  consultationFee: z.coerce.number().positive(),
});

type CreateData = z.infer<typeof createSchema>;

export const ManageDoctors: React.FC = () => {
  const [doctors, setDoctors] = useState<(Doctor & { user: { email: string; isActive: boolean; createdAt: string } })[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showModal, setShowModal] = useState(false);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<CreateData>({
    resolver: zodResolver(createSchema) as Resolver<CreateData>,
  });

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getDoctors({ search, page, limit: 20 });
      setDoctors(res.data.data || []);
      setTotalPages(res.data.pagination?.totalPages || 1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDoctors(); }, [search, page]);

  const handleCreate = async (data: CreateData) => {
    try {
      await adminApi.createDoctor(data);
      toast.success('Doctor account created. Credentials sent via email.');
      setShowModal(false);
      reset();
      fetchDoctors();
    } catch (err) {
      const error = err as AxiosError<{ error: string }>;
      toast.error(error.response?.data?.error || 'Failed to create doctor');
    }
  };

  const handleVerify = async (id: string) => {
    try {
      await adminApi.verifyDoctor(id);
      toast.success('Doctor verified');
      fetchDoctors();
    } catch { toast.error('Failed to verify'); }
  };

  const handleSuspend = async (id: string, suspend: boolean) => {
    try {
      await adminApi.suspendDoctor(id, suspend);
      toast.success(suspend ? 'Doctor suspended' : 'Doctor reactivated');
      fetchDoctors();
    } catch { toast.error('Action failed'); }
  };

  return (
    <PageWrapper
      title="Manage Doctors"
      subtitle="View and manage all doctor accounts"
      actions={<Button icon={<Plus size={14} />} onClick={() => setShowModal(true)}>Add Doctor</Button>}
    >
      <div className="mb-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Search by name, email..." className="max-w-sm" />
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-5"><TableSkeleton rows={6} cols={6} /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-bg-secondary border-b border-border text-left">
                  {['Name', 'Specialty', 'License', 'Fee', 'Status', 'Verified', 'Actions'].map((h) => (
                    <th key={h} className="px-5 py-3 text-xs font-medium text-text-muted uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {doctors.map((d, i) => (
                  <tr key={d.id} className={i % 2 === 0 ? '' : 'bg-bg-secondary/40'}>
                    <td className="px-5 py-4">
                      <p className="font-medium text-text-primary">Dr. {d.firstName} {d.lastName}</p>
                      <p className="text-xs text-text-muted">{d.user?.email}</p>
                    </td>
                    <td className="px-5 py-4 text-text-secondary">{d.specialty}</td>
                    <td className="px-5 py-4 font-mono text-xs text-text-muted">{d.licenseNumber}</td>
                    <td className="px-5 py-4">{formatCurrency(d.consultationFee)}</td>
                    <td className="px-5 py-4">
                      <Badge variant={d.isActive ? 'success' : 'error'}>{d.isActive ? 'Active' : 'Suspended'}</Badge>
                    </td>
                    <td className="px-5 py-4">
                      {d.isVerified ? (
                        <Badge variant="accent"><CheckCircle size={10} className="mr-1" />Verified</Badge>
                      ) : (
                        <Badge variant="warning">Unverified</Badge>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        {!d.isVerified && (
                          <Button size="sm" variant="outline" icon={<UserCheck size={12} />} onClick={() => handleVerify(d.id)}>
                            Verify
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant={d.isActive ? 'danger' : 'outline'}
                          icon={d.isActive ? <XCircle size={12} /> : <CheckCircle size={12} />}
                          onClick={() => handleSuspend(d.id, d.isActive)}
                        >
                          {d.isActive ? 'Suspend' : 'Activate'}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {doctors.length === 0 && (
                  <tr><td colSpan={7} className="px-5 py-12 text-center text-text-muted">No doctors found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      {/* Create doctor modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Create Doctor Account"
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button onClick={handleSubmit(handleCreate)} loading={isSubmitting}>Create Account</Button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-sm text-text-secondary bg-accent-light rounded-lg px-4 py-3">
            A temporary password will be generated and sent to the doctor's email. They must change it on first login.
          </p>
          <Input label="Email address" type="email" error={errors.email?.message} required {...register('email')} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="First name" error={errors.firstName?.message} required {...register('firstName')} />
            <Input label="Last name" error={errors.lastName?.message} required {...register('lastName')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Specialty" error={errors.specialty?.message} required {...register('specialty')} />
            <Input label="License number" error={errors.licenseNumber?.message} required {...register('licenseNumber')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Phone" error={errors.phone?.message} required {...register('phone')} />
            <Input label="Consultation Fee (₦)" type="number" step="0.01" error={errors.consultationFee?.message} required {...register('consultationFee')} />
          </div>
        </div>
      </Modal>
    </PageWrapper>
  );
};
