import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format, addDays, parseISO } from 'date-fns';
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
  Eye,
  ChevronDown,
  Loader2,
  Mail
} from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { NaverAddressSearch } from '@/components/ui/naver-address-search';

interface JobData {
  idx?: number;
  unid: string;
  userid: string;
  username: string;
  comid: string;
  comname: string;
  custid: string;
  custname: string;
  siteid: string;
  sitename: string;
  transid: string;
  transname: string;
  title: string;
  workcount: string;
  setcount: number;
  wfdate: string;
  wtdate: string;
  workdate: string;
  workclose: string;
  addr1: string;
  addr2: string;
  latitude: string;
  longitude: string;
  paymoney: string;
  paymethod: string;
  con_age: string;
  con_fromage: string;
  con_toage: string;
  con_par: string;
  con_blo: string;
  con_sex: string;
  con_con: string;
  con_bee: string;
  con_tax: string;
  contact: string;
  memo: string;
  status: string;
  distance: string;
  mlevel: string;
  slevel: string;
  limit_type: string;
  postingdt: string;
  sigungu: string;
  mgrade: string;
  sgrade: string;
  regdate?: string;
  applicant_count?: number;
}

export default function AdmLinkMonu() {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [jobs, setJobs] = useState<JobData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [pageSize, setPageSize] = useState(50);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalJobs, setTotalJobs] = useState(0);
  const [searchValue, setSearchValue] = useState('');
  const [isSystemSettingsOpen, setIsSystemSettingsOpen] = useState(false);
  
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit' | 'view'>('add');
  const [formData, setFormData] = useState<JobData | null>(null);
  
  const [payMethodOptions, setPayMethodOptions] = useState<Array<{code: string; codenm: string}>>([]);
  const [statusOptions, setStatusOptions] = useState<Array<{code: string; codenm: string}>>([]);
  const [ageRestrictionOptions, setAgeRestrictionOptions] = useState<Array<{code: string; codenm: string}>>([]);
  const [genderOptions, setGenderOptions] = useState<Array<{code: string; codenm: string}>>([]);
  const [beeOptions, setBeeOptions] = useState<Array<{code: string; codenm: string}>>([]);
  const [parOptions, setParOptions] = useState<Array<{code: string; codenm: string}>>([]);
  const [bloOptions, setBloOptions] = useState<Array<{code: string; codenm: string}>>([]);
  const [taxOptions, setTaxOptions] = useState<Array<{code: string; codenm: string}>>([]);
  const [conOptions, setConOptions] = useState<Array<{code: string; codenm: string}>>([]);
  const [workdatePickerOpen, setWorkdatePickerOpen] = useState(false);
  const [applicantCount, setApplicantCount] = useState<number>(0);
  const [applicantsLoading, setApplicantsLoading] = useState(false);
  const [showApplicantsModal, setShowApplicantsModal] = useState(false);
  const [applicants, setApplicants] = useState<any[]>([]);
  const [selectedJobIdx, setSelectedJobIdx] = useState<number | null>(null);
  const [selectedApplicants, setSelectedApplicants] = useState<Set<number>>(new Set());
  const [notificationMessage, setNotificationMessage] = useState('');
  const [sendingNotification, setSendingNotification] = useState(false);

  useEffect(() => {
    if (user && (user.mb_type === 'J' || user.mb_type === 'A' || user.mb_type === 'H')) {
      loadPageSize();
      loadJobs();
      loadPayMethodOptions();
      loadStatusOptions();
      loadAgeRestrictionOptions();
      loadGenderOptions();
      loadBeeOptions();
      loadParOptions();
      loadBloOptions();
      loadTaxOptions();
      loadConOptions();
    }
  }, [user]);

  const loadPayMethodOptions = async () => {
    try {
      const res = await fetch('/api/codes/group/2');
      if (res.ok) {
        const data = await res.json();
        // Filter codes where code > 0
        const filtered = data.filter((item: any) => parseInt(item.code) > 0);
        setPayMethodOptions(filtered);
      }
    } catch (error) {
      console.error("Failed to load pay method options", error);
    }
  };

  const loadStatusOptions = async () => {
    try {
      const res = await fetch('/api/codes/group/3');
      if (res.ok) {
        const data = await res.json();
        const filtered = data.filter((item: any) => item.seq !== 0);
        setStatusOptions(filtered);
      }
    } catch (error) {
      console.error("Failed to load status options", error);
    }
  };

  const loadAgeRestrictionOptions = async () => {
    try {
      const res = await fetch('/api/codes/group/4');
      if (res.ok) {
        const data = await res.json();
        const filtered = data.filter((item: any) => item.seq !== 0);
        // Sort by code: 'N' (제한없음) first, then 'Y' (제한)
        const sorted = filtered.sort((a: any, b: any) => {
          if (a.code === 'N') return -1;
          if (b.code === 'N') return 1;
          return 0;
        });
        setAgeRestrictionOptions(sorted);
      }
    } catch (error) {
      console.error("Failed to load age restriction options", error);
    }
  };

  const loadGenderOptions = async () => {
    try {
      const res = await fetch('/api/codes/group/5');
      if (res.ok) {
        const data = await res.json();
        const filtered = data.filter((item: any) => item.seq !== 0);
        setGenderOptions(filtered);
      }
    } catch (error) {
      console.error("Failed to load gender options", error);
    }
  };

  const loadBeeOptions = async () => {
    try {
      const res = await fetch('/api/codes/group/7');
      if (res.ok) {
        const data = await res.json();
        const filtered = data.filter((item: any) => item.seq > 0);
        setBeeOptions(filtered);
      }
    } catch (error) {
      console.error("Failed to load bee options", error);
    }
  };

  const loadParOptions = async () => {
    try {
      const res = await fetch('/api/codes/group/8');
      if (res.ok) {
        const data = await res.json();
        const filtered = data.filter((item: any) => item.seq > 0);
        setParOptions(filtered);
      }
    } catch (error) {
      console.error("Failed to load par options", error);
    }
  };

  const loadBloOptions = async () => {
    try {
      const res = await fetch('/api/codes/group/10');
      if (res.ok) {
        const data = await res.json();
        const filtered = data.filter((item: any) => item.seq > 0);
        setBloOptions(filtered);
      }
    } catch (error) {
      console.error("Failed to load blo options", error);
    }
  };

  const loadTaxOptions = async () => {
    try {
      const res = await fetch('/api/codes/group/9');
      if (res.ok) {
        const data = await res.json();
        const filtered = data.filter((item: any) => item.seq > 0);
        setTaxOptions(filtered);
      }
    } catch (error) {
      console.error("Failed to load tax options", error);
    }
  };

  const loadConOptions = async () => {
    try {
      const res = await fetch('/api/codes/group/11');
      if (res.ok) {
        const data = await res.json();
        const filtered = data.filter((item: any) => item.seq > 0);
        setConOptions(filtered);
      }
    } catch (error) {
      console.error("Failed to load con options", error);
    }
  };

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

  const loadJobs = async (page: number = 1) => {
    setIsLoading(true);
    try {
      const offset = (page - 1) * pageSize;
      const res = await fetch(`/api/jobs?limit=${pageSize}&offset=${offset}`);
      if (res.ok) {
        const data = await res.json();
        setJobs(data.jobs || []);
        setTotalJobs(data.total || 0);
        setCurrentPage(page);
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
    const tomorrow = addDays(new Date(), 1);
    const workdateStr = format(tomorrow, 'yyyy-MM-dd');
    const newJob: JobData = {
      unid: user?.mb_unid || '',
      userid: user?.mb_id || '',
      username: user?.mb_name || '',
      comid: '',
      comname: '',
      custid: '',
      custname: '',
      siteid: '',
      sitename: '',
      transid: '',
      transname: '',
      title: '',
      workcount: '1',
      setcount: 0,
      wfdate: '07:00',
      wtdate: '17:00',
      workdate: workdateStr,
      workclose: 'N',
      addr1: '',
      addr2: '',
      latitude: '',
      longitude: '',
      paymoney: '',
      paymethod: 'H',
      con_age: 'N',
      con_fromage: '',
      con_toage: '',
      con_par: '2',
      con_blo: '2',
      con_sex: 'A',
      con_con: '1',
      con_bee: '2',
      con_tax: '1',
      contact: '',
      memo: '',
      status: 'A',
      distance: '',
      mlevel: '1',
      slevel: '0',
      limit_type: '',
      postingdt: '',
      sigungu: '',
      mgrade: '1',
      sgrade: '0'
    };
    setFormData(newJob);
    setModalMode('add');
    setModalOpen(true);
  };

  const handleCopyJob = (job: JobData) => {
    const tomorrow = addDays(new Date(), 1);
    const workdateStr = format(tomorrow, 'yyyy-MM-dd');
    const copiedJob: JobData = {
      ...job,
      idx: undefined, // Clear ID for new entry
      workdate: workdateStr,
      wfdate: '07:00',
      wtdate: '17:00',
      status: 'A',
      regdate: undefined,
      applicant_count: 0
    };
    setFormData(copiedJob);
    setModalMode('add');
    setModalOpen(true);
  };

  const handleEditJob = async (job: JobData) => {
    setFormData(job);
    setModalMode('edit');
    // Use applicant_count from API response, or 0 if not available
    setApplicantCount(job.applicant_count || 0);
    
    // Load applicant count
    if (job.idx) {
      try {
        const res = await fetch(`/api/jobs/${job.idx}/applicants`);
        if (res.ok) {
          const data = await res.json();
          setApplicantCount(Array.isArray(data) ? data.length : 0);
        }
      } catch (error) {
        console.error('Failed to load applicant count:', error);
        setApplicantCount(0);
      } finally {
        setModalOpen(true);
      }
    } else {
      setModalOpen(true);
    }
  };


  const handleSaveJob = async () => {
    if (!formData?.title) {
      toast({
        variant: "destructive",
        title: "오류",
        description: "제목을 입력해주세요."
      });
      return;
    }

    try {
      setIsLoading(true);
      const method = formData.idx ? 'PATCH' : 'POST';
      const endpoint = formData.idx ? `/api/jobs/${formData.idx}` : '/api/jobs';
      
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        toast({
          title: "성공",
          description: "구인 정보가 저장되었습니다."
        });
        setModalOpen(false);
        loadJobs();
      } else {
        const error = await res.json();
        toast({
          variant: "destructive",
          title: "오류",
          description: error.message || "저장에 실패했습니다."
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

  const handleDeleteJob = async (idx?: number) => {
    if (!idx) return;

    if (!confirm('삭제하시겠습니까?')) return;

    try {
      setIsLoading(true);
      const res = await fetch(`/api/jobs/${idx}`, { method: 'DELETE' });
      if (res.ok) {
        toast({
          title: "성공",
          description: "구인 정보가 삭제되었습니다."
        });
        setModalOpen(false);
        loadJobs();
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

  const getStatusLabel = (status: string) => {
    switch(status) {
      case 'W': return '승인대기';
      case 'A': return '승인';
      case 'D': return '삭제';
      default: return status;
    }
  };

  const getCodeName = (options: Array<{code: string; codenm: string}>, code: string) => {
    const found = options.find(opt => opt.code === code);
    return found ? found.codenm : code;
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
            <Button variant="secondary" className="w-full justify-start" onClick={() => loadJobs()}>
              <Briefcase className="mr-2 h-4 w-4" />
              모누 인력
            </Button>
            <Button variant="ghost" className="w-full justify-start" onClick={() => setLocation('/adm/link-branch')}>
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
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>모누 인력 - 총 {filteredJobs.length}건</CardTitle>
              <Button size="sm" onClick={handleAddJob} data-testid="button-add-job">
                <Plus className="w-4 h-4 mr-2" />
                추가
              </Button>
            </CardHeader>
            <CardContent>
              <div className="mb-4">
                <Input
                  placeholder="구인자명 또는 제목으로 검색"
                  value={searchValue}
                  onChange={(e) => {
                    setSearchValue(e.target.value);
                    setCurrentPage(1);
                  }}
                  data-testid="input-search"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-slate-100">
                      <th className="px-4 py-2 text-left">번호</th>
                      <th className="px-4 py-2 text-left">구인자명</th>
                      <th className="px-4 py-2 text-left">제목</th>
                      <th className="px-4 py-2 text-left">모집인원</th>
                      <th className="px-4 py-2 text-left">등급</th>
                      <th className="px-4 py-2 text-left">나이</th>
                      <th className="px-4 py-2 text-left">주소</th>
                      <th className="px-4 py-2 text-left">근무시간</th>
                      <th className="px-4 py-2 text-left">급여</th>
                      <th className="px-4 py-2 text-left">작성시간</th>
                      <th className="px-4 py-2 text-left">상태</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedJobs.length === 0 ? (
                      <tr>
                        <td colSpan={11} className="px-4 py-8 text-center text-slate-500">
                          구인정보가 없습니다.
                        </td>
                      </tr>
                    ) : (
                      paginatedJobs.map((job, index) => (
                        <tr key={job.idx || index} className="border-b hover:bg-slate-50">
                          <td className="px-4 py-2">{startIdx + index + 1}</td>
                          <td className="px-4 py-2">{job.username}</td>
                          <td className="px-4 py-2 cursor-pointer text-blue-600 hover:underline" onClick={() => handleEditJob(job)} data-testid={`text-title-${job.idx}`}>{job.title}</td>
                          <td className="px-4 py-2">
                            <div className="flex items-center gap-2">
                              {job.workcount}
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="h-6 px-1.5 text-[10px]" 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleCopyJob(job);
                                }}
                              >
                                복사
                              </Button>
                            </div>
                          </td>
                          <td className="px-4 py-2">{job.mlevel}.{job.slevel}</td>
                          <td className="px-4 py-2">{job.con_age === 'Y' ? `${job.con_fromage}~${job.con_toage}` : '-'}</td>
                          <td className="px-4 py-2 max-w-xs truncate">{job.addr1}</td>
                          <td className="px-4 py-2">{job.workdate ? `${job.workdate.slice(4, 6)}-${job.workdate.slice(6, 8)} ${job.wfdate?.slice(-4, -2)}:${job.wfdate?.slice(-2)} ~ ${job.wtdate?.slice(-4, -2)}:${job.wtdate?.slice(-2)}` : '-'}</td>
                          <td className="px-4 py-2">{parseInt(job.paymoney || '0').toLocaleString()}</td>
                          <td className="px-4 py-2">{job.regdate || '-'}</td>
                          <td className="px-4 py-2">{getStatusLabel(job.status)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {filteredJobs.length > 0 && (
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
                    
                    if (startPage > 1) {
                      pageNumbers.push(1);
                      if (startPage > 2) {
                        pageNumbers.push('...');
                      }
                    }
                    
                    for (let i = startPage; i <= endPage; i++) {
                      pageNumbers.push(i);
                    }
                    
                    if (endPage < totalPages) {
                      if (endPage < totalPages - 1) {
                        pageNumbers.push('...');
                      }
                      pageNumbers.push(totalPages);
                    }
                    
                    return pageNumbers.map((num, idx) => 
                      num === '...' ? (
                        <span key={idx} className="text-sm text-muted-foreground">...</span>
                      ) : (
                        <Button
                          key={idx}
                          size="sm"
                          variant={currentPage === num ? "default" : "outline"}
                          onClick={() => setCurrentPage(num as number)}
                          className="min-w-10"
                        >
                          {num}
                        </Button>
                      )
                    );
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

      {/* Job Modal */}
      {!showApplicantsModal && (
      <Dialog open={modalOpen} onOpenChange={(open) => {
        if (showApplicantsModal) return; // 지원자 모달이 열려있으면 Dialog를 닫지 않음
        setModalOpen(open);
      }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto z-50" onOpenAutoFocus={(e) => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle>
              {modalMode === 'add' && '구인정보 추가'}
              {modalMode === 'edit' && '구인정보 수정'}
              {modalMode === 'view' && '구인정보 상세'}
            </DialogTitle>
          </DialogHeader>

          {formData && (
            <div className="space-y-2">
              <div className="flex gap-4">
                <div className="w-[25%]">
                  <Label>로그인아이디</Label>
                </div>
                <div className="w-[75%]">
                  <Input 
                    value={user?.mb_id || ''} 
                    disabled
                    className="bg-slate-100"
                  />
                </div>
              </div>

              <Separator className="my-2" />

              <div className="flex gap-4">
                <div className="w-[25%]">
                  <Label>구인자명</Label>
                </div>
                <div className="w-[75%]">
                  <Input 
                    value={formData.username} 
                    onChange={(e) => setFormData({...formData, username: e.target.value})}
                    disabled={modalMode === 'view'}
                  />
                </div>
              </div>

              <Separator className="my-2" />

              <div className="flex gap-4">
                <div className="w-[25%]">
                  <Label>제목</Label>
                </div>
                <div className="w-[75%]">
                  <Input 
                    value={formData.title} 
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    disabled={modalMode === 'view'}
                  />
                </div>
              </div>

              <Separator className="my-2" />

              <div className="flex gap-4">
                <div className="w-[25%]">
                  <Label>회사명</Label>
                </div>
                <div className="w-[75%]">
                  <Input 
                    value={formData.comname} 
                    onChange={(e) => setFormData({...formData, comname: e.target.value})}
                    disabled={modalMode === 'view'}
                  />
                </div>
              </div>

              <Separator className="my-2" />

              <div className="flex gap-4">
                <div className="w-[25%]">
                  <Label>고객사명</Label>
                </div>
                <div className="w-[75%]">
                  <Input 
                    value={formData.custname} 
                    onChange={(e) => setFormData({...formData, custname: e.target.value})}
                    disabled={modalMode === 'view'}
                  />
                </div>
              </div>

              <Separator className="my-2" />

              <div className="flex gap-4">
                <div className="w-[25%]">
                  <Label>주소</Label>
                </div>
                <div className="w-[75%]">
                  {modalMode === 'view' ? (
                    <Input 
                      value={formData.addr1} 
                      disabled
                      className="bg-slate-100"
                    />
                  ) : (
                    <NaverAddressSearch
                      value={formData.addr1}
                      onChange={(address, lat, lng) => setFormData({
                        ...formData, 
                        addr1: address,
                        latitude: lat || formData.latitude,
                        longitude: lng || formData.longitude
                      })}
                      placeholder="주소 검색"
                    />
                  )}
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-[25%]">
                </div>
                <div className="w-[75%]">
                  <Input 
                    value={formData.addr2} 
                    onChange={(e) => setFormData({...formData, addr2: e.target.value})}
                    disabled={modalMode === 'view'}
                    placeholder="상세주소"
                  />
                </div>
              </div>

              <Separator className="my-2" />

              <div className="flex gap-4">
                <div className="w-[25%]">
                  <Label>급여</Label>
                </div>
                <div className="w-[75%]">
                  {modalMode === 'view' ? (
                    <Input 
                      value={parseInt(formData.paymoney || '0').toLocaleString()}
                      disabled
                      className="bg-slate-100"
                    />
                  ) : (
                    <Input 
                      value={formData.paymoney} 
                      onChange={(e) => setFormData({...formData, paymoney: e.target.value})}
                    />
                  )}
                </div>
              </div>

              <Separator className="my-2" />

              <div className="flex gap-4">
                <div className="w-[25%]">
                  <Label>지급방법</Label>
                </div>
                <div className="w-[75%]">
                  {modalMode === 'view' ? (
                    <Input 
                      value={getCodeName(payMethodOptions, formData.paymethod)} 
                      disabled
                      className="bg-slate-100"
                    />
                  ) : (
                    <Select 
                      value={formData.paymethod}
                      onValueChange={(value) => setFormData({...formData, paymethod: value})}
                    >
                      <SelectTrigger className="w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {payMethodOptions.map((option) => (
                          <SelectItem key={option.code} value={option.code}>
                            {option.codenm}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
              </div>

              <Separator className="my-2" />

              <div className="flex gap-4">
                <div className="w-[25%]">
                  <Label>근무 일시</Label>
                </div>
                <div className="w-[75%]">
                  {modalMode === 'view' ? (
                    <Input 
                      value={formData.workdate && formData.wfdate && formData.wtdate
                        ? `${formData.workdate.slice(0, 4)}-${formData.workdate.slice(4, 6)}-${formData.workdate.slice(6, 8)} ${formData.wfdate.slice(8, 10)}:${formData.wfdate.slice(10, 12)} ~ ${formData.wtdate.slice(8, 10)}:${formData.wtdate.slice(10, 12)}`
                        : ''
                      }
                      disabled
                      className="bg-slate-100"
                    />
                  ) : (
                    <div className="space-y-2">
                      <div className="flex gap-2 items-center">
                        <div className="flex-1">
                          <Popover open={workdatePickerOpen} onOpenChange={setWorkdatePickerOpen}>
                            <PopoverTrigger asChild>
                              <Button variant="outline" className="w-full justify-start text-left">
                                {formData.workdate ? format(parseISO(formData.workdate.slice(0, 4) + '-' + formData.workdate.slice(4, 6) + '-' + formData.workdate.slice(6, 8)), 'yyyy-MM-dd') : '날짜선택'}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0 scale-[1.35] origin-top-left" align="start">
                              <Calendar
                                mode="single"
                                selected={formData.workdate ? parseISO(formData.workdate.slice(0, 4) + '-' + formData.workdate.slice(4, 6) + '-' + formData.workdate.slice(6, 8)) : undefined}
                                onSelect={(date) => {
                                  if (date) {
                                    setFormData({...formData, workdate: format(date, 'yyyyMMdd')});
                                    setWorkdatePickerOpen(false);
                                  }
                                }}
                                disabled={(date) => {
                                  const today = new Date();
                                  today.setHours(0, 0, 0, 0);
                                  const maxDate = addDays(new Date(today), 3);
                                  return date < today || date > maxDate;
                                }}
                              />
                            </PopoverContent>
                          </Popover>
                        </div>
                        <span className="text-xs text-muted-foreground">~</span>
                        <div className="flex gap-1">
                          <Select
                            value={formData.wfdate ? formData.wfdate.slice(8, 10) : '00'}
                            onValueChange={(value) => {
                              const baseDate = formData.workdate || format(new Date(), 'yyyyMMdd');
                              const minutes = formData.wfdate?.slice(10, 12) || '00';
                              setFormData({...formData, wfdate: baseDate + value + minutes});
                            }}
                          >
                            <SelectTrigger className="w-16">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="max-h-[240px] overflow-y-auto">
                              {Array.from({length: 24}, (_, i) => i).map((hour) => (
                                <SelectItem key={hour} value={String(hour).padStart(2, '0')}>
                                  {String(hour).padStart(2, '0')}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <span className="flex items-center">:</span>
                          <Select
                            value={formData.wfdate ? formData.wfdate.slice(10, 12) : '00'}
                            onValueChange={(value) => {
                              const baseDate = formData.workdate || format(new Date(), 'yyyyMMdd');
                              const hours = formData.wfdate?.slice(8, 10) || '00';
                              setFormData({...formData, wfdate: baseDate + hours + value});
                            }}
                          >
                            <SelectTrigger className="w-16">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="max-h-[240px] overflow-y-auto">
                              {Array.from({length: 6}, (_, i) => i * 10).map((minute) => (
                                <SelectItem key={minute} value={String(minute).padStart(2, '0')}>
                                  {String(minute).padStart(2, '0')}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="flex gap-1">
                          <Select
                            value={formData.wtdate ? formData.wtdate.slice(8, 10) : '00'}
                            onValueChange={(value) => {
                              const baseDate = formData.workdate || format(new Date(), 'yyyyMMdd');
                              const minutes = formData.wtdate?.slice(10, 12) || '00';
                              setFormData({...formData, wtdate: baseDate + value + minutes});
                            }}
                          >
                            <SelectTrigger className="w-16">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="max-h-[240px] overflow-y-auto">
                              {Array.from({length: 24}, (_, i) => i).map((hour) => (
                                <SelectItem key={hour} value={String(hour).padStart(2, '0')}>
                                  {String(hour).padStart(2, '0')}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <span className="flex items-center">:</span>
                          <Select
                            value={formData.wtdate ? formData.wtdate.slice(10, 12) : '00'}
                            onValueChange={(value) => {
                              const baseDate = formData.workdate || format(new Date(), 'yyyyMMdd');
                              const hours = formData.wtdate?.slice(8, 10) || '00';
                              setFormData({...formData, wtdate: baseDate + hours + value});
                            }}
                          >
                            <SelectTrigger className="w-16">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="max-h-[240px] overflow-y-auto">
                              {Array.from({length: 6}, (_, i) => i * 10).map((minute) => (
                                <SelectItem key={minute} value={String(minute).padStart(2, '0')}>
                                  {String(minute).padStart(2, '0')}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <Separator className="my-2" />

              <div className="flex gap-4">
                <div className="w-[25%]">
                  <Label>근무인원</Label>
                </div>
                <div className="w-[75%]">
                  {modalMode === 'view' ? (
                    <Input 
                      value={formData.workcount} 
                      disabled
                      className="bg-slate-100"
                    />
                  ) : (
                    <Select 
                      value={formData.workcount}
                      onValueChange={(value) => setFormData({...formData, workcount: value})}
                    >
                      <SelectTrigger className="w-24">
                        <SelectValue placeholder="인원선택" />
                      </SelectTrigger>
                      <SelectContent className="max-h-[240px] overflow-y-auto">
                        {Array.from({length: 15}, (_, i) => i + 1).map((num) => (
                          <SelectItem key={num} value={String(num)}>
                            {num}명
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
              </div>

              <Separator className="my-2" />

              <div className="flex gap-4">
                <div className="w-[25%]">
                  <Label>연령</Label>
                </div>
                <div className="w-[75%]">
                  {modalMode === 'view' ? (
                    <Input 
                      value={getCodeName(ageRestrictionOptions, formData.con_age)} 
                      disabled
                      className="bg-slate-100"
                    />
                  ) : (
                    <div className="flex gap-2 items-end flex-wrap">
                      <RadioGroup 
                        value={formData.con_age}
                        onValueChange={(value) => setFormData({...formData, con_age: value})}
                        className="flex gap-4"
                      >
                        {ageRestrictionOptions.map((option) => (
                          <div key={option.code} className="flex items-center gap-2">
                            <RadioGroupItem value={option.code} id={`age-${option.code}`} />
                            <Label htmlFor={`age-${option.code}`} className="cursor-pointer font-normal">{option.codenm}</Label>
                          </div>
                        ))}
                      </RadioGroup>
                      
                      {formData.con_age === 'Y' && (
                        <div className="flex gap-2 items-center flex-1">
                          <Select
                            value={formData.con_fromage || '18'}
                            onValueChange={(value) => setFormData({...formData, con_fromage: value})}
                          >
                            <SelectTrigger className="w-16">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="max-h-[240px] overflow-y-auto">
                              {Array.from({length: 43}, (_, i) => 18 + i).map((age) => (
                                <SelectItem key={age} value={String(age)}>
                                  {age}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <span className="text-xs text-muted-foreground">~</span>
                          <Select
                            value={formData.con_toage || '65'}
                            onValueChange={(value) => setFormData({...formData, con_toage: value})}
                          >
                            <SelectTrigger className="w-16">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="max-h-[240px] overflow-y-auto">
                              {Array.from({length: 48}, (_, i) => 18 + i).map((age) => (
                                <SelectItem key={age} value={String(age)}>
                                  {age}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <Separator className="my-2" />

              <div className="flex gap-4">
                <div className="w-[25%]">
                  <Label>성별</Label>
                </div>
                <div className="w-[75%]">
                  {modalMode === 'view' ? (
                    <Input 
                      value={getCodeName(genderOptions, formData.con_sex)} 
                      disabled
                      className="bg-slate-100"
                    />
                  ) : (
                    <RadioGroup 
                      value={formData.con_sex}
                      onValueChange={(value) => setFormData({...formData, con_sex: value})}
                      className="flex gap-4"
                    >
                      {genderOptions.map((option) => (
                        <div key={option.code} className="flex items-center gap-2">
                          <RadioGroupItem value={option.code} id={`sex-${option.code}`} />
                          <Label htmlFor={`sex-${option.code}`} className="cursor-pointer font-normal">{option.codenm}</Label>
                        </div>
                      ))}
                    </RadioGroup>
                  )}
                </div>
              </div>

              <Separator className="my-2" />

              <div className="flex gap-4">
                <div className="w-[25%]">
                  <Label>등급</Label>
                </div>
                <div className="w-[75%]">
                  {modalMode === 'view' ? (
                    <Input 
                      value={`${formData.mlevel || ''} ~ ${formData.slevel || ''} / ${formData.mgrade || ''} ~ ${formData.sgrade || ''}`}
                      disabled
                      className="bg-slate-100"
                    />
                  ) : (
                    <div className="flex gap-2 items-center flex-wrap">
                      <Select
                        value={formData.mlevel || '1'}
                        onValueChange={(value) => setFormData({...formData, mlevel: value})}
                      >
                        <SelectTrigger className="w-20">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="max-h-[240px] overflow-y-auto">
                          {Array.from({length: 8}, (_, i) => i + 1).map((level) => (
                            <SelectItem key={level} value={String(level)}>
                              {level}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <span className="text-xs text-muted-foreground">~</span>
                      <Select
                        value={formData.slevel || '0'}
                        onValueChange={(value) => setFormData({...formData, slevel: value})}
                      >
                        <SelectTrigger className="w-20">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="max-h-[240px] overflow-y-auto">
                          {Array.from({length: 10}, (_, i) => i).map((level) => (
                            <SelectItem key={level} value={String(level)}>
                              {level}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <span className="text-xs text-muted-foreground">/</span>
                      <Select
                        value={formData.mgrade || '1'}
                        onValueChange={(value) => setFormData({...formData, mgrade: value})}
                      >
                        <SelectTrigger className="w-20">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="max-h-[240px] overflow-y-auto">
                          {Array.from({length: 8}, (_, i) => i + 1).map((grade) => (
                            <SelectItem key={grade} value={String(grade)}>
                              {grade}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <span className="text-xs text-muted-foreground">~</span>
                      <Select
                        value={formData.sgrade || '0'}
                        onValueChange={(value) => setFormData({...formData, sgrade: value})}
                      >
                        <SelectTrigger className="w-20">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="max-h-[240px] overflow-y-auto">
                          {Array.from({length: 10}, (_, i) => i).map((grade) => (
                            <SelectItem key={grade} value={String(grade)}>
                              {grade}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
              </div>

              <Separator className="my-2" />

              <div className="flex gap-4">
                <div className="w-[25%]">
                  <Label>식비</Label>
                </div>
                <div className="w-[75%]">
                  {modalMode === 'view' ? (
                    <Input 
                      value={getCodeName(beeOptions, formData.con_bee)} 
                      disabled
                      className="bg-slate-100"
                    />
                  ) : (
                    <RadioGroup 
                      value={formData.con_bee || '2'}
                      onValueChange={(value) => setFormData({...formData, con_bee: value})}
                      className="flex gap-4"
                    >
                      {beeOptions.map((option) => (
                        <div key={option.code} className="flex items-center gap-2">
                          <RadioGroupItem value={option.code} id={`bee-${option.code}`} />
                          <Label htmlFor={`bee-${option.code}`} className="cursor-pointer font-normal">{option.codenm}</Label>
                        </div>
                      ))}
                    </RadioGroup>
                  )}
                </div>
              </div>

              <Separator className="my-2" />

              <div className="flex gap-4">
                <div className="w-[25%]">
                  <Label>주차</Label>
                </div>
                <div className="w-[75%]">
                  {modalMode === 'view' ? (
                    <Input 
                      value={getCodeName(parOptions, formData.con_par)} 
                      disabled
                      className="bg-slate-100"
                    />
                  ) : (
                    <RadioGroup 
                      value={formData.con_par || '2'}
                      onValueChange={(value) => setFormData({...formData, con_par: value})}
                      className="flex gap-4"
                    >
                      {parOptions.map((option) => (
                        <div key={option.code} className="flex items-center gap-2">
                          <RadioGroupItem value={option.code} id={`par-${option.code}`} />
                          <Label htmlFor={`par-${option.code}`} className="cursor-pointer font-normal">{option.codenm}</Label>
                        </div>
                      ))}
                    </RadioGroup>
                  )}
                </div>
              </div>

              <Separator className="my-2" />

              <div className="flex gap-4">
                <div className="w-[25%]">
                  <Label>혈압</Label>
                </div>
                <div className="w-[75%]">
                  {modalMode === 'view' ? (
                    <Input 
                      value={getCodeName(bloOptions, formData.con_blo)} 
                      disabled
                      className="bg-slate-100"
                    />
                  ) : (
                    <RadioGroup 
                      value={formData.con_blo || '2'}
                      onValueChange={(value) => setFormData({...formData, con_blo: value})}
                      className="flex gap-4"
                    >
                      {bloOptions.map((option) => (
                        <div key={option.code} className="flex items-center gap-2">
                          <RadioGroupItem value={option.code} id={`blo-${option.code}`} />
                          <Label htmlFor={`blo-${option.code}`} className="cursor-pointer font-normal">{option.codenm}</Label>
                        </div>
                      ))}
                    </RadioGroup>
                  )}
                </div>
              </div>

              <Separator className="my-2" />

              <div className="flex gap-4">
                <div className="w-[25%]">
                  <Label>세금공제</Label>
                </div>
                <div className="w-[75%]">
                  {modalMode === 'view' ? (
                    <Input 
                      value={getCodeName(taxOptions, formData.con_tax)} 
                      disabled
                      className="bg-slate-100"
                    />
                  ) : (
                    <RadioGroup 
                      value={formData.con_tax || '1'}
                      onValueChange={(value) => setFormData({...formData, con_tax: value})}
                      className="flex gap-4"
                    >
                      {taxOptions.map((option) => (
                        <div key={option.code} className="flex items-center gap-2">
                          <RadioGroupItem value={option.code} id={`tax-${option.code}`} />
                          <Label htmlFor={`tax-${option.code}`} className="cursor-pointer font-normal">{option.codenm}</Label>
                        </div>
                      ))}
                    </RadioGroup>
                  )}
                </div>
              </div>

              <Separator className="my-2" />

              <div className="flex gap-4">
                <div className="w-[25%]">
                  <Label>대상국적</Label>
                </div>
                <div className="w-[75%]">
                  {modalMode === 'view' ? (
                    <Input 
                      value={getCodeName(conOptions, formData.con_con)} 
                      disabled
                      className="bg-slate-100"
                    />
                  ) : (
                    <RadioGroup 
                      value={formData.con_con || '1'}
                      onValueChange={(value) => setFormData({...formData, con_con: value})}
                      className="flex gap-4"
                    >
                      {conOptions.map((option) => (
                        <div key={option.code} className="flex items-center gap-2">
                          <RadioGroupItem value={option.code} id={`con-${option.code}`} />
                          <Label htmlFor={`con-${option.code}`} className="cursor-pointer font-normal">{option.codenm}</Label>
                        </div>
                      ))}
                    </RadioGroup>
                  )}
                </div>
              </div>

              <Separator className="my-2" />

              <div className="flex gap-4">
                <div className="w-[25%]">
                  <Label>연락처</Label>
                </div>
                <div className="w-[75%]">
                  <Input 
                    value={formData.contact} 
                    onChange={(e) => setFormData({...formData, contact: e.target.value.replace(/\D/g, '')})}
                    disabled={modalMode === 'view'}
                    placeholder="숫자만 입력"
                  />
                </div>
              </div>

              <Separator className="my-2" />

              <div className="w-full">
                <Textarea 
                  value={formData.memo} 
                  onChange={(e) => setFormData({...formData, memo: e.target.value})}
                  disabled={modalMode === 'view'}
                  rows={3}
                  placeholder="메모"
                />
              </div>

              <Separator className="my-2" />

              <div className="flex gap-4">
                <div className="w-[25%]">
                  <Label>상태</Label>
                </div>
                <div className="w-[75%]">
                  {modalMode === 'view' ? (
                    <Input 
                      value={getCodeName(statusOptions, formData.status)} 
                      disabled
                      className="bg-slate-100"
                    />
                  ) : (
                    <RadioGroup 
                      value={formData.status}
                      onValueChange={(value) => setFormData({...formData, status: value})}
                      className="flex gap-4"
                    >
                      {statusOptions.map((option) => (
                        <div key={option.code} className="flex items-center gap-2">
                          <RadioGroupItem value={option.code} id={`status-${option.code}`} />
                          <Label htmlFor={`status-${option.code}`} className="cursor-pointer font-normal">{option.codenm}</Label>
                        </div>
                      ))}
                    </RadioGroup>
                  )}
                </div>
              </div>

              <Separator className="my-2" />
            </div>
          )}

          <DialogFooter className="flex gap-2">
            {(modalMode === 'edit' || modalMode === 'view') && formData?.idx && (
              <Button 
                onClick={async () => {
                  setSelectedJobIdx(formData.idx || null);
                  setApplicantsLoading(true);
                  setApplicants([]);
                  setSelectedApplicants(new Set());
                  setNotificationMessage('');
                  try {
                    const res = await fetch(`/api/jobs/${formData.idx}/applicants`);
                    if (res.ok) {
                      const data = await res.json();
                      setApplicants(Array.isArray(data) ? data : []);
                    }
                  } catch (error) {
                    console.error('Failed to load applicants:', error);
                  } finally {
                    setApplicantsLoading(false);
                    setShowApplicantsModal(true);
                  }
                }}
                disabled={applicantCount === 0}
                variant={applicantCount > 0 ? "default" : "outline"}
              >
                지원자보기 ({applicantCount})
              </Button>
            )}
            {modalMode !== 'view' && (
              <Button onClick={handleSaveJob} disabled={isLoading}>
                저장
              </Button>
            )}
            {modalMode === 'view' && formData?.idx && (
              <Button onClick={() => handleEditJob(formData)} variant="outline">
                수정
              </Button>
            )}
            <Button onClick={() => setModalOpen(false)} variant="outline">
              닫기
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      )}

      {showApplicantsModal && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-[60] sm:p-4">
          <div className="bg-white rounded-t-2xl sm:rounded-lg shadow-lg w-full sm:max-w-2xl h-[85vh] sm:h-auto sm:max-h-[80vh] overflow-hidden flex flex-col relative">
            <div className="flex items-center justify-between p-3 sm:p-4 border-b">
              <div className="w-12 h-1 bg-gray-300 rounded-full absolute top-2 left-1/2 -translate-x-1/2 sm:hidden" />
              <h2 className="text-lg font-bold">{jobs.find(job => job.idx === selectedJobIdx)?.title || '지원자 목록'}</h2>
              <button
                onClick={() => setShowApplicantsModal(false)}
                className="px-4 py-2 text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 rounded-md transition-colors"
              >
                닫기
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto pb-8">
              {applicantsLoading ? (
                <div className="flex items-center justify-center h-32 text-slate-500">
                  <Loader2 className="h-5 w-5 animate-spin mr-2" />
                  로딩 중...
                </div>
              ) : applicants.length === 0 ? (
                <div className="flex items-center justify-center h-32 text-slate-500">
                  지원자가 없습니다.
                </div>
              ) : (
                <table className="w-full">
                  <thead className="bg-gray-50 sticky top-0">
                    <tr>
                      <th className="px-3 py-2 text-center text-sm font-semibold text-gray-700 w-10">
                        <input
                          type="checkbox"
                          checked={applicants.length > 0 && selectedApplicants.size === applicants.length}
                          onChange={(e) => {
                            if (e.target.checked) {
                              const allIdxs = new Set(applicants.map(a => a.idx));
                              setSelectedApplicants(allIdxs);
                            } else {
                              setSelectedApplicants(new Set());
                            }
                          }}
                          className="w-4 h-4 cursor-pointer"
                        />
                      </th>
                      <th className="px-4 py-2 text-center text-sm font-semibold text-gray-700">지원자</th>
                      <th className="px-4 py-2 text-center text-sm font-semibold text-gray-700">전화번호</th>
                      <th className="px-4 py-2 text-center text-sm font-semibold text-gray-700">상태</th>
                      <th className="px-4 py-2 text-center text-sm font-semibold text-gray-700">일시</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {applicants.map((applicant) => (
                      <tr
                        key={applicant.idx}
                        className={applicant.status === 'S' ? 'bg-yellow-200' : applicant.status === 'C' ? 'bg-red-100' : ''}
                      >
                        <td className="px-3 py-3 text-center">
                          <input
                            type="checkbox"
                            checked={selectedApplicants.has(applicant.idx)}
                            onChange={(e) => {
                              const newSet = new Set(selectedApplicants);
                              if (e.target.checked) {
                                newSet.add(applicant.idx);
                              } else {
                                newSet.delete(applicant.idx);
                              }
                              setSelectedApplicants(newSet);
                            }}
                            className="w-4 h-4 cursor-pointer"
                          />
                        </td>
                        <td className="px-4 py-3 text-sm font-medium text-center">{applicant.username}</td>
                        <td className="px-4 py-3 text-sm text-center">{applicant.mb_hp || '-'}</td>
                        <td className="px-4 py-3 text-sm text-center">
                          <span className={`text-sm ${applicant.status === 'S' ? 'text-blue-600' : applicant.status === 'C' ? 'text-red-600' : 'text-gray-600'}`}>
                            {applicant.status === 'S' ? '지원' : applicant.status === 'C' ? '취소' : applicant.status === 'O' ? '수락' : applicant.status === 'R' ? '거절' : '기타'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-center">{applicant.regdate ? applicant.regdate.slice(0, 16).replace('T', ' ') : '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="border-t p-4 bg-gray-50">
              <div className="space-y-3">
                <div className="text-sm font-medium text-gray-700">
                  선택된 지원자: {selectedApplicants.size}명
                </div>
                <textarea
                  value={notificationMessage}
                  onChange={(e) => setNotificationMessage(e.target.value)}
                  placeholder="전송할 메시지를 입력하세요"
                  className="w-full p-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                />
                <button
                  onClick={async () => {
                    if (!notificationMessage.trim()) {
                      alert('메시지를 입력해주세요.');
                      return;
                    }
                    setSendingNotification(true);
                    try {
                      const response = await fetch('/api/work/send-notification', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          applicant_idxs: Array.from(selectedApplicants),
                          message: notificationMessage,
                          job_idx: selectedJobIdx
                        })
                      });
                      if (response.ok) {
                        alert('메시지를 전송했습니다.');
                        setSelectedApplicants(new Set());
                        setNotificationMessage('');
                      } else {
                        alert('전송에 실패했습니다.');
                      }
                    } catch (err) {
                      console.error('Failed to send notification:', err);
                      alert('전송 중 오류가 발생했습니다.');
                    } finally {
                      setSendingNotification(false);
                    }
                  }}
                  disabled={sendingNotification || !notificationMessage.trim() || selectedApplicants.size === 0}
                  className="w-full px-4 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                  {sendingNotification ? '전송 중...' : '전송'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
