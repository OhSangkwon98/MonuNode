import React from 'react';
import { useAuth } from '@/lib/auth';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Briefcase } from 'lucide-react';
import UsrJobLayout from './components/usr-job-layout';

export default function UsrJobList() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  // Protect route
  if (!user || (user.mb_type !== 'U' && user.mb_type !== 'H')) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-destructive mb-2">로그인이 필요합니다</h1>
          <Button onClick={() => setLocation('/usr/login')}>로그인 페이지로 이동</Button>
        </div>
      </div>
    );
  }

  return (
    <UsrJobLayout activeTab="staff">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Briefcase size={28} className="text-blue-600" />
          <h1 className="text-2xl font-bold text-slate-900">모누</h1>
        </div>
        <div className="bg-white p-8 rounded-lg shadow-sm text-center text-slate-500">
          <p>준비 중인 페이지입니다.</p>
        </div>
      </div>
    </UsrJobLayout>
  );
}
