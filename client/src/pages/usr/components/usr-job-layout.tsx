import React, { ReactNode, useState } from 'react';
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
type MenuLevel = 'main' | 'profile' | 'profile2';

interface UsrJobLayoutProps {
  activeTab: TabType;
  children: ReactNode;
  onRefresh?: () => void;
}

export default function UsrJobLayout({ activeTab, children, onRefresh }: UsrJobLayoutProps) {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();
  const [menuLevel, setMenuLevel] = useState<MenuLevel>('main');
  const [isMenuOpen, setIsMenuOpen] = useState(false);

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

  const handleProfileClick = (profileType: string) => {
    console.log(`Profile selected: ${profileType}`);
    // 프로필 선택 시 처리 로직 추가
    setMenuLevel('main');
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
            <DropdownMenu onOpenChange={(open) => {
              setIsMenuOpen(open);
              if (!open) {
                setMenuLevel('main');
              }
            }}>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" data-testid="button-settings">
                  <Settings className="h-5 w-5 text-slate-500" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {/* 1단계: 메인 메뉴 */}
                <DropdownMenuItem
                  onSelect={(e) => {
                    e.preventDefault();
                    setMenuLevel('profile');
                  }}
                  data-testid="menu-profile"
                  className="cursor-pointer"
                >
                  <span>프로필</span>
                  {menuLevel !== 'main' && <span className="ml-auto text-xs text-slate-400">→</span>}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  data-testid="menu-logout"
                  className="text-red-600 focus:text-red-600 cursor-pointer"
                >
                  로그아웃
                </DropdownMenuItem>

                {/* 2단계: 프로필 메뉴 영역 */}
                {menuLevel !== 'main' && (
                  <>
                    <DropdownMenuSeparator />
                    <div className="px-2 py-1 text-xs text-slate-500 font-semibold">프로필</div>
                    <DropdownMenuItem
                      onSelect={(e) => {
                        e.preventDefault();
                        setMenuLevel('main');
                      }}
                      data-testid="menu-back"
                      className="cursor-pointer text-xs"
                    >
                      <span>← 뒤로</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={(e) => {
                        e.preventDefault();
                        handleProfileClick('profile1');
                      }}
                      data-testid="menu-profile1"
                      className="cursor-pointer"
                    >
                      프로필1
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={(e) => {
                        e.preventDefault();
                        setMenuLevel('profile2');
                      }}
                      data-testid="menu-profile2"
                      className="cursor-pointer"
                    >
                      <span>프로필2</span>
                      <span className="ml-auto text-xs text-slate-400">→</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={(e) => {
                        e.preventDefault();
                        handleProfileClick('profile3');
                      }}
                      data-testid="menu-profile3"
                      className="cursor-pointer"
                    >
                      프로필3
                    </DropdownMenuItem>
                  </>
                )}

                {/* 3단계: 프로필2 메뉴 영역 */}
                {menuLevel === 'profile2' && (
                  <>
                    <DropdownMenuSeparator />
                    <div className="px-2 py-1 text-xs text-slate-500 font-semibold">프로필2</div>
                    <DropdownMenuItem
                      onSelect={(e) => {
                        e.preventDefault();
                        setMenuLevel('profile');
                      }}
                      data-testid="menu-back2"
                      className="cursor-pointer text-xs"
                    >
                      <span>← 뒤로</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={(e) => {
                        e.preventDefault();
                        handleProfileClick('profile21');
                      }}
                      data-testid="menu-profile21"
                      className="cursor-pointer"
                    >
                      프로필21
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={(e) => {
                        e.preventDefault();
                        handleProfileClick('profile22');
                      }}
                      data-testid="menu-profile22"
                      className="cursor-pointer"
                    >
                      프로필22
                    </DropdownMenuItem>
                  </>
                )}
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
