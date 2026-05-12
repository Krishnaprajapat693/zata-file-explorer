'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import Sidebar from '@/components/Sidebar';
import Topbar from '@/components/Topbar';
import { Loader2 } from 'lucide-react';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [loading, user, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-transparent">
        <div className="flex flex-col items-center gap-4">
          <Loader2 size={36} className="animate-spin text-[#FFF3E6]" />
          <p className="text-[#FFF3E6]/60 text-sm">Loading your workspace...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="relative flex min-h-screen overflow-hidden bg-[#1a0b2e]">
      {/* Background Image Setup */}
      <div className="absolute inset-0 z-0 h-full w-full pointer-events-none">
        <div 
          className="absolute inset-0 bg-cover bg-center transition-opacity duration-1000"
          style={{ 
            backgroundImage: "url('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop')",
            filter: "brightness(0.2) contrast(1.1)" 
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-[#2d1b4e]/95 via-transparent to-[#1a0b2e]/80" />
      </div>

      {/* Glow Effects */}
      <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-purple-600/5 blur-[120px] rounded-full pointer-events-none z-0" />
      <div className="absolute bottom-[-5%] left-[-5%] w-[400px] h-[400px] bg-indigo-600/5 blur-[100px] rounded-full pointer-events-none z-0" />

      <div className="relative z-10 flex w-full h-screen">
        <Sidebar />
        <main className="flex-1 flex flex-col min-w-0 h-full overflow-y-auto">
          <Topbar />
          <div className="flex-1 p-8 md:p-12 lg:p-16">
            <div className="max-w-7xl mx-auto w-full">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
