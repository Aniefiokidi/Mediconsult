import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm, type Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { Stethoscope, ChevronRight, ChevronLeft, ArrowLeft, CheckCircle, Video, MessageCircle, Mic } from 'lucide-react';
import { authApi } from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import { toast } from '../../store/toastStore';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Button } from '../../components/ui/Button';
import type { Patient } from '../../types';
import { AxiosError } from 'axios';

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8, 'At least 8 characters'),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  dateOfBirth: z.string().min(1, 'Required'),
  gender: z.string().min(1, 'Required'),
  phone: z.string().min(7, 'Invalid phone'),
  address: z.string().optional(),
  bloodGroup: z.string().optional(),
  allergies: z.string().optional(),
  preferredMode: z.enum(['AUDIO', 'VIDEO', 'CHAT']).default('CHAT'),
});

type FormData = z.infer<typeof schema>;

const STEPS = ['Account', 'Personal', 'Preferences'];

const stepVariants = {
  enter: { opacity: 0, x: 30 },
  center: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -30 },
};

export const Register: React.FC = () => {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const { register, handleSubmit, trigger, watch, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema) as Resolver<FormData>,
    defaultValues: { preferredMode: 'CHAT' },
  });

  const preferredMode = watch('preferredMode');

  const stepFields: Record<number, (keyof FormData)[]> = {
    0: ['email', 'password'],
    1: ['firstName', 'lastName', 'dateOfBirth', 'gender', 'phone'],
    2: ['preferredMode'],
  };

  const nextStep = async () => {
    const valid = await trigger(stepFields[step]);
    if (valid) { setDirection(1); setStep((s) => s + 1); }
  };

  const prevStep = () => { setDirection(-1); setStep((s) => s - 1); };

  const onSubmit = async (data: FormData) => {
    try {
      const res = await authApi.register(data);
      const { user, profile } = res.data.data;
      setAuth(user, profile as Patient);
      navigate('/patient/dashboard');
      toast.success('Account created! Welcome to MediConsult.');
    } catch (err) {
      const error = err as AxiosError<{ error: string }>;
      toast.error(error.response?.data?.error || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-[42%] relative overflow-hidden flex-col">
        <img
          src="https://images.unsplash.com/photo-1651008376811-b90baee60c1f?w=1200&q=80"
          alt="Healthcare"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-bg-dark/90 via-bg-dark/70 to-accent/50" />

        <div className="relative z-10 flex flex-col justify-between h-full p-12">
          <Link to="/" className="flex items-center gap-2 text-white/70 hover:text-white transition-colors group w-fit">
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            <span className="text-sm">Back to home</span>
          </Link>

          <div>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 bg-white/15 backdrop-blur-sm border border-white/20 rounded-2xl flex items-center justify-center">
                <Stethoscope size={22} className="text-white" />
              </div>
              <span className="text-2xl font-serif text-white">MediConsult</span>
            </div>

            <h2 className="text-3xl font-serif text-white mb-4 leading-tight">
              Join 50,000+ patients getting better care
            </h2>
            <p className="text-white/60 text-sm leading-relaxed mb-8">
              Create your account and get your first consultation within minutes.
            </p>

            <div className="space-y-3 mb-8">
              {[
                'No insurance required',
                'Prescriptions delivered digitally',
                'Cancel or reschedule anytime',
                'Available in 50+ states',
              ].map((point) => (
                <div key={point} className="flex items-center gap-3">
                  <CheckCircle size={15} className="text-accent-400 shrink-0" />
                  <span className="text-white/70 text-sm">{point}</span>
                </div>
              ))}
            </div>

            {/* Mode preview */}
            <div className="glass rounded-2xl p-5">
              <p className="text-white/60 text-xs font-semibold tracking-wider uppercase mb-4">Consultation modes</p>
              <div className="space-y-3">
                {[
                  { icon: MessageCircle, label: 'Chat', desc: 'Text-based, instant' },
                  { icon: Mic, label: 'Audio call', desc: 'Voice consultation' },
                  { icon: Video, label: 'Video call', desc: 'Face-to-face care' },
                ].map(({ icon: Icon, label, desc }) => (
                  <div key={label} className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-accent/30 rounded-lg flex items-center justify-center shrink-0">
                      <Icon size={14} className="text-accent-400" />
                    </div>
                    <div>
                      <p className="text-white text-sm font-medium">{label}</p>
                      <p className="text-white/50 text-xs">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right — form */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-12 bg-bg-primary overflow-y-auto">
        {/* Mobile back */}
        <div className="lg:hidden w-full max-w-lg mb-6">
          <Link to="/" className="flex items-center gap-2 text-text-secondary hover:text-text-primary transition-colors group w-fit">
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            <span className="text-sm">Back to home</span>
          </Link>
        </div>

        <div className="w-full max-w-lg">
          {/* Mobile logo */}
          <div className="flex items-center gap-2.5 mb-6 lg:hidden">
            <div className="w-10 h-10 bg-accent rounded-xl flex items-center justify-center">
              <Stethoscope size={20} className="text-white" />
            </div>
            <span className="font-serif text-xl text-text-primary">MediConsult</span>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl font-serif text-text-primary mb-2">Create your account</h1>
            <p className="text-text-secondary text-sm">Step {step + 1} of {STEPS.length} — {STEPS[step]}</p>
          </div>

          {/* Progress bar */}
          <div className="flex gap-1.5 mb-8">
            {STEPS.map((_, i) => (
              <div
                key={i}
                className={`h-1.5 rounded-full flex-1 transition-all duration-500 ${i <= step ? 'bg-accent' : 'bg-border'}`}
              />
            ))}
          </div>

          {/* Step content */}
          <div className="card p-8 overflow-hidden">
            <form onSubmit={handleSubmit(onSubmit)}>
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={step}
                  custom={direction}
                  variants={stepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.3, ease: 'easeInOut' }}
                >
                  {step === 0 && (
                    <div className="space-y-5">
                      <Input label="Email address" type="email" placeholder="you@example.com" error={errors.email?.message} required {...register('email')} />
                      <Input label="Password" type="password" placeholder="Min. 8 characters" error={errors.password?.message} helperText="At least 8 characters" required {...register('password')} />
                      <Button type="button" onClick={nextStep} className="w-full mt-2" size="lg">
                        Continue <ChevronRight size={16} />
                      </Button>
                    </div>
                  )}

                  {step === 1 && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <Input label="First name" placeholder="John" error={errors.firstName?.message} required {...register('firstName')} />
                        <Input label="Last name" placeholder="Doe" error={errors.lastName?.message} required {...register('lastName')} />
                      </div>
                      <Input label="Date of birth" type="date" error={errors.dateOfBirth?.message} required {...register('dateOfBirth')} />
                      <Select
                        label="Gender"
                        error={errors.gender?.message}
                        required
                        options={[{ value: 'Male', label: 'Male' }, { value: 'Female', label: 'Female' }, { value: 'Other', label: 'Other' }]}
                        placeholder="Select gender"
                        {...register('gender')}
                      />
                      <Input label="Phone number" type="tel" placeholder="+1-555-0100" error={errors.phone?.message} required {...register('phone')} />
                      <div className="flex gap-3 pt-2">
                        <Button type="button" variant="outline" onClick={prevStep}><ChevronLeft size={16} /> Back</Button>
                        <Button type="button" onClick={nextStep} className="flex-1">Continue <ChevronRight size={16} /></Button>
                      </div>
                    </div>
                  )}

                  {step === 2 && (
                    <div className="space-y-5">
                      <Input label="Home address" placeholder="123 Main St, City" {...register('address')} />
                      <Select
                        label="Blood group"
                        options={['A+','A-','B+','B-','O+','O-','AB+','AB-'].map(v => ({ value: v, label: v }))}
                        placeholder="Select blood group"
                        {...register('bloodGroup')}
                      />
                      <Input label="Known allergies" placeholder="e.g. Penicillin, Aspirin" {...register('allergies')} />

                      <div>
                        <label className="text-sm font-medium text-text-primary block mb-3">Preferred consultation mode</label>
                        <div className="grid grid-cols-3 gap-3">
                          {[
                            { value: 'CHAT', icon: MessageCircle, label: 'Chat' },
                            { value: 'AUDIO', icon: Mic, label: 'Audio' },
                            { value: 'VIDEO', icon: Video, label: 'Video' },
                          ].map(({ value, icon: Icon, label }) => (
                            <button
                              key={value}
                              type="button"
                              onClick={() => setValue('preferredMode', value as 'AUDIO' | 'VIDEO' | 'CHAT')}
                              className={`py-4 px-3 rounded-xl border flex flex-col items-center gap-2 text-sm font-medium transition-all ${
                                preferredMode === value
                                  ? 'border-accent bg-accent-light text-accent shadow-sm'
                                  : 'border-border text-text-secondary hover:border-accent/40 hover:bg-bg-secondary'
                              }`}
                            >
                              <Icon size={20} />
                              {label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex gap-3 pt-2">
                        <Button type="button" variant="outline" onClick={prevStep}><ChevronLeft size={16} /> Back</Button>
                        <Button type="submit" loading={isSubmitting} className="flex-1" size="lg">Create account</Button>
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </form>
          </div>

          <p className="text-center text-sm text-text-secondary mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-accent font-semibold hover:text-accent-hover transition-colors">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};
