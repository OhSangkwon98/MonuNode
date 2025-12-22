import React, { useState } from 'react';
import { useAuth } from '@/lib/auth';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { getRoleName } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { 
  LayoutDashboard, 
  Users, 
  Settings, 
  LogOut, 
  TrendingUp, 
  AlertCircle,
  Activity,
  Code,
  Briefcase,
  Building2,
  ChevronDown,
  Mail
} from 'lucide-react';

export default function AdmDashboard() {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const [isSystemSettingsOpen, setIsSystemSettingsOpen] = useState(false);

  // Protect route
  if (!user || (user.mb_type !== 'A' && user.mb_type !== 'J' && user.mb_type !== 'H')) {
    // In a real app, we'd redirect or show 403
    // For mockup, we'll just show a message if somehow accessed directly
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-destructive mb-2">접근 권한이 없습니다</h1>
          <Button onClick={() => setLocation('/adm/login')}>로그인 페이지로 이동</Button>
        </div>
      </div>
    );
  }

  const roleName = getRoleName(user.mb_type);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Navigation */}
      <header className="bg-white border-b h-16 flex items-center px-6 justify-between sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <div className="bg-slate-900 text-white p-1.5 rounded">
            <LayoutDashboard size={20} />
          </div>
          <h1 className="font-bold text-lg text-slate-900">한국어 관리자 시스템</h1>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="text-right hidden md:block">
            <div className="text-sm font-medium">{user.mb_name} ({user.mb_nick})</div>
            <div className="text-xs text-muted-foreground">{roleName}</div>
          </div>
          <Button variant="outline" size="sm" onClick={logout} className="text-destructive hover:text-destructive">
            <LogOut className="w-4 h-4 mr-2" />
            로그아웃
          </Button>
        </div>

      </header>

      <div className="flex flex-1">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r hidden md:block">
          <nav className="p-4 space-y-1">
            <Button variant={location === '/adm/dashboard' ? 'secondary' : 'ghost'} className="w-full justify-start">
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

        {/* Main Content */}
        <main className="flex-1 p-6 overflow-auto">
          <div className="mb-6">
            <h2 className="text-2xl font-bold tracking-tight">관리자 대시보드</h2>
            <p className="text-muted-foreground">전체 시스템 현황을 한눈에 확인하세요.</p>
          </div>

          {/* Stats Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">총 회원수</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">1,234명</div>
                <p className="text-xs text-muted-foreground">+12% (지난달 대비)</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">오늘 가입</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">+23명</div>
                <p className="text-xs text-muted-foreground">실시간 집계 중</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">시스템 상태</CardTitle>
                <Activity className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">정상</div>
                <p className="text-xs text-muted-foreground">모든 서비스 가동 중</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">처리 대기</CardTitle>
                <AlertCircle className="h-4 w-4 text-orange-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">5건</div>
                <p className="text-xs text-muted-foreground">승인 요청 대기 중</p>
              </CardContent>
            </Card>
          </div>

          {/* Content Area Mockup */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card className="col-span-4">
              <CardHeader>
                <CardTitle>최근 접속 현황</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[200px] flex items-center justify-center border-2 border-dashed rounded-md bg-slate-50 text-muted-foreground">
                  차트 영역 (Recharts 연동 가능)
                </div>
              </CardContent>
            </Card>
            <Card className="col-span-3">
              <CardHeader>
                <CardTitle>최근 활동 로그</CardTitle>
                <CardDescription>시스템 주요 활동 내역입니다.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="flex items-center">
                      <div className="ml-4 space-y-1">
                        <p className="text-sm font-medium leading-none">사용자 로그인</p>
                        <p className="text-sm text-muted-foreground">
                          user0{i}님이 로그인했습니다.
                        </p>
                      </div>
                      <div className="ml-auto font-medium text-xs text-muted-foreground">
                        {i}분 전
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
