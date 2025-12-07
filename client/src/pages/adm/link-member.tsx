import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { 
  LayoutDashboard,
  LogOut, 
  Code,
  Users,
  Activity,
  Settings
} from 'lucide-react';

interface MemberData {
  idx?: number;
  mb_id: string;
  mb_name: string;
  mb_personid: string;
  mb_hp: string;
  mb_addr1: string;
  mb_addr2: string;
  mb_datetime: string;
  mb_bankno: string;
  mb_bankuser: string;
  mb_appr: string;
  mb_level: string | number;
  mb_wrkcnt: number;
}

export default function AdmLinkMember() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [members, setMembers] = useState<MemberData[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user && (user.mb_type === 'A' || user.mb_type === 'J')) {
      loadMembers();
    }
  }, []);

  const loadMembers = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/members');
      if (res.ok) {
        const data = await res.json();
        setMembers(data);
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "오류",
        description: "회원을 불러오는 중 오류가 발생했습니다."
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!user || (user.mb_type !== 'A' && user.mb_type !== 'J')) {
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
            <Button variant="ghost" className="w-full justify-start" onClick={() => setLocation('/adm/dashboard')}>
              <LayoutDashboard className="mr-2 h-4 w-4" />
              대시보드
            </Button>
            <Button variant="secondary" className="w-full justify-start" onClick={() => {
              loadMembers();
            }}>
              <Users className="mr-2 h-4 w-4" />
              회원 관리
            </Button>
            <Button variant="ghost" className="w-full justify-start" onClick={() => setLocation('/adm/link_code')}>
              <Code className="mr-2 h-4 w-4" />
              코드 관리
            </Button>
            <Button variant="ghost" className="w-full justify-start">
              <Activity className="mr-2 h-4 w-4" />
              로그 기록
            </Button>
            <Button variant="ghost" className="w-full justify-start">
              <Settings className="mr-2 h-4 w-4" />
              시스템 설정
            </Button>
          </nav>
        </aside>

        <main className="flex-1 p-6 overflow-auto">
          <Card>
            <CardHeader>
              <CardTitle>회원 관리</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b bg-slate-50">
                    <tr>
                      <th className="text-left p-2 font-bold">아이디</th>
                      <th className="text-left p-2 font-bold">이름</th>
                      <th className="text-left p-2 font-bold">주민번호</th>
                      <th className="text-left p-2 font-bold">휴대폰</th>
                      <th className="text-left p-2 font-bold">주소</th>
                      <th className="text-left p-2 font-bold">가입일시</th>
                      <th className="text-left p-2 font-bold">은행</th>
                      <th className="text-center p-2 font-bold">상태</th>
                      <th className="text-center p-2 font-bold">등급</th>
                      <th className="text-center p-2 font-bold">출역횟수</th>
                    </tr>
                  </thead>
                  <tbody>
                    {members.length === 0 ? (
                      <tr>
                        <td colSpan={10} className="text-center p-4 text-muted-foreground">
                          회원이 없습니다.
                        </td>
                      </tr>
                    ) : (
                      members.map((member, index) => (
                        <tr key={index} className="border-b hover:bg-slate-50">
                          <td className="p-2">{member.mb_id}</td>
                          <td className="p-2">{member.mb_name}</td>
                          <td className="p-2">{member.mb_personid}</td>
                          <td className="p-2">{member.mb_hp}</td>
                          <td className="p-2">{`${member.mb_addr1} ${member.mb_addr2}`.trim()}</td>
                          <td className="p-2">{new Date(member.mb_datetime).toLocaleString('ko-KR')}</td>
                          <td className="p-2">{`${member.mb_bankno} (${member.mb_bankuser})`}</td>
                          <td className="p-2 text-center">
                            {member.mb_appr === 'Y' ? '승인' : member.mb_appr === 'N' ? '대기' : member.mb_appr === 'S' ? '중지' : '탈퇴'}
                          </td>
                          <td className="p-2 text-center">{member.mb_level}</td>
                          <td className="p-2 text-center">{member.mb_wrkcnt}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
