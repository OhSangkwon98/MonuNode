import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { 
  LayoutDashboard,
  LogOut, 
  Code,
  Users,
  Activity,
  Settings,
  Briefcase,
  Building2
} from 'lucide-react';

interface JobData {
  idx: number;
  username: string;
  title: string;
  paymoney: string;
  addr1: string;
  addr2: string;
  workdate: string;
  wfdate: string;
  wtdate: string;
  status: string;
  userid: string;
}

export default function AdmLinkMonu() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [jobs, setJobs] = useState<JobData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchValue, setSearchValue] = useState('');

  useEffect(() => {
    if (user && (user.mb_type === 'J' || user.mb_type === 'A' || user.mb_type === 'H')) {
      loadPageSize();
      loadJobs();
    }
  }, [user]);

  const loadPageSize = async () => {
    try {
      const res = await fetch('/api/config/page-size');
      if (res.ok) {
        const data = await res.json();
        setPageSize(data.pageSize);
      }
    } catch (error) {
      console.error("Failed to load page size", error);
    }
  };

  const loadJobs = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/jobs');
      if (res.ok) {
        const data = await res.json();
        setJobs(data);
        setCurrentPage(1);
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "오류",
        description: "구인 정보를 불러오는 중 오류가 발생했습니다."
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatWorkTime = (workdate: string, wfdate: string, wtdate: string) => {
    const wfTime = wfdate.slice(-4);
    const wtTime = wtdate.slice(-4);
    const wfFormatted = wfTime.length === 4 ? `${wfTime.slice(0,2)}:${wfTime.slice(2)}` : wfTime;
    const wtFormatted = wtTime.length === 4 ? `${wtTime.slice(0,2)}:${wtTime.slice(2)}` : wtTime;
    return `${workdate} ${wfFormatted}~${wtFormatted}`;
  };

  const getStatusLabel = (status: string) => {
    switch(status) {
      case 'W': return '승인대기';
      case 'A': return '승인';
      case 'D': return '삭제';
      default: return status;
    }
  };

  if (!user || (user.mb_type !== 'J' && user.mb_type !== 'A' && user.mb_type !== 'H')) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-destructive mb-2">접근 권한이 없습니다</h1>
          <Button onClick={() => setLocation('/adm/login')}>로그인 페이지로 이동</Button>
        </div>
      </div>
    );
  }

  const filteredJobs = jobs.filter(job => {
    if (!searchValue) return true;
    return job.username.toLowerCase().includes(searchValue.toLowerCase()) ||
           job.title.toLowerCase().includes(searchValue.toLowerCase());
  });

  const startIdx = (currentPage - 1) * pageSize;
  const endIdx = startIdx + pageSize;
  const paginatedJobs = filteredJobs.slice(startIdx, endIdx);
  const totalPages = Math.ceil(filteredJobs.length / pageSize);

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
            <Button variant="ghost" className="w-full justify-start" onClick={() => setLocation('/adm/link_member')}>
              <Users className="mr-2 h-4 w-4" />
              회원 관리
            </Button>
            <Button variant="ghost" className="w-full justify-start" onClick={() => setLocation('/adm/link_code')}>
              <Code className="mr-2 h-4 w-4" />
              코드 관리
            </Button>
            <Button variant="secondary" className="w-full justify-start" onClick={() => loadJobs()}>
              <Briefcase className="mr-2 h-4 w-4" />
              모누 인력
            </Button>
            <Button variant="ghost" className="w-full justify-start" onClick={() => setLocation('/adm/link_branch')}>
              <Building2 className="mr-2 h-4 w-4" />
              모누 타인력
            </Button>
            <Button variant="ghost" className="w-full justify-start" onClick={() => setLocation('/adm/dashboard')}>
              <Activity className="mr-2 h-4 w-4" />
              로그 기록
            </Button>
            <Button variant="ghost" className="w-full justify-start" onClick={() => setLocation('/adm/dashboard')}>
              <Settings className="mr-2 h-4 w-4" />
              시스템 설정
            </Button>
          </nav>
        </aside>

        <main className="flex-1 p-6 overflow-auto">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>모누 인력 - 총 {filteredJobs.length}건</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-4 p-4 bg-slate-50 rounded-lg flex gap-3 items-center">
                <Input
                  placeholder="구인자명 또는 제목으로 검색"
                  value={searchValue}
                  onChange={(e) => {
                    setSearchValue(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="text-sm"
                  style={{ width: '300px' }}
                  data-testid="input-search"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm" data-testid="table-jobs">
                  <thead className="border-b bg-slate-50">
                    <tr>
                      <th className="text-left p-2 font-bold">구인자명</th>
                      <th className="text-left p-2 font-bold">제목</th>
                      <th className="text-right p-2 font-bold">금액</th>
                      <th className="text-left p-2 font-bold">위치</th>
                      <th className="text-left p-2 font-bold">근무시간</th>
                      <th className="text-center p-2 font-bold">상태</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredJobs.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center p-4 text-muted-foreground">
                          조회된 구인 정보가 없습니다.
                        </td>
                      </tr>
                    ) : (
                      paginatedJobs.map((job) => (
                        <tr key={job.idx} className="border-b hover:bg-slate-50" data-testid={`row-job-${job.idx}`}>
                          <td className="p-2">{job.username}</td>
                          <td className="p-2">{job.title}</td>
                          <td className="p-2 text-right">{job.paymoney ? `${Number(job.paymoney).toLocaleString()}원` : '-'}</td>
                          <td className="p-2">{`${job.addr1} ${job.addr2}`.trim() || '-'}</td>
                          <td className="p-2">{formatWorkTime(job.workdate, job.wfdate, job.wtdate)}</td>
                          <td className="p-2 text-center">
                            <span className={`px-2 py-1 rounded text-xs ${
                              job.status === 'A' ? 'bg-green-100 text-green-800' :
                              job.status === 'W' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {getStatusLabel(job.status)}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {filteredJobs.length > 0 && totalPages > 1 && (
                <div className="flex items-center justify-center mt-4 pt-4 gap-2 flex-wrap">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setCurrentPage(1)}
                    disabled={currentPage === 1}
                  >
                    처음
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    이전
                  </Button>
                  
                  {(() => {
                    const pageNumbers = [];
                    const maxVisiblePages = 10;
                    let startPage = Math.max(1, currentPage - 4);
                    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
                    
                    if (endPage - startPage < maxVisiblePages - 1) {
                      startPage = Math.max(1, endPage - maxVisiblePages + 1);
                    }
                    
                    for (let i = startPage; i <= endPage; i++) {
                      pageNumbers.push(i);
                    }
                    
                    return pageNumbers.map((num) => (
                      <Button
                        key={num}
                        size="sm"
                        variant={currentPage === num ? "default" : "outline"}
                        onClick={() => setCurrentPage(num)}
                        className="min-w-10"
                      >
                        {num}
                      </Button>
                    ));
                  })()}
                  
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                  >
                    다음
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setCurrentPage(totalPages)}
                    disabled={currentPage === totalPages}
                  >
                    마지막
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
