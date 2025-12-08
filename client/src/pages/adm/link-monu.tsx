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
  Building2,
  Plus,
  Edit2,
  Trash2,
  Save,
  X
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
  [key: string]: any;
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
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<Partial<JobData> | null>(null);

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

  const handleAddJob = () => {
    const newJob: Partial<JobData> = {
      username: '',
      title: '',
      paymoney: '',
      addr1: '',
      addr2: '',
      workdate: '',
      wfdate: '',
      wtdate: '',
      status: 'A',
      userid: user?.mb_id || '',
      unid: user?.mb_unid || '',
      comname: '',
      custname: '',
      sitename: '',
      transname: '',
      workcount: '',
      setcount: 0,
      con_age: 'N',
      con_par: 'N',
      con_blo: 'Y',
      con_sex: 'A',
      con_con: 'A',
      con_bee: 'N',
      con_tax: 'Y',
      contact: '',
      memo: '',
      distance: '',
      mlevel: '5',
      slevel: '0'
    };
    setJobs([...jobs, newJob as JobData]);
    setEditingIdx(jobs.length);
    setEditForm(newJob);
  };

  const handleSaveJob = async (index: number) => {
    if (!editForm?.title) {
      toast({
        variant: "destructive",
        title: "오류",
        description: "제목을 입력해주세요."
      });
      return;
    }

    try {
      setIsLoading(true);
      const method = editForm.idx ? 'PATCH' : 'POST';
      const endpoint = editForm.idx ? `/api/jobs/${editForm.idx}` : '/api/jobs';
      
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm)
      });

      if (res.ok) {
        const savedJob = await res.json();
        const updated = [...jobs];
        updated[index] = savedJob;
        setJobs(updated);
        setEditingIdx(null);
        setEditForm(null);
        toast({
          title: "성공",
          description: "구인 정보가 저장되었습니다."
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "오류",
        description: "구인 정보를 저장하는 중 오류가 발생했습니다."
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteJob = async (index: number) => {
    const job = jobs[index];
    if (!job.idx) {
      setJobs(jobs.filter((_, i) => i !== index));
      return;
    }

    if (!confirm('삭제하시겠습니까?')) return;

    try {
      setIsLoading(true);
      const res = await fetch(`/api/jobs/${job.idx}`, { method: 'DELETE' });
      if (res.ok) {
        setJobs(jobs.filter((_, i) => i !== index));
        toast({
          title: "성공",
          description: "구인 정보가 삭제되었습니다."
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "오류",
        description: "구인 정보를 삭제하는 중 오류가 발생했습니다."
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
            <Button variant="ghost" className="w-full justify-start" onClick={() => setLocation('/adm/link-member')}>
              <Users className="mr-2 h-4 w-4" />
              회원 관리
            </Button>
            <Button variant="ghost" className="w-full justify-start" onClick={() => setLocation('/adm/link-code')}>
              <Code className="mr-2 h-4 w-4" />
              코드 관리
            </Button>
            <Button variant="secondary" className="w-full justify-start" onClick={() => loadJobs()}>
              <Briefcase className="mr-2 h-4 w-4" />
              모누 인력
            </Button>
            <Button variant="ghost" className="w-full justify-start" onClick={() => setLocation('/adm/link-branch')}>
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
              <Button size="sm" onClick={handleAddJob} data-testid="button-add-job">
                <Plus className="w-4 h-4 mr-2" />
                추가
              </Button>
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
                      <th className="text-center p-2 font-bold">작업</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredJobs.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center p-4 text-muted-foreground">
                          조회된 구인 정보가 없습니다.
                        </td>
                      </tr>
                    ) : (
                      paginatedJobs.map((job, index) => {
                        const actualIndex = jobs.indexOf(job);
                        const isEditing = editingIdx === actualIndex;
                        return (
                          <tr key={actualIndex} className={`border-b hover:bg-slate-50 ${isEditing ? 'bg-blue-50' : ''}`} data-testid={`row-job-${job.idx}`}>
                            {isEditing ? (
                              <>
                                <td className="p-2"><Input size={1} value={editForm?.username || ''} onChange={(e) => setEditForm({...editForm, username: e.target.value})} className="h-8" /></td>
                                <td className="p-2"><Input value={editForm?.title || ''} onChange={(e) => setEditForm({...editForm, title: e.target.value})} className="h-8" /></td>
                                <td className="p-2 text-right"><Input type="number" value={editForm?.paymoney || ''} onChange={(e) => setEditForm({...editForm, paymoney: e.target.value})} className="h-8" /></td>
                                <td className="p-2"><Input value={editForm?.addr1 || ''} onChange={(e) => setEditForm({...editForm, addr1: e.target.value})} className="h-8" /></td>
                                <td className="p-2"><Input value={editForm?.workdate || ''} onChange={(e) => setEditForm({...editForm, workdate: e.target.value})} className="h-8" /></td>
                                <td className="p-2 text-center"><select className="border rounded px-1 py-1 h-8" value={editForm?.status || 'A'} onChange={(e) => setEditForm({...editForm, status: e.target.value})}><option value="W">승인대기</option><option value="A">승인</option><option value="D">삭제</option></select></td>
                                <td className="p-2 text-center space-x-1"><Button size="sm" variant="default" onClick={() => handleSaveJob(actualIndex)} disabled={isLoading} data-testid="button-save"><Save className="w-4 h-4" /></Button><Button size="sm" variant="outline" onClick={() => { setEditingIdx(null); setEditForm(null); }} data-testid="button-cancel"><X className="w-4 h-4" /></Button></td>
                              </>
                            ) : (
                              <>
                                <td className="p-2">{job.username}</td>
                                <td className="p-2">{job.title}</td>
                                <td className="p-2 text-right">{job.paymoney ? `${Number(job.paymoney).toLocaleString()}원` : '-'}</td>
                                <td className="p-2">{`${job.addr1} ${job.addr2}`.trim() || '-'}</td>
                                <td className="p-2">{formatWorkTime(job.workdate, job.wfdate, job.wtdate)}</td>
                                <td className="p-2 text-center"><span className={`px-2 py-1 rounded text-xs ${job.status === 'A' ? 'bg-green-100 text-green-800' : job.status === 'W' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>{getStatusLabel(job.status)}</span></td>
                                <td className="p-2 text-center space-x-1"><Button size="sm" variant="ghost" onClick={() => { setEditingIdx(actualIndex); setEditForm(job); }} data-testid={`button-edit-${job.idx}`}><Edit2 className="w-4 h-4" /></Button><Button size="sm" variant="ghost" onClick={() => handleDeleteJob(actualIndex)} data-testid={`button-delete-${job.idx}`}><Trash2 className="w-4 h-4 text-destructive" /></Button></td>
                              </>
                            )}
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {filteredJobs.length > 0 && totalPages > 1 && (
                <div className="flex items-center justify-center mt-4 pt-4 gap-2 flex-wrap">
                  <Button size="sm" variant="outline" onClick={() => setCurrentPage(1)} disabled={currentPage === 1}>처음</Button>
                  <Button size="sm" variant="outline" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>이전</Button>
                  {(() => { const pages = []; for (let i = Math.max(1, currentPage - 4); i <= Math.min(totalPages, currentPage + 5); i++) pages.push(i); return pages.map((num) => (<Button key={num} size="sm" variant={currentPage === num ? "default" : "outline"} onClick={() => setCurrentPage(num)} className="min-w-10">{num}</Button>)); })()}
                  <Button size="sm" variant="outline" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>다음</Button>
                  <Button size="sm" variant="outline" onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages}>마지막</Button>
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
