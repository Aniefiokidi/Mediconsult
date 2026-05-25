import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import {
  Video, MessageCircle, Mic, Shield, Clock, Star,
  ArrowRight, CheckCircle, Stethoscope, Heart, Brain,
  Activity, Users, Award, ChevronRight, Play,
} from 'lucide-react';
import { LandingNavbar } from '../../components/landing/Navbar';

/* ─── Reusable animation wrapper ─── */
const FadeUp: React.FC<{ children: React.ReactNode; delay?: number; className?: string }> = ({
  children, delay = 0, className = '',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/* ─── Data ─── */
const FEATURES = [
  { icon: Video, title: 'Video Consultations', desc: 'Face-to-face consultations from anywhere in the world, no travel required.', color: 'from-blue-500/20 to-blue-600/5' },
  { icon: MessageCircle, title: 'Secure Chat', desc: 'Message your doctor securely with end-to-end encryption for your peace of mind.', color: 'from-accent/20 to-accent/5' },
  { icon: Mic, title: 'Audio Calls', desc: 'Quick audio consultations when you need fast answers without the wait.', color: 'from-purple-500/20 to-purple-600/5' },
  { icon: Shield, title: 'Privacy First', desc: 'HIPAA-compliant platform ensuring your medical data stays private and secure.', color: 'from-amber-500/20 to-amber-600/5' },
  { icon: Clock, title: '24/7 Availability', desc: 'Access healthcare professionals around the clock, even on weekends and holidays.', color: 'from-rose-500/20 to-rose-600/5' },
  { icon: Heart, title: 'Health Reminders', desc: 'Smart reminders for medications, follow-ups, and preventive care scheduling.', color: 'from-pink-500/20 to-pink-600/5' },
];

const STEPS = [
  { step: '01', title: 'Create your account', desc: 'Sign up in minutes with just your email. No credit card required to get started.', img: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&q=80' },
  { step: '02', title: 'Find your doctor', desc: 'Browse verified specialists by specialty, availability, and patient reviews.', img: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=600&q=80' },
  { step: '03', title: 'Book a consultation', desc: 'Choose your preferred date, time, and consultation mode — chat, audio, or video.', img: 'https://images.unsplash.com/photo-1551601651-2a8555f1a136?w=600&q=80' },
  { step: '04', title: 'Get care instantly', desc: 'Connect with your doctor and receive prescriptions, referrals, and health plans.', img: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=600&q=80' },
];

const DOCTORS = [
  { name: 'Dr. Amara Osei', specialty: 'Cardiology', rating: 4.9, reviews: 312, img: 'https://images.unsplash.com/photo-1651008376811-b90baee60c1f?w=400&q=80', badge: 'Top Rated' },
  { name: 'Dr. Marcus Johnson', specialty: 'Neurology', rating: 4.8, reviews: 248, img: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&q=80', badge: 'Verified' },
  { name: 'Dr. Priya Patel', specialty: 'Dermatology', rating: 4.9, reviews: 189, img: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=400&q=80', badge: 'Featured' },
  { name: 'Dr. James Wright', specialty: 'General Practice', rating: 4.7, reviews: 421, img: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=400&q=80', badge: 'Most Booked' },
];

const TESTIMONIALS = [
  { name: 'Chioma Adeyemi', role: 'Patient', img: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=150&q=80', text: 'MediConsult made getting healthcare so simple. I consulted with a specialist from my living room and got my prescription the same day. Truly life-changing.' },
  { name: 'David Thompson', role: 'Patient', img: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&q=80', text: 'As someone with a busy schedule, being able to book a 15-minute consultation during lunch break is incredible. The doctors are professional and thorough.' },
  { name: 'Aisha Kamara', role: 'Patient', img: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&q=80', text: 'I was skeptical at first, but the quality of care here rivals any in-person visit. My dermatologist even followed up with me unprompted!' },
];

const STATS = [
  { value: '50K+', label: 'Patients served', icon: Users },
  { value: '200+', label: 'Verified doctors', icon: Stethoscope },
  { value: '4.9', label: 'Average rating', icon: Star },
  { value: '15+', label: 'Specialties', icon: Brain },
];

const SPECIALTIES = [
  { name: 'Cardiology', icon: Heart, color: 'bg-rose-50 text-rose-600 border-rose-100' },
  { name: 'Neurology', icon: Brain, color: 'bg-purple-50 text-purple-600 border-purple-100' },
  { name: 'Dermatology', icon: Activity, color: 'bg-amber-50 text-amber-600 border-amber-100' },
  { name: 'General Practice', icon: Stethoscope, color: 'bg-accent-light text-accent border-accent/20' },
  { name: 'Orthopedics', icon: Award, color: 'bg-blue-50 text-blue-600 border-blue-100' },
  { name: 'Pediatrics', icon: Users, color: 'bg-pink-50 text-pink-600 border-pink-100' },
];

/* ─── Component ─── */
export const Home: React.FC = () => {
  const navigate = useNavigate();

  /* Intersection observer for scroll animations */
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add('in-view')),
      { threshold: 0.1 }
    );
    document.querySelectorAll('.animate-on-scroll').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-bg-primary overflow-x-hidden">
      <LandingNavbar />

      {/* ── Hero ── */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        {/* Background image */}
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=1920&q=80"
            alt="Medical team"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-bg-dark/95 via-bg-dark/80 to-bg-dark/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-bg-dark/60 via-transparent to-transparent" />
        </div>

        {/* Animated orbs */}
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-accent/20 rounded-full blur-3xl animate-float-slow" />
        <div className="absolute bottom-1/3 right-1/3 w-64 h-64 bg-accent/10 rounded-full blur-2xl animate-float" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 py-32 w-full">
          <div className="max-w-3xl">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 mb-8"
            >
              <span className="w-2 h-2 rounded-full bg-accent-400 animate-pulse" />
              <span className="text-sm text-white/80 font-medium">Trusted by 50,000+ patients worldwide</span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="text-5xl sm:text-6xl lg:text-7xl font-serif text-white leading-[1.1] mb-6"
            >
              Healthcare that{' '}
              <span className="gradient-text-light italic">fits your life</span>
            </motion.h1>

            {/* Subheadline */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25 }}
              className="text-lg sm:text-xl text-white/70 mb-10 leading-relaxed max-w-xl"
            >
              Connect with board-certified doctors via video, audio, or chat. Get diagnoses, prescriptions, and care plans without leaving home.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.4 }}
              className="flex flex-wrap gap-4 mb-16"
            >
              <button
                onClick={() => navigate('/register')}
                className="group flex items-center gap-2 bg-accent hover:bg-accent-hover text-white px-8 py-4 rounded-xl font-semibold text-base transition-all shadow-glow hover:shadow-glow-lg btn-shimmer"
              >
                Start for free
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
                className="group flex items-center gap-2 glass text-white hover:bg-white/15 px-8 py-4 rounded-xl font-semibold text-base transition-all border border-white/20"
              >
                <Play size={16} className="fill-white" />
                See how it works
              </button>
            </motion.div>

            {/* Social proof */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="flex items-center gap-6 flex-wrap"
            >
              <div className="flex -space-x-3">
                {[
                  'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=60&q=80',
                  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=60&q=80',
                  'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=60&q=80',
                  'https://images.unsplash.com/photo-1607746882042-944635dfe10e?w=60&q=80',
                ].map((src, i) => (
                  <img key={i} src={src} alt="" className="w-10 h-10 rounded-full border-2 border-white object-cover" />
                ))}
              </div>
              <div>
                <div className="flex items-center gap-1 mb-0.5">
                  {[1,2,3,4,5].map(i => <Star key={i} size={14} className="text-amber-400 fill-amber-400" />)}
                  <span className="text-white/90 text-sm font-semibold ml-1">4.9/5</span>
                </div>
                <p className="text-white/60 text-sm">from 12,000+ verified reviews</p>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Floating info cards */}
        <div className="absolute right-8 lg:right-16 top-1/2 -translate-y-1/2 hidden lg:flex flex-col gap-4">
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
            className="glass rounded-2xl p-4 float-badge w-56"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-accent rounded-xl flex items-center justify-center">
                <CheckCircle size={18} className="text-white" />
              </div>
              <div>
                <p className="text-white text-sm font-semibold">Booking confirmed</p>
                <p className="text-white/60 text-xs">2 minutes ago</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <img src="https://images.unsplash.com/photo-1651008376811-b90baee60c1f?w=40&q=80" alt="" className="w-7 h-7 rounded-full object-cover" />
              <p className="text-white/80 text-xs">Dr. Sarah Chen · Cardiology</p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 1.0 }}
            className="glass rounded-2xl p-4 float-badge-delay w-56"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-500/80 rounded-xl flex items-center justify-center">
                <Star size={18} className="text-white fill-white" />
              </div>
              <div>
                <p className="text-white text-sm font-semibold">Patient review</p>
                <div className="flex gap-0.5 mt-0.5">
                  {[1,2,3,4,5].map(i => <Star key={i} size={10} className="text-amber-400 fill-amber-400" />)}
                </div>
              </div>
            </div>
            <p className="text-white/70 text-xs mt-2">"Amazing experience, will come back!"</p>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <span className="text-white/40 text-xs tracking-widest uppercase">Scroll</span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="w-0.5 h-8 bg-gradient-to-b from-white/40 to-transparent rounded-full"
          />
        </motion.div>
      </section>

      {/* ── Stats Strip ── */}
      <section className="relative bg-accent py-16 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-64 h-64 bg-white rounded-full -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full translate-x-1/3 translate-y-1/3" />
        </div>
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-4">
            {STATS.map(({ value, label, icon: Icon }, i) => (
              <FadeUp key={label} delay={i * 0.1} className="text-center">
                <div className="w-12 h-12 bg-white/15 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <Icon size={22} className="text-white" />
                </div>
                <div className="text-4xl font-serif text-white mb-1">{value}</div>
                <div className="text-white/70 text-sm">{label}</div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ── Specialties ── */}
      <section className="py-20 bg-bg-secondary">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <FadeUp className="text-center mb-12">
            <p className="text-accent text-sm font-semibold tracking-widest uppercase mb-3">Specialties</p>
            <h2 className="text-4xl font-serif text-text-primary">Care for every need</h2>
          </FadeUp>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {SPECIALTIES.map(({ name, icon: Icon, color }, i) => (
              <FadeUp key={name} delay={i * 0.08}>
                <button
                  onClick={() => navigate('/register')}
                  className={`w-full p-5 rounded-2xl border flex flex-col items-center gap-3 transition-all hover:-translate-y-1 hover:shadow-md ${color} bg-opacity-50`}
                >
                  <Icon size={24} />
                  <span className="text-sm font-medium text-center leading-tight">{name}</span>
                </button>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="py-24 bg-bg-primary">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <FadeUp className="text-center mb-16">
            <p className="text-accent text-sm font-semibold tracking-widest uppercase mb-3">Everything you need</p>
            <h2 className="text-4xl lg:text-5xl font-serif text-text-primary mb-4">Built for modern healthcare</h2>
            <p className="text-text-secondary text-lg max-w-2xl mx-auto">From instant consultations to long-term care management — MediConsult has everything to keep you healthy.</p>
          </FadeUp>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(({ icon: Icon, title, desc, color }, i) => (
              <FadeUp key={title} delay={i * 0.1}>
                <div className="card-hover card p-7 h-full group cursor-default">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform`}>
                    <Icon size={24} className="text-accent" />
                  </div>
                  <h3 className="font-serif text-xl text-text-primary mb-2">{title}</h3>
                  <p className="text-text-secondary text-sm leading-relaxed">{desc}</p>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section id="how-it-works" className="py-24 bg-bg-dark relative overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?w=1920&q=80" alt="" className="w-full h-full object-cover opacity-10" />
          <div className="absolute inset-0 bg-bg-dark/90" />
        </div>
        {/* Decorative orbs */}
        <div className="absolute top-20 left-20 w-80 h-80 bg-accent/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-20 w-64 h-64 bg-accent/5 rounded-full blur-2xl" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
          <FadeUp className="text-center mb-16">
            <p className="text-accent-400 text-sm font-semibold tracking-widest uppercase mb-3">Simple process</p>
            <h2 className="text-4xl lg:text-5xl font-serif text-white mb-4">Get started in 4 steps</h2>
            <p className="text-white/60 text-lg max-w-xl mx-auto">Getting quality healthcare has never been this straightforward.</p>
          </FadeUp>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map(({ step, title, desc, img }, i) => (
              <FadeUp key={step} delay={i * 0.12}>
                <div className="glass gradient-border rounded-2xl overflow-hidden group hover:-translate-y-2 transition-all duration-300">
                  <div className="relative h-40 overflow-hidden">
                    <img src={img} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-bg-dark/80 to-transparent" />
                    <div className="absolute top-3 left-3 w-10 h-10 bg-accent rounded-xl flex items-center justify-center">
                      <span className="text-white text-sm font-bold">{step}</span>
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="font-serif text-lg text-white mb-2">{title}</h3>
                    <p className="text-white/60 text-sm leading-relaxed">{desc}</p>
                  </div>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ── Doctors ── */}
      <section id="doctors" className="py-24 bg-bg-primary">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <FadeUp className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-12 gap-4">
            <div>
              <p className="text-accent text-sm font-semibold tracking-widest uppercase mb-3">Our specialists</p>
              <h2 className="text-4xl font-serif text-text-primary">Meet top-rated doctors</h2>
            </div>
            <button
              onClick={() => navigate('/register')}
              className="flex items-center gap-2 text-accent font-medium hover:text-accent-hover transition-colors group"
            >
              Browse all doctors
              <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </FadeUp>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {DOCTORS.map(({ name, specialty, rating, reviews, img, badge }, i) => (
              <FadeUp key={name} delay={i * 0.1}>
                <div className="card-hover card overflow-hidden group">
                  <div className="relative h-56 overflow-hidden">
                    <img src={img} alt={name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                    <div className="absolute top-3 right-3">
                      <span className="glass text-white text-xs font-semibold px-3 py-1 rounded-full">{badge}</span>
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="font-serif text-lg text-text-primary">{name}</h3>
                    <p className="text-text-secondary text-sm mb-3">{specialty}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Star size={13} className="text-amber-500 fill-amber-500" />
                        <span className="text-sm font-semibold text-text-primary">{rating}</span>
                        <span className="text-xs text-text-muted">({reviews})</span>
                      </div>
                      <button
                        onClick={() => navigate('/register')}
                        className="text-xs font-semibold text-accent hover:text-accent-hover transition-colors"
                      >
                        Book now →
                      </button>
                    </div>
                  </div>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ── Image Break ── */}
      <section className="relative h-80 lg:h-96 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1559839914-17aae19cec71?w=1920&q=80"
          alt="Healthcare"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-bg-dark/80 via-bg-dark/50 to-transparent flex items-center">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 w-full">
            <FadeUp className="max-w-lg">
              <h2 className="text-3xl lg:text-4xl font-serif text-white mb-4 leading-snug">
                "The future of healthcare is accessible, personal, and digital."
              </h2>
              <p className="text-white/60">— MediConsult mission statement</p>
            </FadeUp>
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="py-24 bg-bg-secondary">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <FadeUp className="text-center mb-16">
            <p className="text-accent text-sm font-semibold tracking-widest uppercase mb-3">Patient stories</p>
            <h2 className="text-4xl font-serif text-text-primary">What our patients say</h2>
          </FadeUp>

          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map(({ name, role, img, text }, i) => (
              <FadeUp key={name} delay={i * 0.12}>
                <div className="card-hover card p-7 h-full flex flex-col">
                  <div className="flex gap-1 mb-5">
                    {[1,2,3,4,5].map(j => <Star key={j} size={14} className="text-amber-400 fill-amber-400" />)}
                  </div>
                  <p className="text-text-secondary text-sm leading-relaxed flex-1 mb-6 italic">"{text}"</p>
                  <div className="flex items-center gap-3">
                    <img src={img} alt={name} className="w-11 h-11 rounded-full object-cover" />
                    <div>
                      <p className="font-semibold text-text-primary text-sm">{name}</p>
                      <p className="text-text-muted text-xs">{role}</p>
                    </div>
                  </div>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ── */}
      <section id="pricing" className="py-24 bg-bg-primary">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <FadeUp className="text-center mb-16">
            <p className="text-accent text-sm font-semibold tracking-widest uppercase mb-3">Simple pricing</p>
            <h2 className="text-4xl font-serif text-text-primary mb-4">Plans for everyone</h2>
            <p className="text-text-secondary max-w-xl mx-auto">Start free and upgrade when you need more. No hidden fees, cancel anytime.</p>
          </FadeUp>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              {
                name: 'Pay-Per-Visit', price: 'From ₦8,000', period: '/visit', desc: 'No commitment, pay only when you need care',
                features: ['Book any specialist', 'Chat, Audio & Video modes', 'Digital prescriptions', 'Same-day availability', 'Health reminders'],
                cta: 'Get started', highlight: false,
              },
              {
                name: 'Basic Plan', price: '₦8,000', period: '/month', desc: 'For regular healthcare needs',
                features: ['5 consultations/month', 'Audio & Video + Chat', 'Priority booking', 'Digital prescriptions', 'Health store 10% off', 'Unlimited reminders'],
                cta: 'Subscribe now', highlight: true,
              },
              {
                name: 'Premium Plan', price: '₦20,000', period: '/month', desc: 'Unlimited care for you and family',
                features: ['Unlimited consultations', 'All consultation modes', 'Health store 20% off', 'Same-day priority booking', 'Dedicated care team', 'Family plan (up to 4)'],
                cta: 'Subscribe now', highlight: false,
              },
            ].map(({ name, price, period, desc, features, cta, highlight }, i) => (
              <FadeUp key={name} delay={i * 0.1}>
                <div className={`relative card p-8 h-full flex flex-col transition-all ${highlight ? 'border-accent shadow-glow ring-1 ring-accent/30' : 'card-hover'}`}>
                  {highlight && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                      <span className="bg-accent text-white text-xs font-bold px-4 py-1.5 rounded-full shadow-md">Most popular</span>
                    </div>
                  )}
                  <div className="mb-6">
                    <h3 className="font-serif text-xl text-text-primary mb-1">{name}</h3>
                    <p className="text-text-muted text-sm mb-4">{desc}</p>
                    <div className="flex items-end gap-1">
                      <span className="text-4xl font-bold text-text-primary">{price}</span>
                      <span className="text-text-muted text-sm mb-1">{period}</span>
                    </div>
                  </div>
                  <ul className="space-y-3 flex-1 mb-8">
                    {features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-sm text-text-secondary">
                        <CheckCircle size={15} className="text-accent mt-0.5 shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() => navigate('/register')}
                    className={`w-full py-3 rounded-xl font-semibold text-sm transition-all btn-shimmer ${
                      highlight ? 'bg-accent text-white hover:bg-accent-hover shadow-md hover:shadow-lg' : 'btn-outline'
                    }`}
                  >
                    {cta}
                  </button>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="relative py-28 overflow-hidden">
        <img src="https://images.unsplash.com/photo-1571772996211-2f02c9727629?w=1920&q=80" alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-accent/90" />
        <div className="absolute top-0 left-0 w-96 h-96 bg-white/10 rounded-full -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-white/10 rounded-full translate-x-1/3 translate-y-1/3" />
        <div className="relative z-10 max-w-4xl mx-auto px-6 lg:px-8 text-center">
          <FadeUp>
            <h2 className="text-4xl lg:text-5xl font-serif text-white mb-6 leading-tight">
              Your health journey starts today
            </h2>
            <p className="text-white/80 text-xl mb-10 max-w-2xl mx-auto leading-relaxed">
              Join over 50,000 patients who've already transformed how they access healthcare. Create your free account in under 2 minutes.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <button
                onClick={() => navigate('/register')}
                className="group flex items-center gap-2 bg-white text-accent hover:bg-white/90 px-8 py-4 rounded-xl font-semibold text-base transition-all shadow-xl hover:shadow-2xl btn-shimmer"
              >
                Create free account
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={() => navigate('/login')}
                className="px-8 py-4 rounded-xl font-semibold text-base border-2 border-white/40 text-white hover:bg-white/10 transition-all"
              >
                Sign in instead
              </button>
            </div>
          </FadeUp>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-bg-dark py-16">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            {/* Brand */}
            <div className="md:col-span-1">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-9 h-9 bg-accent rounded-xl flex items-center justify-center">
                  <Stethoscope size={18} className="text-white" />
                </div>
                <span className="font-serif text-xl text-white">MediConsult</span>
              </div>
              <p className="text-white/50 text-sm leading-relaxed mb-6">
                Modern healthcare for modern lives. Accessible, secure, and always available.
              </p>
              <div className="flex gap-3">
                {['Twitter', 'LinkedIn', 'Instagram'].map((s) => (
                  <div key={s} className="w-9 h-9 glass rounded-lg flex items-center justify-center cursor-pointer hover:bg-white/10 transition-all">
                    <span className="text-white/60 text-xs">{s[0]}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Links */}
            {[
              { title: 'Product', links: ['Features', 'Pricing', 'Security', 'Blog'] },
              { title: 'For patients', links: ['Book a consultation', 'Find a doctor', 'Health store', 'Prescriptions'] },
              { title: 'For doctors', links: ['Join as a doctor', 'Doctor portal', 'Earnings', 'Support'] },
            ].map(({ title, links }) => (
              <div key={title}>
                <h4 className="text-white font-semibold text-sm mb-4">{title}</h4>
                <ul className="space-y-3">
                  {links.map((link) => (
                    <li key={link}>
                      <a href="#" className="text-white/50 text-sm hover:text-white/80 transition-colors">{link}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="border-t border-white/10 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-white/40 text-sm">© 2026 MediConsult. All rights reserved.</p>
            <div className="flex gap-6">
              {['Privacy Policy', 'Terms of Service', 'Cookie Policy'].map((link) => (
                <a key={link} href="#" className="text-white/40 text-xs hover:text-white/60 transition-colors">{link}</a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
