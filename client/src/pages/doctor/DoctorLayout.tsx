import React from 'react';
import {
  LayoutDashboard, Calendar, Users, Clock, FileText,
  DollarSign, PenTool, Settings
} from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { useAuthStore } from '../../store/authStore';
import type { Doctor } from '../../types';

const navItems = [
  { icon: <LayoutDashboard size={18} />, label: 'Dashboard', to: '/doctor/dashboard' },
  { icon: <Calendar size={18} />, label: 'Consultations', to: '/doctor/consultations' },
  { icon: <Users size={18} />, label: 'Patient History', to: '/doctor/patients' },
  { icon: <Clock size={18} />, label: 'Availability', to: '/doctor/availability' },
  { icon: <FileText size={18} />, label: 'Prescriptions', to: '/doctor/prescriptions' },
  { icon: <DollarSign size={18} />, label: 'Earnings', to: '/doctor/earnings' },
  { icon: <PenTool size={18} />, label: 'Write Article', to: '/doctor/articles' },
  { icon: <Settings size={18} />, label: 'Settings', to: '/doctor/settings' },
];

export const DoctorLayout: React.FC = () => {
  const { user, profile } = useAuthStore();
  const doctor = profile as Doctor | null;
  const name = doctor ? `Dr. ${doctor.firstName} ${doctor.lastName}` : (user?.email || 'Doctor');

  return (
    <DashboardLayout
      navItems={navItems}
      userName={name}
      userRole="Doctor"
      userAvatar={doctor?.avatar}
    />
  );
};
