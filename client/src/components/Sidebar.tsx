'use client';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import {
  LayoutDashboard, HardDrive, Users, Shield, ChevronLeft, ChevronRight, LogOut, Database
} from 'lucide-react';
import { useState } from 'react';

const adminLinks = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/buckets', label: 'Buckets', icon: HardDrive },
  { href: '/dashboard/users', label: 'Sub-Users', icon: Users },
  { href: '/dashboard/policies', label: 'Policies', icon: Shield },
];

const subuserLinks = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/buckets', label: 'Buckets', icon: HardDrive },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const links = user?.role === 'admin' ? adminLinks : subuserLinks;

  return (
    <aside className={`h-[calc(100vh-3rem)] my-6 ml-6 sticky top-6 flex flex-col bg-white/[0.05] backdrop-blur-[40px] border border-white/10 rounded-[2.5rem] transition-all duration-300 shadow-[0_20px_50px_rgba(0,0,0,0.3)] z-50 overflow-hidden ${
      collapsed ? 'w-[100px]' : 'w-[280px]'
    }`}>
      {/* Logo */}
      {/* Logo & Collapse Button */}
      <div className={`flex items-center px-6 py-8 ${collapsed ? 'flex-col gap-6 justify-center' : 'justify-between'}`}>
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#FFF3E6] to-[#f0dcc6] flex items-center justify-center shrink-0 shadow-[0_5px_15px_rgba(255,243,230,0.2)]">
            <Database size={20} className="text-[#381932]" />
          </div>
          {!collapsed && (
            <div className="animate-fade-in">
              <h1 className="text-lg font-black text-white tracking-wide">Zata</h1>
            </div>
          )}
        </div>
        
        {/* Collapse Toggle inside sidebar header */}
        <button onClick={() => setCollapsed(!collapsed)}
          className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/70 hover:text-white transition-all duration-300 shadow-inner shrink-0">
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-8 space-y-2 relative">
        {links.map(link => {
          const isActive = pathname === link.href ||
            (link.href !== '/dashboard' && pathname.startsWith(link.href));
          return (
            <div key={link.href} className="relative group flex items-center w-full">
              {/* Gooey effect cutouts for active tab */}
              {isActive && (
                <>
                  <div className="absolute right-0 top-[-20px] w-5 h-5 bg-transparent rounded-br-[20px] shadow-[10px_10px_0_10px_#FFF3E6] pointer-events-none z-10" />
                  <div className="absolute right-0 bottom-[-20px] w-5 h-5 bg-transparent rounded-tr-[20px] shadow-[10px_-10px_0_10px_#FFF3E6] pointer-events-none z-10" />
                </>
              )}
              <Link href={link.href}
                className={`flex-1 flex items-center gap-4 py-4 transition-all duration-300 relative z-20 ${
                  isActive
                    ? 'bg-[#FFF3E6] text-[#1a0b2e] rounded-l-[1.5rem] ml-6 pl-5'
                    : 'text-white/50 hover:bg-white/5 hover:text-white mx-6 pl-4 rounded-2xl'
                } ${collapsed && !isActive ? 'justify-center pl-0 mx-4' : ''} ${collapsed && isActive ? 'ml-4 pl-0 justify-center' : ''}`}>
                <link.icon size={22} className={`shrink-0 transition-transform duration-300 group-hover:scale-110 ${isActive ? 'text-[#1a0b2e]' : ''}`} />
                {!collapsed && <span className="text-sm font-bold tracking-wide">{link.label}</span>}
              </Link>
            </div>
          );
        })}
      </nav>

      {/* User section */}
      <div className="mt-auto p-6 pb-8">
        {!collapsed && (
          <div className="px-5 py-4 mb-4 bg-white/5 rounded-2xl border border-white/5">
            <p className="text-sm font-bold text-white truncate">{user?.username}</p>
            <p className="text-[11px] font-bold text-white/50 uppercase tracking-widest mt-0.5">{user?.role}</p>
          </div>
        )}
        <button onClick={logout}
          className={`flex items-center py-4 rounded-2xl w-full text-red-400 hover:bg-red-500/20 hover:text-red-300 transition-all duration-300 group ${
            collapsed ? 'justify-center mx-auto w-12 h-12 px-0' : 'px-5 gap-4'
          }`}>
          <LogOut size={22} className="transition-transform duration-300 group-hover:scale-110 shrink-0" />
          {!collapsed && <span className="text-sm font-bold tracking-wide">Logout</span>}
        </button>
      </div>
    </aside>
  );
}
