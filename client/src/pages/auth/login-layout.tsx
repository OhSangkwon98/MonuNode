import React from 'react';

interface LoginLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
  type: 'admin' | 'user';
}

export default function LoginLayout({ children, title, subtitle, type }: LoginLayoutProps) {
  return (
    <div className="min-h-screen w-full flex flex-col">
      {/* Form Section */}
      <div className="flex-1 flex items-center justify-center bg-background p-8">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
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

      {/* Footer Copyright */}
      <div className="py-4 px-8 text-center text-muted-foreground text-xs">
        © 2025 Korean Management System. All rights reserved.
      </div>
    </div>
  );
}
