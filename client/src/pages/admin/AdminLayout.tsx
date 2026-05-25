import React from 'react';
import {
  LayoutDashboard, UserCheck, Users, CalendarDays, ShoppingBag,
  CreditCard, BookOpen, BarChart2, Settings
} from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { useAuthStore } from '../../store/authStore';
import type { Admin } from '../../types';

const navItems = [
  { icon: <LayoutDashboard size={18} />, label: 'Dashboard', to: '/admin/dashboard' },
  { icon: <UserCheck size={18} />, label: 'Manage Doctors', to: '/admin/doctors' },
  { icon: <Users size={18} />, label: 'Manage Patients', to: '/admin/patients' },
  { icon: <CalendarDays size={18} />, label: 'Bookings', to: '/admin/bookings' },
  { icon: <ShoppingBag size={18} />, label: 'Health Store', to: '/admin/store' },
  { icon: <CreditCard size={18} />, label: 'Subscriptions', to: '/admin/subscriptions' },
  { icon: <BookOpen size={18} />, label: 'Health Blog', to: '/admin/blog' },
  { icon: <BarChart2 size={18} />, label: 'Earnings Report', to: '/admin/earnings' },
  { icon: <Settings size={18} />, label: 'Settings', to: '/admin/settings' },
];

export const AdminLayout: React.FC = () => {
  const { user, profile } = useAuthStore();
  const admin = profile as Admin | null;
  const name = admin ? `${admin.firstName} ${admin.lastName}` : (user?.email || 'Admin');

  return (
    <DashboardLayout
      navItems={navItems}
      userName={name}
      userRole="Admin"
    />
  );
};
