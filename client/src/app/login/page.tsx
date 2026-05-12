





// 'use client';

// import { useState } from 'react';
// import { useRouter } from 'next/navigation';
// import { useAuth } from '@/hooks/useAuth';
// import { useToast } from '@/hooks/useToast';
// import api from '@/lib/api';
// import { Eye, EyeOff, Loader2 } from 'lucide-react';

// export default function LoginPage() {
//   const [accessKey, setAccessKey] = useState('');
//   const [secretKey, setSecretKey] = useState('');
//   const [showSecret, setShowSecret] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState('');
//   const router = useRouter();
//   const { login } = useAuth();
//   const { addToast } = useToast();

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!accessKey.trim() || !secretKey.trim()) {
//       setError('Both keys are required.');
//       return;
//     }

//     setLoading(true);
//     setError('');

//     try {
//       const res = await api.post('/auth/verify', { accessKey, secretKey });
//       if (res.data.success) {
//         login(res.data.token, res.data.user);
//         addToast('success', 'Connected to Zata successfully!');
//         router.push('/dashboard');
//       }
//     } catch (err: any) {
//       const msg = err.response?.data?.message || 'Connection failed. Check your credentials.';
//       setError(msg);
//       addToast('error', msg);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <main className="relative min-h-screen w-full flex items-center justify-center md:justify-end overflow-hidden bg-[#1a0b2e]">
//       {/* Background Section */}
//       <div className="absolute inset-0 z-0 h-full w-full">
//         <div 
//           className="absolute inset-0 bg-cover bg-center"
//           style={{ 
//             backgroundImage: "url('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop')",
//             filter: "brightness(0.5)" 
//           }}
//         />
//         <div className="absolute inset-0 bg-gradient-to-tr from-[#2d1b4e]/90 via-transparent to-[#1a0b2e]/60" />
//       </div>

//       {/* Welcome Text */}
//       <div className="absolute left-10 md:left-24 top-1/2 -translate-y-1/2 z-10 hidden md:block max-w-xl pointer-events-none">
//         <h1 className="text-8xl font-bold text-white mb-4">Welcome</h1>
//         <p className="text-2xl text-white/60 font-light tracking-wide italic">
//           Have a great journey ahead...
//         </p>
//       </div>

//       {/* Tagda Glassmorphism Login Card */}
//       <section className="relative z-20 w-full max-w-[500px] m-4 sm:m-8 md:my-auto md:mr-24 lg:mr-40 animate-in fade-in zoom-in duration-700">
//         <div className="bg-white/[0.03] backdrop-blur-[40px] border border-white/10 rounded-[3rem] p-10 md:p-14 shadow-[0_25px_80px_rgba(0,0,0,0.6)]">
          
//           <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-y-9">
            
//             {/* Access Key Field */}
//             <div className="grid gap-4">
//               <label className="text-sm font-bold text-white/80 ml-6 tracking-widest uppercase">
//                 Username
//               </label>
//               <input
//                 type="text"
//                 value={accessKey}
//                 onChange={(e) => { setAccessKey(e.target.value); setError(''); }}
//                 placeholder="John Doe"
//                 // Match height h-16, proper padding and same size as button
//                 className="w-full h-16 bg-white/[0.07] border border-white/10 rounded-full px-8 text-white placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-purple-500/40 focus:bg-white/[0.12] transition-all text-lg shadow-inner box-border"
//               />
//             </div>

//             {/* Secret Key Field */}
//             <div className="grid gap-4">
//               <label className="text-sm font-bold text-white/80 ml-6 tracking-widest uppercase">
//                 Password
//               </label>
//               <div className="relative group w-full">
//                 <input
//                   type={showSecret ? 'text' : 'password'}
//                   value={secretKey}
//                   onChange={(e) => { setSecretKey(e.target.value); setError(''); }}
//                   placeholder="••••••••"
//                   // Match height h-16 and same size as username field
//                   className="w-full h-16 bg-white/[0.07] border border-white/10 rounded-full pl-8 pr-16 text-white placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-purple-500/40 focus:bg-white/[0.12] transition-all text-lg shadow-inner box-border"
//                 />
//                 <button
//                   type="button"
//                   onClick={() => setShowSecret(!showSecret)}
//                   className="absolute right-6 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition-colors p-1"
//                 >
//                   {showSecret ? <EyeOff size={22} /> : <Eye size={22} />}
//                 </button>
//               </div>
//             </div>

//             {/* Extras Section (Remember Me & Error) */}
//             <div className="grid gap-5">
//                <div className="flex items-center gap-3 ml-6 group cursor-pointer">
//                   <input 
//                     type="checkbox" 
//                     id="remember" 
//                     className="w-5 h-5 rounded-md bg-white/10 border-white/20 accent-purple-600 cursor-pointer transition-transform group-active:scale-90" 
//                   />
//                   <label htmlFor="remember" className="text-sm text-white/50 cursor-pointer select-none group-hover:text-white/80 transition-colors">
//                     Remember me
//                   </label>
//                </div>
               
//                {error && (
//                 <div className="text-red-400 text-xs text-center font-bold py-3 px-6 bg-red-500/10 rounded-full border border-red-500/20 animate-bounce">
//                   {error}
//                 </div>
//               )}
//             </div>

//             {/* SIGN IN Button */}
//             <button
//               type="submit"
//               disabled={loading}
//               // Fixed h-16 and identical sizing to inputs for a grid-perfect look
//               className="w-full h-16 flex items-center justify-center rounded-full bg-gradient-to-r from-[#5a2ab3] via-[#8e52f5] to-[#5a2ab3] bg-[length:200%_auto] hover:bg-right font-black text-white tracking-[0.3em] text-sm shadow-[0_15px_35px_rgba(90,42,179,0.4)] hover:shadow-[0_20px_45px_rgba(142,82,245,0.5)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-500 disabled:opacity-50 box-border uppercase"
//             >
//               {loading ? <Loader2 className="animate-spin" size={26} /> : 'SIGN IN'}
//             </button>

//             {/* Footer Links */}
//             <div className="grid gap-4 justify-items-center mt-2">
//               <p className="text-sm text-white/40">
//                 Don't have an account? <span className="text-white font-black cursor-pointer hover:underline underline-offset-4">Sign Up</span>
//               </p>
//               <button type="button" className="text-[10px] text-white/20 hover:text-white/60 transition-colors uppercase tracking-[0.2em] font-bold">
//                 Forgot Password?
//               </button>
//             </div>
//           </form>
//         </div>
//       </section>

//       {/* Decorative Circles */}
//       <div className="absolute top-[-5%] right-[-5%] w-64 h-64 border-[1px] border-white/5 rounded-full" />
//       <div className="absolute bottom-10 left-10 w-32 h-32 border-[2px] border-white/5 rounded-full" />
//     </main>
//   );
// }






'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import api from '@/lib/api';
import { Eye, EyeOff, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const [accessKey, setAccessKey] = useState('');
  const [secretKey, setSecretKey] = useState('');
  const [showSecret, setShowSecret] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const { login } = useAuth();
  const { addToast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessKey.trim() || !secretKey.trim()) {
      setError('Both keys are required.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await api.post('/auth/verify', { accessKey, secretKey });
      if (res.data.success) {
        login(res.data.token, res.data.user);
        addToast('success', 'Connected to Zata successfully!');
        router.push('/dashboard');
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Connection failed. Check your credentials.';
      setError(msg);
      addToast('error', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen w-full flex items-center justify-center md:justify-end overflow-hidden bg-[#1a0b2e]">
      {/* Background Image Setup */}
      <div className="absolute inset-0 z-0 h-full w-full">
        <div 
          className="absolute inset-0 bg-cover bg-center transition-opacity duration-1000"
          style={{ 
            backgroundImage: "url('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop')",
            filter: "brightness(0.4) contrast(1.1)" 
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-[#2d1b4e]/95 via-transparent to-[#1a0b2e]/80" />
      </div>

      {/* Hero Welcome Text */}
      <div className="absolute left-10 md:left-24 top-1/2 -translate-y-1/2 z-10 hidden lg:block max-w-xl pointer-events-none">
        <h1 className="text-8xl font-bold text-white mb-6 drop-shadow-2xl">Welcome</h1>
        <p className="text-2xl text-white/50 font-light tracking-widest italic">
          Have a great journey ahead...
        </p>
      </div>

      {/* Perfectly Spaced Login Card - Comparison Fixes */}
      <section className="relative z-20 w-full max-w-[580px] mx-6 md:mr-20 lg:mr-32 animate-in fade-in zoom-in duration-1000">
        <div className="bg-white/[0.02] backdrop-blur-[60px] border border-white/10 rounded-[3.5rem] px-16 py-20 md:px-24 md:py-32 shadow-[0_50px_100px_rgba(0,0,0,0.8)]">
          
          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-y-12">
            
            {/* USERNAME SECTION */}
            <div className="grid gap-5 mt-10">
              <label className="text-[13px] font-bold text-white/70 ml-2 tracking-[0.25em] uppercase">
                Username
              </label>
              <input
                type="text"
                value={accessKey}
                onChange={(e) => { setAccessKey(e.target.value); setError(''); }}
                placeholder="John Doe"
                className="w-full h-16 bg-white/[0.07] border border-white/10 rounded-full px-10 text-white placeholder-white/15 focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:bg-white/[0.12] transition-all text-lg shadow-inner box-border"
              />
            </div>

            {/* PASSWORD SECTION */}
            <div className="grid gap-5">
              <label className="text-[13px] font-bold text-white/70 ml-2 tracking-[0.25em] uppercase">
                Password
              </label>
              <div className="relative w-full">
                <input
                  type={showSecret ? 'text' : 'password'}
                  value={secretKey}
                  onChange={(e) => { setSecretKey(e.target.value); setError(''); }}
                  placeholder="••••••••"
                  className="w-full h-16 bg-white/[0.07] border border-white/10 rounded-full px-10 pr-16 text-white placeholder-white/15 focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:bg-white/[0.12] transition-all text-lg shadow-inner box-border"
                />
                <button
                  type="button"
                  onClick={() => setShowSecret(!showSecret)}
                  className="absolute right-8 top-1/2 -translate-y-1/2 text-white/20 hover:text-white transition-colors"
                >
                  {showSecret ? <EyeOff size={22} /> : <Eye size={22} />}
                </button>
              </div>
            </div>

            {/* CHECKBOX & ERROR */}
            <div className="grid gap-6">
               <div className="flex items-center gap-4 ml-2 group cursor-pointer w-fit">
                  <input 
                    type="checkbox" 
                    id="remember" 
                    className="w-5 h-5 rounded bg-white/10 border-white/20 accent-purple-600 cursor-pointer" 
                  />
                  <label htmlFor="remember" className="text-sm text-white/40 cursor-pointer select-none group-hover:text-white/70 transition-colors">
                    Remember me
                  </label>
               </div>
               
               {error && (
                <div className="text-red-400 text-xs text-center font-bold py-4 px-10 bg-red-500/10 rounded-full border border-red-500/20">
                  {error}
                </div>
              )}
            </div>

            {/* SIGN IN BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-16 flex items-center justify-center rounded-full bg-gradient-to-r from-[#5a2ab3] via-[#8e52f5] to-[#5a2ab3] bg-[length:200%_auto] hover:bg-right font-black text-white tracking-[0.4em] text-sm shadow-2xl hover:scale-[1.02] active:scale-[0.98] transition-all duration-500 disabled:opacity-50 uppercase"
            >
              {loading ? <Loader2 className="animate-spin" size={26} /> : 'SIGN IN'}
            </button>

            {/* BOTTOM NAV */}
            <div className="grid gap-5 justify-items-center pt-6">
              <p className="text-sm text-white/30 tracking-wide">
                Don't have an account? <span className="text-white font-black cursor-pointer hover:underline underline-offset-8">Sign Up</span>
              </p>
              <button type="button" className="text-[11px] text-white/20 hover:text-white/50 transition-colors uppercase tracking-[0.3em] font-bold">
                Forgot Password?
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Glow Effects */}
      <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-purple-600/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-5%] left-[-5%] w-[400px] h-[400px] bg-indigo-600/5 blur-[100px] rounded-full pointer-events-none" />
    </main>
  );
}