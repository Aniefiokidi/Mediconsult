import React from 'react';
import {
  LayoutDashboard, Calendar, FileText, Bell, ShoppingBag,
  CreditCard, BookOpen, Settings, ClipboardList
} from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { useAuthStore } from '../../store/authStore';
import type { Patient } from '../../types';

const navItems = [
  { icon: <LayoutDashboard size={18} />, label: 'Dashboard', to: '/patient/dashboard' },
  { icon: <Calendar size={18} />, label: 'Book Consultation', to: '/patient/book' },
  { icon: <ClipboardList size={18} />, label: 'My Bookings', to: '/patient/bookings' },
  { icon: <FileText size={18} />, label: 'Prescriptions', to: '/patient/prescriptions' },
  { icon: <Bell size={18} />, label: 'Refill Reminders', to: '/patient/reminders' },
  { icon: <ShoppingBag size={18} />, label: 'Health Store', to: '/patient/store' },
  { icon: <CreditCard size={18} />, label: 'Subscription', to: '/patient/subscription' },
  { icon: <BookOpen size={18} />, label: 'Health Blog', to: '/patient/blog' },
  { icon: <Settings size={18} />, label: 'Settings', to: '/patient/settings' },
];

export const PatientLayout: React.FC = () => {
  const { user, profile } = useAuthStore();
  const patient = profile as Patient | null;
  const name = patient ? `${patient.firstName} ${patient.lastName}` : (user?.email || 'Patient');

  return (
    <DashboardLayout
      navItems={navItems}
      userName={name}
      userRole="Patient"
      userAvatar={patient?.avatar}
    />
  );
};
