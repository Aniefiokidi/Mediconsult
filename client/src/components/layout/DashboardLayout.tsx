import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { ToastContainer } from '../ui/Toast';

interface NavItem {
  icon: React.ReactNode;
  label: string;
  to: string;
}

interface Props {
  navItems: NavItem[];
  userName: string;
  userRole: string;
  userAvatar?: string;
}

export const DashboardLayout: React.FC<Props> = ({ navItems, userName, userRole, userAvatar }) => (
  <div className="flex h-screen bg-bg-primary overflow-hidden">
    <Sidebar items={navItems} userName={userName} userRole={userRole} userAvatar={userAvatar} />
    <main className="flex-1 overflow-y-auto pb-16 md:pb-0">
      <Outlet />
    </main>
    <ToastContainer />
  </div>
);
