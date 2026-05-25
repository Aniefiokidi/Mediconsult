import React, { useEffect } from 'react';
import { useForm, type Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { doctorApi, authApi } from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import { toast } from '../../store/toastStore';
import type { Doctor } from '../../types';
import { AxiosError } from 'axios';

const profileSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  phone: z.string().min(7),
  bio: z.string().optional(),
  specialty: z.string().min(1),
  consultationFee: z.coerce.number().positive(),
});

const pwdSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8),
  confirmPassword: z.string(),
}).refine((d) => d.newPassword === d.confirmPassword, { message: "Don't match", path: ['confirmPassword'] });

type ProfileData = z.infer<typeof profileSchema>;
type PwdData = z.infer<typeof pwdSchema>;

export const DoctorSettings: React.FC = () => {
  const { profile, updateProfile } = useAuthStore();
  const doctor = profile as Doctor;

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ProfileData>({
    resolver: zodResolver(profileSchema) as Resolver<ProfileData>,
  });

  const { register: pwdReg, handleSubmit: pwdSubmit, reset: pwdReset, formState: { errors: pwdErrors, isSubmitting: pwdLoading } } = useForm<PwdData>({
    resolver: zodResolver(pwdSchema),
  });

  useEffect(() => {
    if (doctor) {
      reset({
        firstName: doctor.firstName,
        lastName: doctor.lastName,
        phone: doctor.phone,
        bio: doctor.bio || '',
        specialty: doctor.specialty,
        consultationFee: doctor.consultationFee,
      });
    }
  }, [doctor, reset]);

  const onProfileSave = async (data: ProfileData) => {
    try {
      await doctorApi.updateMyProfile(data);
      updateProfile(data);
      toast.success('Profile updated');
    } catch {
      toast.error('Failed to update profile');
    }
  };

  const onPwdSave = async (data: PwdData) => {
    try {
      await authApi.changePassword({ currentPassword: data.currentPassword, newPassword: data.newPassword });
      toast.success('Password changed');
      pwdReset();
    } catch (err) {
      const error = err as AxiosError<{ error: string }>;
      toast.error(error.response?.data?.error || 'Failed to change password');
    }
  };

  return (
    <PageWrapper title="Settings" subtitle="Manage your doctor profile">
      <div className="max-w-2xl space-y-6">
        <div className="card p-6">
          <h3 className="font-serif text-text-primary mb-5">Profile Information</h3>
          <form onSubmit={handleSubmit(onProfileSave)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input label="First name" error={errors.firstName?.message} {...register('firstName')} />
              <Input label="Last name" error={errors.lastName?.message} {...register('lastName')} />
            </div>
            <Input label="Phone" error={errors.phone?.message} {...register('phone')} />
            <Input label="Specialty" error={errors.specialty?.message} {...register('specialty')} />
            <Input label="Consultation Fee (₦)" type="number" step="0.01" error={errors.consultationFee?.message} {...register('consultationFee')} />
            <div>
              <label className="text-sm font-medium text-text-primary block mb-1.5">Bio</label>
              <textarea {...register('bio')} className="input-base min-h-[100px]" placeholder="Tell patients about yourself..." />
            </div>
            <Button type="submit" loading={isSubmitting}>Save changes</Button>
          </form>
        </div>

        <div className="card p-6">
          <h3 className="font-serif text-text-primary mb-5">Change Password</h3>
          <form onSubmit={pwdSubmit(onPwdSave)} className="space-y-4">
            <Input label="Current password" type="password" error={pwdErrors.currentPassword?.message} {...pwdReg('currentPassword')} />
            <Input label="New password" type="password" error={pwdErrors.newPassword?.message} {...pwdReg('newPassword')} />
            <Input label="Confirm new password" type="password" error={pwdErrors.confirmPassword?.message} {...pwdReg('confirmPassword')} />
            <Button type="submit" loading={pwdLoading}>Update password</Button>
          </form>
        </div>
      </div>
    </PageWrapper>
  );
};
