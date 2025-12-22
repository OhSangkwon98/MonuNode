import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { NaverAddressSearch } from '@/components/ui/naver-address-search';
import { 
  LayoutDashboard,
  LogOut, 
  Code,
  Users,
  Activity,
  Settings,
  Plus,
  Briefcase,
  Building2,
  ChevronDown,
  Mail
} from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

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
  mb_password?: string;
  mb_nick?: string;
  mb_sex?: string;
  mb_zip?: string;
  mb_sigungu?: string;
  mb_leave?: string;
  mb_type?: string;
  mb_comid?: string;
  mb_bank?: string;
  mb_country?: string;
  mb_adv?: string;
  mb_adv_etc?: string;
  mb_unid?: string;
}

export default function AdmLinkMember() {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [members, setMembers] = useState<MemberData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit' | 'view'>('add');
  const [formData, setFormData] = useState<Partial<MemberData>>({});
  const [pageSize, setPageSize] = useState(50);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalMembers, setTotalMembers] = useState(0);
  const [searchType, setSearchType] = useState('mb_name');
  const [searchValue, setSearchValue] = useState('');
  const [bankOptions, setBankOptions] = useState<Array<{code: string; codenm: string}>>([]);
  const [isSystemSettingsOpen, setIsSystemSettingsOpen] = useState(false);

  useEffect(() => {
    if (user && (user.mb_type === 'A' || user.mb_type === 'J' || user.mb_type === 'H')) {
      loadPageSize();
      loadMembers();
      loadBankOptions();
    }
  }, []);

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

  const loadBankOptions = async () => {
    try {
      const res = await fetch('/api/codes/group/6');
      if (res.ok) {
        const data = await res.json();
        const filtered = data.filter((item: any) => item.seq > 0);
        setBankOptions(filtered);
      }
    } catch (error) {
      console.error("Failed to load bank options", error);
    }
  };

  const loadMembers = async (page: number = 1) => {
    setIsLoading(true);
    try {
      const offset = (page - 1) * pageSize;
      const res = await fetch(`/api/members?limit=${pageSize}&offset=${offset}`);
      if (res.ok) {
        const data = await res.json();
        setMembers(data.members || []);
        setTotalMembers(data.total || 0);
        setCurrentPage(page);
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

  const handleAddClick = () => {
    setFormData({
      mb_id: '',
      mb_name: '',
      mb_personid: '',
      mb_hp: '',
      mb_addr1: '',
      mb_addr2: '',
      mb_bankno: '',
      mb_bankuser: '',
      mb_appr: 'Y',
      mb_level: '1.00',
      mb_wrkcnt: 0,
      mb_password: 'password123',
      mb_nick: '',
      mb_sex: 'M',
      mb_zip: '',
      mb_sigungu: '',
      mb_leave: '',
      mb_type: 'U',
      mb_comid: '',
      mb_bank: '',
      mb_country: 'L',
      mb_adv: '',
      mb_adv_etc: '',
    });
    setModalMode('add');
    setModalOpen(true);
  };

  const handleViewClick = (member: MemberData) => {
    setFormData(member);
    setModalMode('view');
    setModalOpen(true);
  };

  const handleEditClick = () => {
    setModalMode('edit');
  };

  const handleSave = async () => {
    if (!formData.mb_id || !formData.mb_name) {
      toast({
        variant: "destructive",
        title: "오류",
        description: "아이디와 이름은 필수입니다."
      });
      return;
    }

    try {
      setIsLoading(true);
      const method = formData.idx ? 'PATCH' : 'POST';
      const endpoint = formData.idx ? `/api/members/${formData.idx}` : '/api/members';
      
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        toast({
          title: "성공",
          description: formData.idx ? "회원이 수정되었습니다." : "회원이 생성되었습니다."
        });
        setModalOpen(false);
        loadMembers();
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "오류",
        description: "회원 저장 중 오류가 발생했습니다."
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getBankName = (code: string) => {
    const bank = bankOptions.find(b => b.code === code);
    return bank ? bank.codenm : code;
  };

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

  const filteredMembers = members.filter(member => {
    if (!searchValue) return true;
    
    switch(searchType) {
      case 'mb_id':
        return member.mb_id.toLowerCase().includes(searchValue.toLowerCase());
      case 'mb_name':
        return member.mb_name.toLowerCase().includes(searchValue.toLowerCase());
      case 'mb_hp':
        return member.mb_hp.includes(searchValue);
      default:
        return true;
    }
  });

  const startIdx = (currentPage - 1) * pageSize;
  const endIdx = startIdx + pageSize;
  const paginatedMembers = filteredMembers.slice(startIdx, endIdx);
  const totalPages = Math.ceil(filteredMembers.length / pageSize);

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
            <Button variant="secondary" className="w-full justify-start" onClick={() => loadMembers()}>
              <Users className="mr-2 h-4 w-4" />
              회원 관리
            </Button>
            <Button variant="ghost" className="w-full justify-start" onClick={() => setLocation('/adm/link-monu')}>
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
              <CardTitle>총 회원수: {filteredMembers.length}명</CardTitle>
              <Button size="sm" onClick={handleAddClick}>
                <Plus className="w-4 h-4 mr-2" />
                추가
              </Button>
            </CardHeader>
            <CardContent>
              <div className="mb-4 p-4 bg-slate-50 rounded-lg flex gap-3 items-center">
                <select
                  value={searchType}
                  onChange={(e) => {
                    setSearchType(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="border rounded px-3 py-2 text-sm"
                >
                  <option value="mb_name">이름</option>
                  <option value="mb_id">아이디</option>
                  <option value="mb_hp">전화번호</option>
                </select>
                <Input
                  placeholder="검색"
                  value={searchValue}
                  onChange={(e) => {
                    setSearchValue(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="text-sm"
                  style={{ width: '250px' }}
                />
              </div>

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
                    {filteredMembers.length === 0 ? (
                      <tr>
                        <td colSpan={10} className="text-center p-4 text-muted-foreground">
                          조회된 회원이 없습니다.
                        </td>
                      </tr>
                    ) : (
                      paginatedMembers.map((member, index) => (
                        <tr key={index} className="border-b hover:bg-slate-50">
                          <td className="p-2">{member.mb_id}</td>
                          <td className="p-2 cursor-pointer text-blue-600 hover:underline" onClick={() => handleViewClick(member)} data-testid={`text-name-${member.idx}`}>{member.mb_name}</td>
                          <td className="p-2">{member.mb_personid}</td>
                          <td className="p-2">{member.mb_hp}</td>
                          <td className="p-2">{`${member.mb_addr1} ${member.mb_addr2}`.trim()}</td>
                          <td className="p-2">{new Date(member.mb_datetime).toLocaleString('ko-KR')}</td>
                          <td className="p-2">{getBankName(member.mb_bankno)} ({member.mb_bankuser})</td>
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
              
              {filteredMembers.length > 0 && (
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

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto z-50">
          <DialogHeader>
            <DialogTitle>
              {modalMode === 'add' && '회원 추가'}
              {modalMode === 'edit' && '회원 수정'}
              {modalMode === 'view' && '회원 상세'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-2">
            <div className="flex gap-4">
              <div className="w-[25%]">
                <Label>아이디</Label>
              </div>
              <div className="w-[75%]">
                <Input 
                  value={formData.mb_id || ''} 
                  onChange={(e) => setFormData({...formData, mb_id: e.target.value})}
                  disabled={modalMode === 'view' || modalMode === 'edit'}
                  className={modalMode === 'view' ? 'bg-slate-100' : ''}
                />
              </div>
            </div>

            {modalMode !== 'view' && (
              <div className="flex gap-4">
                <div className="w-[25%]">
                  <Label>비밀번호</Label>
                </div>
                <div className="w-[75%]">
                  <Input 
                    type="password"
                    value={formData.mb_password || ''} 
                    onChange={(e) => setFormData({...formData, mb_password: e.target.value})}
                  />
                </div>
              </div>
            )}

            <div className="flex gap-4">
              <div className="w-[25%]">
                <Label>이름</Label>
              </div>
              <div className="w-[75%]">
                <Input 
                  value={formData.mb_name || ''} 
                  onChange={(e) => setFormData({...formData, mb_name: e.target.value})}
                  disabled={modalMode === 'view'}
                  className={modalMode === 'view' ? 'bg-slate-100' : ''}
                />
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-[25%]">
                <Label>닉네임</Label>
              </div>
              <div className="w-[75%]">
                <Input 
                  value={formData.mb_nick || ''} 
                  onChange={(e) => setFormData({...formData, mb_nick: e.target.value})}
                  disabled={modalMode === 'view'}
                  className={modalMode === 'view' ? 'bg-slate-100' : ''}
                />
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-[25%]">
                <Label>주민번호</Label>
              </div>
              <div className="w-[75%]">
                <Input 
                  value={formData.mb_personid || ''} 
                  onChange={(e) => setFormData({...formData, mb_personid: e.target.value})}
                  disabled={modalMode === 'view'}
                  className={modalMode === 'view' ? 'bg-slate-100' : ''}
                />
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-[25%]">
                <Label>휴대폰</Label>
              </div>
              <div className="w-[75%]">
                <Input 
                  value={formData.mb_hp || ''} 
                  onChange={(e) => setFormData({...formData, mb_hp: e.target.value})}
                  disabled={modalMode === 'view'}
                  className={modalMode === 'view' ? 'bg-slate-100' : ''}
                />
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-[25%]">
                <Label>주소</Label>
              </div>
              <div className="w-[75%]">
                {modalMode === 'view' ? (
                  <Input 
                    value={formData.mb_addr1 || ''} 
                    disabled
                    className="bg-slate-100"
                  />
                ) : (
                  <NaverAddressSearch
                    value={formData.mb_addr1 || ''}
                    onChange={(address) => setFormData({...formData, mb_addr1: address})}
                    placeholder="주소 검색"
                    data-testid="input-mb-addr1"
                  />
                )}
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-[25%]">
                <Label>상세주소</Label>
              </div>
              <div className="w-[75%]">
                <Input 
                  value={formData.mb_addr2 || ''} 
                  onChange={(e) => setFormData({...formData, mb_addr2: e.target.value})}
                  disabled={modalMode === 'view'}
                  className={modalMode === 'view' ? 'bg-slate-100' : ''}
                />
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-[25%]">
                <Label>은행</Label>
              </div>
              <div className="w-[75%]">
                {modalMode === 'view' ? (
                  <Input 
                    value={getBankName(formData.mb_bankno || '')}
                    disabled
                    className="bg-slate-100"
                  />
                ) : (
                  <Select 
                    value={formData.mb_bankno || ''}
                    onValueChange={(value) => setFormData({...formData, mb_bankno: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="은행을 선택하세요" />
                    </SelectTrigger>
                    <SelectContent>
                      {bankOptions.map((option) => (
                        <SelectItem key={option.code} value={option.code}>
                          {option.codenm}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-[25%]">
                <Label>계좌명의자</Label>
              </div>
              <div className="w-[75%]">
                <Input 
                  value={formData.mb_bankuser || ''} 
                  onChange={(e) => setFormData({...formData, mb_bankuser: e.target.value})}
                  disabled={modalMode === 'view'}
                  className={modalMode === 'view' ? 'bg-slate-100' : ''}
                />
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-[25%]">
                <Label>상태</Label>
              </div>
              <div className="w-[75%]">
                {modalMode === 'view' ? (
                  <Input 
                    value={formData.mb_appr === 'Y' ? '승인' : formData.mb_appr === 'N' ? '대기' : formData.mb_appr === 'S' ? '중지' : '탈퇴'}
                    disabled
                    className="bg-slate-100"
                  />
                ) : (
                  <Select 
                    value={formData.mb_appr || 'Y'}
                    onValueChange={(value) => setFormData({...formData, mb_appr: value})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="N">승인대기</SelectItem>
                      <SelectItem value="Y">승인</SelectItem>
                      <SelectItem value="S">중지</SelectItem>
                      <SelectItem value="E">탈퇴</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-[25%]">
                <Label>등급</Label>
              </div>
              <div className="w-[75%]">
                <Input 
                  type="number"
                  step="0.01"
                  value={formData.mb_level || '1.00'} 
                  onChange={(e) => setFormData({...formData, mb_level: e.target.value})}
                  disabled={modalMode === 'view'}
                  className={modalMode === 'view' ? 'bg-slate-100' : ''}
                />
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-[25%]">
                <Label>출역횟수</Label>
              </div>
              <div className="w-[75%]">
                <Input 
                  type="number"
                  value={formData.mb_wrkcnt || 0} 
                  disabled
                  className="bg-slate-100"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t">
            {modalMode === 'view' && (
              <Button onClick={handleEditClick} variant="outline">
                수정
              </Button>
            )}
            {modalMode !== 'view' && (
              <Button onClick={handleSave} disabled={isLoading}>
                저장
              </Button>
            )}
            <Button onClick={() => setModalOpen(false)} variant="outline">
              닫기
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
