import React, { ReactNode } from 'react';
import { useAuth } from '@/lib/auth';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Home, Bell, Settings } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';

type TabType = 'staff' | 'my' | 'seek';

interface UsrJobLayoutProps {
  activeTab: TabType;
  children: ReactNode;
  onRefresh?: () => void;
}

export default function UsrJobLayout({ activeTab, children, onRefresh }: UsrJobLayoutProps) {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();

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

  const handleTabClick = (tab: TabType) => {
    const urls = {
      staff: '/usr/job-staff',
      my: '/usr/job-my',
      seek: '/usr/job-seek'
    };
    if (tab === activeTab) {
      if (onRefresh) {
        onRefresh();
      }
    } else {
      setLocation(urls[tab]);
    }
  };

  const handleLogout = () => {
    logout();
  };

  const handleProfile = () => {
    setLocation('/usr/profile');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b shadow-sm sticky top-0 z-10">
        <div className="px-4 h-16 flex items-center justify-between">
          <button 
            onClick={() => setLocation('/usr/dashboard')}
            className="bg-blue-600 text-white p-1.5 rounded-full hover:bg-blue-700"
          >
            <Home size={20} />
          </button>

          <div className="flex items-center gap-2">
            <Button
              onClick={() => handleTabClick('staff')}
              variant="outline"
              size="sm"
              className={`text-sm ${activeTab === 'staff' ? 'bg-blue-50 border-blue-300' : ''}`}
            >
              구인정보
            </Button>
            <Button
              onClick={() => handleTabClick('my')}
              variant="outline"
              size="sm"
              className={`text-sm ${activeTab === 'my' ? 'bg-blue-50 border-blue-300' : ''}`}
            >
              나의모누
            </Button>
            <Button
              onClick={() => handleTabClick('seek')}
              variant="outline"
              size="sm"
              className={`text-sm ${activeTab === 'seek' ? 'bg-blue-50 border-blue-300' : ''}`}
            >
              구직정보
            </Button>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-sm font-medium text-slate-900">{user.mb_name}</div>
            </div>
            <Button variant="ghost" size="icon" data-testid="button-notification">
              <Bell className="h-5 w-5 text-slate-500" />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" data-testid="button-settings">
                  <Settings className="h-5 w-5 text-slate-500" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={handleProfile} data-testid="menu-profile">
                  프로필
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  data-testid="menu-logout"
                  className="text-red-600 focus:text-red-600"
                >
                  로그아웃
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <main className="flex-1 px-4 py-8">
        {children}
      </main>
    </div>
  );
}
