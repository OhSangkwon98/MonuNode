import React, { ReactNode, useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Home, Bell, Settings, ChevronRight } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

type TabType = 'staff' | 'my' | 'seek' | 'create';
type MenuLevel = 'main' | 'profile' | 'profile1' | 'profile2' | 'profile3';

interface UsrJobLayoutProps {
  activeTab: TabType;
  children: ReactNode;
  onRefresh?: () => void;
}

export default function UsrJobLayout({ activeTab, children, onRefresh }: UsrJobLayoutProps) {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const [menuLevel, setMenuLevel] = useState<MenuLevel>('main');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);

  useEffect(() => {
    if (user?.idx) {
      fetch(`/api/notifications/${user.idx}/unread-count`)
        .then(res => res.json())
        .then(data => setNotificationCount(data.count || 0))
        .catch(err => console.error('Failed to fetch unread count:', err));
    }
  }, [user?.idx]);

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
      seek: '/usr/job-seek',
      create: '/usr/job-staff-create'
    };
    if (tab === activeTab && onRefresh) {
      onRefresh();
    }
    if (tab === 'create' && onRefresh) {
      onRefresh();
    }
    setLocation(urls[tab]);
  };

  const handleLogout = () => {
    logout();
  };

  const handleProfileClick = (profileType: string) => {
    console.log(`Profile selected: ${profileType}`);
    // 프로필 선택 시 처리 로직 추가
    // 메뉴 닫히기는 onOpenChange에서 처리됨
  };

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      <header className="bg-white border-b shadow-sm z-10">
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
            <Button
              onClick={() => handleTabClick('create')}
              variant="outline"
              size="sm"
              className={`text-sm ${activeTab === 'create' ? 'bg-blue-50 border-blue-300' : ''}`}
            >
              구인등록
            </Button>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-sm font-medium text-slate-900">{user.mb_name}</div>
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              data-testid="button-notification" 
              className="relative"
              onClick={() => setLocation('/usr/notifications')}
            >
              <Bell className="h-5 w-5 text-slate-500" />
              {notificationCount > 0 && (
                <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs bg-red-500 hover:bg-red-600">
                  {notificationCount > 9 ? '9+' : notificationCount}
                </Badge>
              )}
            </Button>
            <DropdownMenu open={dropdownOpen} onOpenChange={(open) => {
              setDropdownOpen(open);
              if (!open) {
                setMenuLevel('main');
              }
            }}>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" data-testid="button-settings">
                  <Settings className="h-5 w-5 text-slate-500" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="flex gap-0 bg-transparent border-0 shadow-none p-0 w-auto items-start">
                {/* 3단계: 프로필 서브메뉴 (가장 왼쪽) */}
                <div 
                  className="flex flex-col bg-white border border-slate-300 rounded-md px-0" 
                  style={{ 
                    width: '120px',
                    marginTop: menuLevel === 'profile1' ? '0px' : menuLevel === 'profile2' ? '32px' : '64px',
                    visibility: (menuLevel === 'profile1' || menuLevel === 'profile2' || menuLevel === 'profile3') ? 'visible' : 'hidden'
                  }}
                >
                  <button
                    onClick={() => {
                      handleProfileClick('profile21');
                      setMenuLevel('main');
                      setDropdownOpen(false);
                    }}
                    data-testid="menu-profile21"
                    className="w-full text-left px-4 py-1.5 hover:bg-slate-50 rounded-none cursor-pointer text-sm transition-colors whitespace-nowrap"
                  >
                    프로필21
                  </button>
                  <button
                    onClick={() => {
                      handleProfileClick('profile22');
                      setMenuLevel('main');
                      setDropdownOpen(false);
                    }}
                    data-testid="menu-profile22"
                    className="w-full text-left px-4 py-1.5 hover:bg-slate-50 rounded-none cursor-pointer text-sm transition-colors whitespace-nowrap"
                  >
                    프로필22
                  </button>
                </div>

                {/* 2단계: 프로필 메뉴 (중간) */}
                {menuLevel !== 'main' && (
                  <div className="flex flex-col bg-white border border-slate-300 rounded-md px-0" style={{ width: '120px' }}>
                    <button
                      onClick={() => setMenuLevel('profile1')}
                      data-testid="menu-profile1"
                      className="w-full text-left px-4 py-1.5 hover:bg-slate-50 rounded-none cursor-pointer text-sm flex items-center justify-between transition-colors whitespace-nowrap"
                    >
                      <span>프로필1</span>
                      <ChevronRight size={14} className="text-slate-400 ml-2" />
                    </button>
                    <button
                      onClick={() => setMenuLevel('profile2')}
                      data-testid="menu-profile2"
                      className="w-full text-left px-4 py-1.5 hover:bg-slate-50 rounded-none cursor-pointer text-sm flex items-center justify-between transition-colors whitespace-nowrap"
                    >
                      <span>프로필2</span>
                      <ChevronRight size={14} className="text-slate-400 ml-2" />
                    </button>
                    <button
                      onClick={() => setMenuLevel('profile3')}
                      data-testid="menu-profile3"
                      className="w-full text-left px-4 py-1.5 hover:bg-slate-50 rounded-none cursor-pointer text-sm flex items-center justify-between transition-colors whitespace-nowrap"
                    >
                      <span>프로필3</span>
                      <ChevronRight size={14} className="text-slate-400 ml-2" />
                    </button>
                  </div>
                )}

                {/* 1단계: 메인 메뉴 (가장 오른쪽) */}
                <div className="flex flex-col bg-white border border-slate-300 rounded-md px-0" style={{ width: '120px' }}>
                  <button
                    onClick={() => setMenuLevel('profile')}
                    data-testid="menu-profile"
                    className="w-full text-left px-4 py-1.5 hover:bg-slate-50 rounded-none cursor-pointer text-sm font-medium flex items-center justify-between transition-colors whitespace-nowrap"
                  >
                    <span>프로필</span>
                    <ChevronRight size={14} className="text-slate-400 ml-2" />
                  </button>
                  <button
                    onClick={() => {
                      setLocation('/usr/notifications');
                      setDropdownOpen(false);
                    }}
                    data-testid="menu-notifications"
                    className="w-full text-left px-4 py-1.5 hover:bg-slate-50 rounded-none cursor-pointer text-sm transition-colors whitespace-nowrap flex items-center justify-between"
                  >
                    <span>알림정보</span>
                    {notificationCount > 0 && (
                      <Badge className="ml-2 h-5 min-w-[20px] px-1 flex items-center justify-center text-[10px] bg-red-500 hover:bg-red-600 border-none text-white">
                        {notificationCount > 99 ? '99+' : notificationCount}
                      </Badge>
                    )}
                  </button>
                  <button
                    onClick={() => {
                      setLocation('/usr/profile');
                      setDropdownOpen(false);
                    }}
                    data-testid="menu-personal-info"
                    className="w-full text-left px-4 py-1.5 hover:bg-slate-50 rounded-none cursor-pointer text-sm transition-colors whitespace-nowrap"
                  >
                    개인정보
                  </button>
                  <div className="border-t border-slate-200" />
                  <button
                    onClick={handleLogout}
                    data-testid="menu-logout"
                    className="w-full text-left px-4 py-1.5 hover:bg-red-50 text-red-600 rounded-none cursor-pointer text-sm transition-colors whitespace-nowrap"
                  >
                    로그아웃
                  </button>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto">
        <div className="px-4 py-8 max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
