import React from 'react';
import { useAuth } from '@/lib/auth';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { getRoleName } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  Home, 
  User, 
  CreditCard, 
  LogOut, 
  Bell,
  FileText,
  Briefcase
} from 'lucide-react';

export default function UsrDashboard() {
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

  const roleName = getRoleName(user.mb_type);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top Navigation */}
      <header className="bg-white border-b shadow-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-full">
              <Home size={20} />
            </div>
            <h1 className="font-bold text-lg text-slate-900">회원 서비스</h1>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-right hidden md:block">
              <div className="text-sm font-medium text-slate-900">{user.mb_name}님</div>
              <div className="text-xs text-blue-600 font-medium">Level {user.mb_level}</div>
            </div>
            <Button variant="ghost" size="icon">
              <Bell className="h-5 w-5 text-slate-500" />
            </Button>
            <Button variant="outline" size="sm" onClick={logout}>
              로그아웃
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8 w-full flex-1">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-900">안녕하세요, {user.mb_nick}님!</h2>
          <p className="text-slate-500">오늘도 즐거운 하루 되세요.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Profile Card */}
          <Card className="md:col-span-1 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">내 정보</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center py-4">
                <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mb-4 text-blue-600 text-2xl font-bold">
                  {user.mb_name[0]}
                </div>
                <h3 className="font-bold text-lg">{user.mb_name}</h3>
                <p className="text-sm text-muted-foreground mb-4">ID: {user.mb_id}</p>
                <div className="w-full space-y-2 text-sm">
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">회원유형</span>
                    <span className="font-medium">{roleName}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">가입일</span>
                    <span className="font-medium">
                      {new Date(user.mb_datetime).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">레벨</span>
                    <span className="font-medium">{user.mb_level}</span>
                  </div>
                </div>
                <Button className="w-full mt-6 bg-blue-600 hover:bg-blue-700" variant="default">
                  <User className="w-4 h-4 mr-2" /> 정보 수정
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions & Notices */}
          <div className="md:col-span-2 space-y-6">
            {/* Quick Actions */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <Button variant="outline" className="h-24 flex flex-col gap-2 bg-white hover:bg-blue-50 hover:border-blue-200 hover:text-blue-700 border-dashed">
                <CreditCard className="w-6 h-6" />
                <span>결제 내역</span>
              </Button>
              <Button variant="outline" className="h-24 flex flex-col gap-2 bg-white hover:bg-blue-50 hover:border-blue-200 hover:text-blue-700 border-dashed">
                <FileText className="w-6 h-6" />
                <span>증명서 발급</span>
              </Button>
              <Button variant="outline" className="h-24 flex flex-col gap-2 bg-white hover:bg-blue-50 hover:border-blue-200 hover:text-blue-700 border-dashed">
                <Bell className="w-6 h-6" />
                <span>알림함</span>
              </Button>
              <Button variant="outline" className="h-24 flex flex-col gap-2 bg-white hover:bg-blue-50 hover:border-blue-200 hover:text-blue-700 border-dashed">
                <User className="w-6 h-6" />
                <span>1:1 문의</span>
              </Button>
              <Button variant="outline" onClick={() => setLocation('/usr/joblist')} className="h-24 flex flex-col gap-2 bg-white hover:bg-blue-50 hover:border-blue-200 hover:text-blue-700 border-dashed">
                <Briefcase className="w-6 h-6" />
                <span>모누</span>
              </Button>
            </div>

            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">공지사항</CardTitle>
                <CardDescription>최신 소식을 확인하세요.</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <li key={i} className="flex items-start justify-between border-b pb-3 last:border-0 last:pb-0">
                      <div>
                        <span className="inline-block px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded font-medium mr-2">공지</span>
                        <span className="text-sm hover:underline cursor-pointer text-slate-700">서비스 점검 안내 ({i}월)</span>
                      </div>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">2025.03.0{i}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
