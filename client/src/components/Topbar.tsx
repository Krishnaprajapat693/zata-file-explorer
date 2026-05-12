'use client';
import { useAuth } from '@/hooks/useAuth';
import { Bell, Search } from 'lucide-react';

export default function Topbar() {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-30 bg-white/[0.01] backdrop-blur-[40px] border-b border-white/10 shadow-[0_5px_30px_rgba(0,0,0,0.3)]">
      <div className="flex items-center justify-between h-20 px-8 lg:px-12">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
          <input type="text" placeholder="Search files, buckets..."
            className="w-full h-12 pl-12 pr-6 rounded-full bg-white/[0.05] border border-white/10 text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:bg-white/[0.08] transition-all duration-300 shadow-inner" />
        </div>

        {/* Right side */}
        <div className="flex items-center gap-6 ml-6">
          <button className="relative p-2.5 rounded-full hover:bg-white/10 transition-all duration-300 group">
            <Bell size={20} className="text-white/60 group-hover:text-white transition-colors" />
            <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.8)]" />
          </button>
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#FFF3E6] to-[#f0dcc6] flex items-center justify-center shadow-[0_5px_15px_rgba(255,243,230,0.2)]">
              <span className="text-sm font-black text-[#1a0b2e]">
                {user?.username?.charAt(0).toUpperCase() || 'Z'}
              </span>
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-bold text-white">{user?.username}</p>
              <p className="text-[10px] font-bold text-white/50 uppercase tracking-widest mt-0.5">{user?.role}</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
