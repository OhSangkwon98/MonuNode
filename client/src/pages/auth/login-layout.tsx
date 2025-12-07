import React from 'react';

interface LoginLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
  type: 'admin' | 'user';
}

export default function LoginLayout({ children, title, subtitle, type }: LoginLayoutProps) {
  return (
    <div className="min-h-screen w-full flex">
      {/* Left Side - Visual/Brand */}
      <div className={`hidden lg:flex w-1/2 relative overflow-hidden ${type === 'admin' ? 'bg-slate-900' : 'bg-blue-600'}`}>
        <div className="absolute inset-0 bg-black/20 z-10" />
        
        {/* Background Pattern or Image */}
        <div className="absolute inset-0 opacity-30">
           <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
             <path d="M0 0 L100 0 L100 100 L0 100 Z" fill="url(#grad)" />
             <defs>
               <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
                 <stop offset="0%" stopColor="white" stopOpacity="0.1" />
                 <stop offset="100%" stopColor="white" stopOpacity="0" />
               </linearGradient>
             </defs>
           </svg>
        </div>

        <div className="relative z-20 flex flex-col justify-center px-12 text-white">
          <h1 className="text-4xl font-bold mb-6 font-sans tracking-tight">
            {type === 'admin' ? '한국어 관리자 시스템' : '회원 전용 서비스'}
          </h1>
          <p className="text-lg text-white/80 leading-relaxed max-w-md">
            {type === 'admin' 
              ? '안전하고 효율적인 시스템 관리를 위한 통합 관리자 대시보드입니다. 인가된 관리자만 접근 가능합니다.'
              : '회원님을 위한 맞춤형 서비스를 제공합니다. 편리한 서비스 이용을 위해 로그인해주세요.'
            }
          </p>
        </div>
        
        {/* Footer Copyright on left side */}
        <div className="absolute bottom-8 left-12 text-white/40 text-sm z-20">
          © 2025 Korean Management System. All rights reserved.
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center bg-background p-8">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center lg:text-left">
            <h2 className="text-3xl font-bold tracking-tight text-foreground font-sans">
              {title}
            </h2>
            <p className="mt-2 text-muted-foreground">
              {subtitle}
            </p>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
