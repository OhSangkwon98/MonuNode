import React, { useState } from 'react';
import { useAuth } from '@/lib/auth';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { LayoutDashboard, LogOut, Code, Users, Activity, Settings, Briefcase, Building2, ChevronDown, Mail } from 'lucide-react';

export default function SettingsLogs() {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const [isSystemSettingsOpen, setIsSystemSettingsOpen] = useState(true);

  if (!user || (user.mb_type !== 'A' && user.mb_type !== 'J' && user.mb_type !== 'H')) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-destructive mb-2">접근 권한이 없습니다</h1>
          <Button onClick={() => setLocation('/adm/login')}>로그인 페이지로 이동</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b h-16 flex items-center px-6 justify-between sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <div className="bg-slate-900 text-white p-1.5 rounded">
            <LayoutDashboard size={20} />
          </div>
          <h1 className="font-bold text-lg text-slate-900">한국어 관리자 시스템</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right hidden md:block">
            <div className="text-sm font-medium">{user.mb_name}</div>
          </div>
          <Button variant="outline" size="sm" onClick={logout} className="text-destructive hover:text-destructive">
            <LogOut className="w-4 h-4 mr-2" />
            로그아웃
          </Button>
        </div>
      </header>

      <div className="flex flex-1">
        <aside className="w-64 bg-white border-r hidden md:block">
          <nav className="p-4 space-y-1">
            <Button variant={location === '/adm/dashboard' ? 'secondary' : 'ghost'} className="w-full justify-start" onClick={() => setLocation('/adm/dashboard')}>
              <LayoutDashboard className="mr-2 h-4 w-4" />
              대시보드
            </Button>
            <Button variant={location === '/adm/link-member' ? 'secondary' : 'ghost'} className="w-full justify-start" onClick={() => setLocation('/adm/link-member')}>
              <Users className="mr-2 h-4 w-4" />
              회원 관리
            </Button>
            <Button variant={location === '/adm/link-monu' ? 'secondary' : 'ghost'} className="w-full justify-start" onClick={() => setLocation('/adm/link-monu')}>
              <Briefcase className="mr-2 h-4 w-4" />
              모누 인력
            </Button>
            <Button variant={location === '/adm/link-branch' ? 'secondary' : 'ghost'} className="w-full justify-start" onClick={() => setLocation('/adm/link-branch')}>
              <Building2 className="mr-2 h-4 w-4" />
              모누 타인력
            </Button>
            
            {/* 시스템 설정 */}
            <Collapsible open={isSystemSettingsOpen} onOpenChange={setIsSystemSettingsOpen}>
              <CollapsibleTrigger asChild>
                <Button 
                  variant={location.startsWith('/adm/settings') ? 'secondary' : 'ghost'}
                  className="w-full justify-between"
                  onDoubleClick={(e) => {
                    e.preventDefault();
                    setIsSystemSettingsOpen(!isSystemSettingsOpen);
                  }}
                >
                  <div className="flex items-center">
                    <Settings className="mr-2 h-4 w-4" />
                    시스템 설정
                  </div>
                  <ChevronDown 
                    className={`h-4 w-4 transition-transform ${isSystemSettingsOpen ? 'rotate-180' : ''}`}
                  />
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="space-y-1 pl-4 mt-1">
                <Button 
                  variant={location === '/adm/settings/code' ? 'secondary' : 'ghost'} 
                  className="w-full justify-start pl-4 text-sm" 
                  onClick={() => setLocation('/adm/settings/code')}
                >
                  <Code className="mr-2 h-4 w-4" />
                  코드관리
                </Button>
                <Button 
                  variant={location === '/adm/settings/menu' ? 'secondary' : 'ghost'} 
                  className="w-full justify-start pl-4 text-sm" 
                  onClick={() => setLocation('/adm/settings/menu')}
                >
                  <Settings className="mr-2 h-4 w-4" />
                  메뉴관리
                </Button>
                <Button 
                  variant={location === '/adm/settings/environment' ? 'secondary' : 'ghost'} 
                  className="w-full justify-start pl-4 text-sm" 
                  onClick={() => setLocation('/adm/settings/environment')}
                >
                  <Settings className="mr-2 h-4 w-4" />
                  환경 설정
                </Button>
                <Button 
                  variant={location === '/adm/settings/permissions' ? 'secondary' : 'ghost'} 
                  className="w-full justify-start pl-4 text-sm" 
                  onClick={() => setLocation('/adm/settings/permissions')}
                >
                  <Settings className="mr-2 h-4 w-4" />
                  권한 관리
                </Button>
                <Button 
                  variant={location === '/adm/settings/logs' ? 'secondary' : 'ghost'} 
                  className="w-full justify-start pl-4 text-sm" 
                  onClick={() => setLocation('/adm/settings/logs')}
                >
                  <Activity className="mr-2 h-4 w-4" />
                  로그 기록
                </Button>
                <Button 
                  variant={location === '/adm/settings/sms' ? 'secondary' : 'ghost'} 
                  className="w-full justify-start pl-4 text-sm" 
                  onClick={() => setLocation('/adm/settings/sms')}
                >
                  <Mail className="mr-2 h-4 w-4" />
                  SMS 설정
                </Button>
              </CollapsibleContent>
            </Collapsible>
          </nav>
        </aside>

        <main className="flex-1 p-6 overflow-auto">
          <div className="mb-6">
            <h2 className="text-2xl font-bold tracking-tight">로그 기록</h2>
            <p className="text-muted-foreground">시스템 활동 기록을 확인합니다.</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>시스템 로그</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] flex items-center justify-center border-2 border-dashed rounded-md bg-slate-50 text-muted-foreground">
                로그 기록 기능은 추후에 추가됩니다.
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
