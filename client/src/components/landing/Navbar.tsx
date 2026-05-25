import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Stethoscope, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const LandingNavbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTo = (id: string) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <motion.nav
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled ? 'glass-white shadow-md' : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
                scrolled ? 'bg-accent' : 'bg-white/20 backdrop-blur-sm border border-white/30'
              }`}>
                <Stethoscope size={18} className="text-white" />
              </div>
              <span className={`font-serif text-xl font-medium transition-colors ${
                scrolled ? 'text-text-primary' : 'text-white'
              }`}>MediConsult</span>
            </Link>

            {/* Desktop nav links */}
            <div className="hidden md:flex items-center gap-1">
              {[
                { label: 'Features', id: 'features' },
                { label: 'How it works', id: 'how-it-works' },
                { label: 'Doctors', id: 'doctors' },
                { label: 'Pricing', id: 'pricing' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => scrollTo(item.id)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    scrolled
                      ? 'text-text-secondary hover:text-text-primary hover:bg-bg-secondary'
                      : 'text-white/80 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* CTA buttons */}
            <div className="hidden md:flex items-center gap-3">
              <button
                onClick={() => navigate('/login')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  scrolled
                    ? 'text-text-secondary hover:text-text-primary'
                    : 'text-white/90 hover:text-white'
                }`}
              >
                Sign in
              </button>
              <button
                onClick={() => navigate('/register')}
                className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all btn-shimmer ${
                  scrolled
                    ? 'bg-accent text-white hover:bg-accent-hover shadow-sm hover:shadow-md'
                    : 'bg-white text-accent hover:bg-white/90 shadow-lg'
                }`}
              >
                Get started
              </button>
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className={`md:hidden p-2 rounded-lg transition-all ${
                scrolled ? 'text-text-primary hover:bg-bg-secondary' : 'text-white hover:bg-white/10'
              }`}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </motion.nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="fixed top-16 left-0 right-0 z-40 glass-white shadow-xl border-t border-border p-4"
          >
            <div className="flex flex-col gap-1 mb-4">
              {[
                { label: 'Features', id: 'features' },
                { label: 'How it works', id: 'how-it-works' },
                { label: 'Doctors', id: 'doctors' },
                { label: 'Pricing', id: 'pricing' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => scrollTo(item.id)}
                  className="px-4 py-3 rounded-lg text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-bg-secondary text-left transition-all"
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="flex flex-col gap-2 border-t border-border pt-4">
              <button onClick={() => navigate('/login')} className="btn-outline w-full">Sign in</button>
              <button onClick={() => navigate('/register')} className="btn-primary w-full">Get started free</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
