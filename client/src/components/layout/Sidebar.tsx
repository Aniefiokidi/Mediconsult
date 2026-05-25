import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, LogOut, Stethoscope } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { authApi } from '../../services/api';
import { toast } from '../../store/toastStore';
import { Avatar } from '../ui/Avatar';

interface NavItem {
  icon: React.ReactNode;
  label: string;
  to: string;
}

interface Props {
  items: NavItem[];
  userName: string;
  userRole: string;
  userAvatar?: string;
}

export const Sidebar: React.FC<Props> = ({ items, userName, userRole, userAvatar }) => {
  const [collapsed, setCollapsed] = useState(false);
  const { logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } finally {
      logout();
      navigate('/login');
      toast.success('Logged out successfully');
    }
  };

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`hidden md:flex flex-col bg-bg-card border-r border-border h-screen sticky top-0 transition-all duration-200 shrink-0 ${
          collapsed ? 'w-[72px]' : 'w-[260px]'
        }`}
      >
        {/* Logo */}
        <div className={`flex items-center gap-3 px-4 h-16 border-b border-border ${collapsed ? 'justify-center' : ''}`}>
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center shrink-0">
            <Stethoscope size={16} className="text-white" />
          </div>
          {!collapsed && (
            <span className="font-serif text-lg text-text-primary">MediConsult</span>
          )}
        </div>

        {/* Nav items */}
        <nav className="flex-1 py-4 overflow-y-auto">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to.endsWith('/dashboard')}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 mx-2 rounded-lg text-sm font-medium transition-colors mb-0.5 ${
                  isActive
                    ? 'bg-accent-light text-accent'
                    : 'text-text-secondary hover:bg-bg-secondary hover:text-text-primary'
                } ${collapsed ? 'justify-center' : ''}`
              }
              title={collapsed ? item.label : undefined}
            >
              <span className="shrink-0">{item.icon}</span>
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* User + collapse */}
        <div className="border-t border-border p-3">
          {!collapsed && (
            <div className="flex items-center gap-2.5 px-2 py-2 mb-2">
              <Avatar src={userAvatar} name={userName} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-text-primary truncate">{userName}</p>
                <p className="text-xs text-text-muted capitalize">{userRole.toLowerCase()}</p>
              </div>
            </div>
          )}
          <div className={`flex ${collapsed ? 'flex-col items-center' : 'flex-row'} gap-1`}>
            {collapsed && (
              <div className="mb-1">
                <Avatar src={userAvatar} name={userName} size="sm" />
              </div>
            )}
            <button
              onClick={handleLogout}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-text-secondary hover:bg-red-50 hover:text-red-600 transition-colors ${
                collapsed ? 'justify-center w-full' : 'flex-1'
              }`}
              title="Logout"
            >
              <LogOut size={14} />
              {!collapsed && 'Logout'}
            </button>
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="p-2 rounded-lg hover:bg-bg-secondary text-text-muted transition-colors"
              title={collapsed ? 'Expand' : 'Collapse'}
            >
              {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile bottom bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-bg-card border-t border-border z-40 flex">
        {items.slice(0, 5).map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to.endsWith('/dashboard')}
            className={({ isActive }) =>
              `flex-1 flex flex-col items-center justify-center gap-1 py-2 text-xs transition-colors ${
                isActive ? 'text-accent' : 'text-text-muted'
              }`
            }
          >
            {item.icon}
            <span className="hidden xs:block truncate max-w-[60px]">{item.label}</span>
          </NavLink>
        ))}
      </div>
    </>
  );
};
