import React from 'react';
import { useAuth } from '@/lib/auth';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { 
  Home, 
  Bell,
  Settings,
  Briefcase
} from 'lucide-react';

export default function UsrJobSeek() {
  const { user, logout } = useAuth();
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
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top Navigation */}
      <header className="bg-white border-b shadow-sm sticky top-0 z-10">
        <div className="px-4 h-16 flex items-center justify-between">
          {/* Left: Home Icon */}
          <button 
            onClick={() => setLocation('/usr/dashboard')}
            className="bg-blue-600 text-white p-1.5 rounded-full hover:bg-blue-700"
          >
            <Home size={20} />
          </button>

          {/* Center: Navigation */}
          <div className="flex items-center gap-2">
            <Button
              onClick={() => setLocation('/usr/job-staff')}
              variant="outline"
              size="sm"
              className="text-sm"
            >
              구인정보
            </Button>
            <Button
              onClick={() => setLocation('/usr/job-my')}
              variant="outline"
              size="sm"
              className="text-sm"
            >
              나의모누
            </Button>
            <Button
              onClick={() => setLocation('/usr/job-seek')}
              variant="outline"
              size="sm"
              className="text-sm bg-blue-50 border-blue-300"
            >
              구직정보
            </Button>
          </div>

          {/* Right: User Info & Icons */}
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-sm font-medium text-slate-900">{user.mb_name}</div>
            </div>
            <Button variant="ghost" size="icon">
              <Bell className="h-5 w-5 text-slate-500" />
            </Button>
            <Button variant="ghost" size="icon">
              <Settings className="h-5 w-5 text-slate-500" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-8">
            <Briefcase size={28} className="text-blue-600" />
            <h1 className="text-2xl font-bold text-slate-900">구직정보</h1>
          </div>
          <div className="bg-white p-8 rounded-lg shadow-sm text-center text-slate-500">
            <p>준비 중인 페이지입니다.</p>
          </div>
        </div>
      </main>
    </div>
  );
}
