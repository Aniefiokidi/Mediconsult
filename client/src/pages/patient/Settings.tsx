import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Button } from '../../components/ui/Button';
import { patientApi, authApi } from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import { toast } from '../../store/toastStore';
import type { Patient } from '../../types';
import { AxiosError } from 'axios';

const profileSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  phone: z.string(),
  address: z.string().optional(),
  bloodGroup: z.string().optional(),
  allergies: z.string().optional(),
  preferredMode: z.enum(['AUDIO', 'VIDEO', 'CHAT']),
});

const pwdSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8),
  confirmPassword: z.string(),
}).refine((d) => d.newPassword === d.confirmPassword, { message: "Don't match", path: ['confirmPassword'] });

type ProfileData = z.infer<typeof profileSchema>;
type PwdData = z.infer<typeof pwdSchema>;

export const PatientSettings: React.FC = () => {
  const { profile, updateProfile } = useAuthStore();
  const patient = profile as Patient;
  const [profileLoading, setProfileLoading] = useState(false);
  const [pwdLoading, setPwdLoading] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ProfileData>({
    resolver: zodResolver(profileSchema),
  });

  const { register: pwdReg, handleSubmit: pwdSubmit, reset: pwdReset, formState: { errors: pwdErrors } } = useForm<PwdData>({
    resolver: zodResolver(pwdSchema),
  });

  useEffect(() => {
    if (patient) {
      reset({
        firstName: patient.firstName,
        lastName: patient.lastName,
        phone: patient.phone,
        address: patient.address || '',
        bloodGroup: patient.bloodGroup || '',
        allergies: patient.allergies || '',
        preferredMode: patient.preferredMode,
      });
    }
  }, [patient, reset]);

  const onProfileSave = async (data: ProfileData) => {
    setProfileLoading(true);
    try {
      await patientApi.updateProfile(data);
      updateProfile(data);
      toast.success('Profile updated');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setProfileLoading(false);
    }
  };

  const onPwdSave = async (data: PwdData) => {
    setPwdLoading(true);
    try {
      await authApi.changePassword({ currentPassword: data.currentPassword, newPassword: data.newPassword });
      toast.success('Password changed');
      pwdReset();
    } catch (err) {
      const error = err as AxiosError<{ error: string }>;
      toast.error(error.response?.data?.error || 'Failed to change password');
    } finally {
      setPwdLoading(false);
    }
  };

  return (
    <PageWrapper title="Settings" subtitle="Manage your account preferences">
      <div className="max-w-2xl space-y-6">
        {/* Profile */}
        <div className="card p-6">
          <h3 className="font-serif text-text-primary mb-5">Profile Information</h3>
          <form onSubmit={handleSubmit(onProfileSave)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input label="First name" error={errors.firstName?.message} {...register('firstName')} />
              <Input label="Last name" error={errors.lastName?.message} {...register('lastName')} />
            </div>
            <Input label="Phone" type="tel" error={errors.phone?.message} {...register('phone')} />
            <Input label="Address" {...register('address')} />
            <div className="grid grid-cols-2 gap-4">
              <Select
                label="Blood group"
                options={['A+','A-','B+','B-','O+','O-','AB+','AB-'].map(v => ({ value: v, label: v }))}
                placeholder="Select"
                {...register('bloodGroup')}
              />
              <Select
                label="Preferred mode"
                options={[{ value: 'CHAT', label: 'ðŸ’¬ Chat' }, { value: 'AUDIO', label: 'ðŸŽ§ Audio' }, { value: 'VIDEO', label: 'ðŸ“¹ Video' }]}
                {...register('preferredMode')}
              />
            </div>
            <Input label="Allergies" placeholder="e.g. Penicillin" {...register('allergies')} />
            <Button type="submit" loading={profileLoading}>Save changes</Button>
          </form>
        </div>

        {/* Password */}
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
