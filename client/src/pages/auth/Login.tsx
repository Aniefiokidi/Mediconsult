import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Stethoscope, Eye, EyeOff, ArrowLeft, Star, CheckCircle } from 'lucide-react';
import { authApi } from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import { toast } from '../../store/toastStore';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import type { Patient, Doctor, Admin } from '../../types';
import { AxiosError } from 'axios';

const schema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
});

type FormData = z.infer<typeof schema>;

export const Login: React.FC = () => {
  const [showPwd, setShowPwd] = useState(false);
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      const res = await authApi.login(data);
      const { user, profile } = res.data.data;
      setAuth(user, profile as Patient | Doctor | Admin);

      if (user.mustChangePassword) {
        navigate('/change-password');
        return;
      }

      const routes: Record<string, string> = {
        PATIENT: '/patient/dashboard',
        DOCTOR: '/doctor/dashboard',
        ADMIN: '/admin/dashboard',
      };
      navigate(routes[user.role] || '/');
      toast.success('Welcome back!');
    } catch (err) {
      const error = err as AxiosError<{ error: string }>;
      toast.error(error.response?.data?.error || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left — image panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=1200&q=80"
          alt="Medical professional"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-bg-dark/85 via-accent/60 to-bg-dark/70" />

        {/* Content overlay */}
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          {/* Back to home */}
          <Link to="/" className="flex items-center gap-2 text-white/70 hover:text-white transition-colors group w-fit">
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            <span className="text-sm">Back to home</span>
          </Link>

          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-10">
              <div className="w-12 h-12 bg-white/15 backdrop-blur-sm border border-white/20 rounded-2xl flex items-center justify-center">
                <Stethoscope size={22} className="text-white" />
              </div>
              <span className="text-2xl font-serif text-white">MediConsult</span>
            </div>

            <h2 className="text-3xl lg:text-4xl font-serif text-white mb-4 leading-tight">
              Your health is in good hands
            </h2>
            <p className="text-white/60 text-base leading-relaxed mb-10 max-w-sm">
              Access top-tier healthcare from home. Connect with certified doctors instantly.
            </p>

            {/* Trust points */}
            <div className="space-y-3 mb-10">
              {[
                '200+ board-certified specialists',
                'HIPAA-compliant & fully secure',
                '24/7 consultations available',
              ].map((point) => (
                <div key={point} className="flex items-center gap-3">
                  <CheckCircle size={16} className="text-accent-400 shrink-0" />
                  <span className="text-white/70 text-sm">{point}</span>
                </div>
              ))}
            </div>

            {/* Testimonial */}
            <div className="glass rounded-2xl p-5 max-w-sm">
              <div className="flex gap-1 mb-3">
                {[1,2,3,4,5].map(i => <Star key={i} size={12} className="text-amber-400 fill-amber-400" />)}
              </div>
              <p className="text-white/80 text-sm italic leading-relaxed mb-4">
                "Got a specialist consultation in under 10 minutes. The doctor was thorough and the prescription was sent directly to my pharmacy."
              </p>
              <div className="flex items-center gap-3">
                <img
                  src="https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=60&q=80"
                  alt="Patient"
                  className="w-8 h-8 rounded-full object-cover"
                />
                <div>
                  <p className="text-white text-sm font-semibold">Emily R.</p>
                  <p className="text-white/50 text-xs">Verified patient</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right — form panel */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-12 bg-bg-primary">
        {/* Mobile back link */}
        <div className="lg:hidden w-full max-w-md mb-8">
          <Link to="/" className="flex items-center gap-2 text-text-secondary hover:text-text-primary transition-colors group w-fit">
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            <span className="text-sm">Back to home</span>
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md"
        >
          {/* Mobile logo */}
          <div className="flex items-center gap-2.5 mb-8 lg:hidden">
            <div className="w-10 h-10 bg-accent rounded-xl flex items-center justify-center">
              <Stethoscope size={20} className="text-white" />
            </div>
            <span className="font-serif text-xl text-text-primary">MediConsult</span>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl font-serif text-text-primary mb-2">Welcome back</h1>
            <p className="text-text-secondary">Sign in to access your health dashboard</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input
              label="Email address"
              type="email"
              placeholder="you@example.com"
              error={errors.email?.message}
              required
              {...register('email')}
            />

            <Input
              label="Password"
              type={showPwd ? 'text' : 'password'}
              placeholder="••••••••"
              error={errors.password?.message}
              required
              rightIcon={
                <button type="button" onClick={() => setShowPwd(!showPwd)} className="text-text-muted hover:text-text-primary transition-colors">
                  {showPwd ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              }
              {...register('password')}
            />

            <div className="flex justify-end">
              <Link to="/forgot-password" className="text-sm text-accent hover:text-accent-hover transition-colors">
                Forgot password?
              </Link>
            </div>

            <Button type="submit" loading={isSubmitting} className="w-full" size="lg">
              Sign in
            </Button>
          </form>

          <p className="text-center text-sm text-text-secondary mt-6">
            New to MediConsult?{' '}
            <Link to="/register" className="text-accent font-semibold hover:text-accent-hover transition-colors">
              Create a free account
            </Link>
          </p>

          {/* Divider */}
          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center">
              <span className="px-3 bg-bg-primary text-xs text-text-muted">Demo credentials</span>
            </div>
          </div>

          {/* Demo credentials */}
          <div className="bg-bg-secondary rounded-xl p-4 space-y-2.5">
            {[
              { role: 'Admin', email: 'admin@mediconsult.com', pwd: 'Admin@123' },
              { role: 'Doctor', email: 'dr.sarah@mediconsult.com', pwd: 'TempPass@1' },
              { role: 'Patient', email: 'john@example.com', pwd: 'Patient@123' },
            ].map(({ role, email, pwd }) => (
              <button
                key={role}
                type="button"
                onClick={() => {
                  /* autofill via form setValue not available here; copy to clipboard as UX */
                }}
                className="w-full text-left"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="text-text-muted font-medium w-14">{role}</span>
                  <span className="font-mono text-text-secondary flex-1 mx-2 truncate">{email}</span>
                  <span className="font-mono text-text-muted">{pwd}</span>
                </div>
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};
