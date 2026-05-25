import React from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { authApi } from '../../services/api';
import { toast } from '../../store/toastStore';
import { AxiosError } from 'axios';

const pwdSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8),
  confirmPassword: z.string(),
}).refine((d) => d.newPassword === d.confirmPassword, { message: "Don't match", path: ['confirmPassword'] });

type PwdData = z.infer<typeof pwdSchema>;

export const AdminSettings: React.FC = () => {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<PwdData>({
    resolver: zodResolver(pwdSchema),
  });

  const onSubmit = async (data: PwdData) => {
    try {
      await authApi.changePassword({ currentPassword: data.currentPassword, newPassword: data.newPassword });
      toast.success('Password changed');
      reset();
    } catch (err) {
      const error = err as AxiosError<{ error: string }>;
      toast.error(error.response?.data?.error || 'Failed');
    }
  };

  return (
    <PageWrapper title="Admin Settings">
      <div className="max-w-2xl space-y-6">
        <div className="card p-6">
          <h3 className="font-serif text-text-primary mb-2">Platform Info</h3>
          <p className="text-sm text-text-secondary mb-5">General platform configuration</p>
          <div className="space-y-4">
            <Input label="Platform Name" defaultValue="MediConsult" />
            <Input label="Contact Email" defaultValue="contact@mediconsult.com" />
            <Button>Save Settings</Button>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-serif text-text-primary mb-5">Change Password</h3>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label="Current password" type="password" error={errors.currentPassword?.message} {...register('currentPassword')} />
            <Input label="New password" type="password" error={errors.newPassword?.message} {...register('newPassword')} />
            <Input label="Confirm new password" type="password" error={errors.confirmPassword?.message} {...register('confirmPassword')} />
            <Button type="submit" loading={isSubmitting}>Update password</Button>
          </form>
        </div>
      </div>
    </PageWrapper>
  );
};
