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
  Plus,
  Trash2,
  Edit2,
  ChevronLeft,
  ArrowUp,
  ArrowDown,
  Users,
  Activity,
  Settings,
  Briefcase,
  Building2,
  ChevronDown
} from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

interface CodeData {
  idx?: number;
  group: number;
  code: string;
  codenm: string;
  codeval: string;
  seq: number;
  used: string;
}

export default function AdmLinkCode() {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [step, setStep] = useState(1);
  const [parentCodes, setParentCodes] = useState<CodeData[]>([]);
  const [childCodes, setChildCodes] = useState<CodeData[]>([]);
  const [selectedParent, setSelectedParent] = useState<CodeData | null>(null);
  const [selectedParentIdx, setSelectedParentIdx] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [editingParentIdx, setEditingParentIdx] = useState<number | null>(null);
  const [editingChildIdx, setEditingChildIdx] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<Partial<CodeData> | null>(null);
  const [isSystemSettingsOpen, setIsSystemSettingsOpen] = useState(false);

  useEffect(() => {
    if (user && (user.mb_type === 'A' || user.mb_type === 'J' || user.mb_type === 'H')) {
      loadParentCodes();
    }
  }, []);

  const loadParentCodes = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/codes/parent');
      if (res.ok) {
        const data = await res.json();
        setParentCodes(data.sort((a: CodeData, b: CodeData) => a.group - b.group));
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "오류",
        description: "코드를 불러오는 중 오류가 발생했습니다."
      });
    } finally {
      setIsLoading(false);
    }
  };

  const loadChildCodes = async (parent: CodeData, index: number) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/codes/group/${parent.group}/children`);
      if (res.ok) {
        const data = await res.json();
        setChildCodes(data.sort((a: CodeData, b: CodeData) => a.seq - b.seq));
        setSelectedParent(parent);
        setSelectedParentIdx(index);
        setStep(2);
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "오류",
        description: "코드를 불러오는 중 오류가 발생했습니다."
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddCode = (isParent: boolean) => {
    const newCode: Partial<CodeData> = {
      group: isParent ? 0 : selectedParent?.group || 0,
      code: isParent ? '0' : (selectedParent?.code || ''),
      codenm: '',
      codeval: '',
      seq: isParent ? 0 : (childCodes).length,
      used: 'Y'
    };
    
    if (isParent) {
      setParentCodes([...parentCodes, newCode as CodeData]);
      setEditingParentIdx(parentCodes.length);
    } else {
      setChildCodes([...childCodes, newCode as CodeData]);
      setEditingChildIdx(childCodes.length);
    }
    setEditForm(newCode);
  };

  const handleSaveCode = async (index: number, isParent: boolean) => {
    if (!editForm?.codenm) {
      toast({
        variant: "destructive",
        title: "오류",
        description: "코드명을 입력해주세요."
      });
      return;
    }

    try {
      setIsLoading(true);
      const method = editForm.idx ? 'PATCH' : 'POST';
      const endpoint = editForm.idx ? `/api/codes/${editForm.idx}` : '/api/codes';
      
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm)
      });

      if (res.ok) {
        const savedCode = await res.json();
        if (isParent) {
          const updated = [...parentCodes];
          updated[index] = savedCode;
          setParentCodes(updated);
          setEditingParentIdx(null);
        } else {
          const updated = [...childCodes];
          updated[index] = savedCode;
          setChildCodes(updated);
          setEditingChildIdx(null);
        }
        setEditForm(null);
        toast({
          title: "성공",
          description: "코드가 저장되었습니다."
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "오류",
        description: "코드를 저장하는 중 오류가 발생했습니다."
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteCode = async (index: number, isParent: boolean) => {
    const code = isParent ? parentCodes[index] : childCodes[index];
    if (!code.idx) {
      if (isParent) {
        setParentCodes(parentCodes.filter((_, i) => i !== index));
      } else {
        setChildCodes(childCodes.filter((_, i) => i !== index));
      }
      return;
    }

    try {
      setIsLoading(true);
      const res = await fetch(`/api/codes/${code.idx}`, { method: 'DELETE' });
      if (res.ok) {
        if (isParent) {
          setParentCodes(parentCodes.filter((_, i) => i !== index));
        } else {
          setChildCodes(childCodes.filter((_, i) => i !== index));
        }
        toast({
          title: "성공",
          description: "코드가 삭제되었습니다."
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "오류",
        description: "코드를 삭제하는 중 오류가 발생했습니다."
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangeSeq = async (index: number, direction: 'up' | 'down', isParent: boolean) => {
    const codes = isParent ? parentCodes : childCodes;
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === codes.length - 1)) {
      return;
    }

    const newIndex = direction === 'up' ? index - 1 : index + 1;
    const updated = [...codes];
    [updated[index].seq, updated[newIndex].seq] = [updated[newIndex].seq, updated[index].seq];
    [updated[index], updated[newIndex]] = [updated[newIndex], updated[index]];

    if (isParent) {
      setParentCodes(updated);
    } else {
      setChildCodes(updated);
    }

    // Save seq to backend
    try {
      await fetch(`/api/codes/${updated[index].idx}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ seq: updated[index].seq })
      });
      await fetch(`/api/codes/${updated[newIndex].idx}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ seq: updated[newIndex].seq })
      });
    } catch (error) {
      console.error('Failed to update seq');
    }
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
                  onClick={() => {
                    setLocation('/adm/settings/code');
                    setSelectedParent(null);
                    setSelectedParentIdx(null);
                    setChildCodes([]);
                  }}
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
              </CollapsibleContent>
            </Collapsible>
          </nav>
        </aside>

        <main className="flex-1 p-6 overflow-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 1단계: 부모 코드 */}
            <div>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>코드 분류</CardTitle>
                  <Button size="sm" onClick={() => handleAddCode(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    추가
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="border-b bg-slate-50">
                        <tr>
                          <th className="text-left p-2 font-bold">코드명</th>
                          <th className="text-center p-2 font-bold">그룹</th>
                          <th className="text-center p-2 font-bold">사용여부</th>
                          <th className="text-center p-2 font-bold">작업</th>
                        </tr>
                      </thead>
                      <tbody>
                        {parentCodes.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="text-center p-4 text-muted-foreground">
                              코드 분류가 없습니다.
                            </td>
                          </tr>
                        ) : (
                          parentCodes.map((code, index) => (
                            <tr key={index} className={`border-b hover:bg-slate-50 ${selectedParentIdx === index ? 'bg-blue-50' : ''}`}>
                              {editingParentIdx === index ? (
                                <>
                                  <td className="p-2">
                                    <Input
                                      value={editForm?.codenm || ''}
                                      onChange={(e) => setEditForm({ ...editForm, codenm: e.target.value })}
                                      className="h-8"
                                    />
                                  </td>
                                  <td className="p-2 text-center">
                                    <Input
                                      type="number"
                                      value={editForm?.group || 0}
                                      onChange={(e) => setEditForm({ ...editForm, group: parseInt(e.target.value) })}
                                      className="h-8"
                                    />
                                  </td>
                                  <td className="p-2 text-center" style={{ display: 'none' }}>
                                    <Input
                                      type="number"
                                      value={0}
                                      className="h-8"
                                    />
                                  </td>
                                  <td className="p-2 text-center">
                                    <select className="border rounded px-2 py-1 h-8" value={editForm?.used || 'Y'} onChange={(e) => setEditForm({ ...editForm, used: e.target.value })}>
                                      <option value="Y">사용</option>
                                      <option value="N">미사용</option>
                                    </select>
                                  </td>
                                  <td className="p-2 text-center space-x-1">
                                    <Button size="sm" variant="default" onClick={() => handleSaveCode(index, true)} disabled={isLoading}>
                                      저장
                                    </Button>
                                    <Button size="sm" variant="outline" onClick={() => {
                                      setEditingParentIdx(null);
                                      setEditForm(null);
                                    }}>
                                      취소
                                    </Button>
                                  </td>
                                </>
                              ) : (
                                <>
                                  <td className="p-2 font-medium cursor-pointer hover:text-blue-600" onClick={() => loadChildCodes(code, index)}>
                                    {code.codenm}
                                  </td>
                                  <td className="p-2 text-center">{code.group}</td>
                                  <td className="p-2 text-center">{code.used === 'Y' ? '사용' : '미사용'}</td>
                                  <td className="p-2 text-center space-x-1">
                                    <Button size="sm" variant="ghost" onClick={() => {
                                      setEditingParentIdx(index);
                                      setEditForm(code);
                                    }}>
                                      <Edit2 className="w-4 h-4" />
                                    </Button>
                                  </td>
                                </>
                              )}
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* 2단계: 자식 코드 */}
            {selectedParent && (
            <div>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>코드 목록</CardTitle>
                  <Button size="sm" onClick={() => handleAddCode(false)}>
                    <Plus className="w-4 h-4 mr-2" />
                    추가
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="border-b bg-slate-50">
                        <tr>
                          <th className="text-left p-2 font-bold">코드명</th>
                          <th className="text-left p-2 font-bold">코드</th>
                          <th className="text-center p-2 font-bold">순번</th>
                          <th className="text-center p-2 font-bold">사용여부</th>
                          <th className="text-left p-2 font-bold">변수</th>
                          <th className="text-center p-2 font-bold">작업</th>
                        </tr>
                      </thead>
                      <tbody>
                        {childCodes.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="text-center p-4 text-muted-foreground">
                              코드가 없습니다.
                            </td>
                          </tr>
                        ) : (
                          childCodes.map((code, index) => (
                            <tr key={index} className="border-b hover:bg-slate-50">
                              {editingChildIdx === index ? (
                                <>
                                  <td className="p-2">
                                    <Input
                                      value={editForm?.codenm || ''}
                                      onChange={(e) => setEditForm({ ...editForm, codenm: e.target.value })}
                                      className="h-8"
                                    />
                                  </td>
                                  <td className="p-2">
                                    <Input
                                      value={editForm?.code || ''}
                                      onChange={(e) => setEditForm({ ...editForm, code: e.target.value })}
                                      className="h-8"
                                    />
                                  </td>
                                  <td className="p-2 text-center">
                                    <Input
                                      type="number"
                                      value={editForm?.seq || 0}
                                      onChange={(e) => setEditForm({ ...editForm, seq: parseInt(e.target.value) })}
                                      className="h-8"
                                    />
                                  </td>
                                  <td className="p-2 text-center">
                                    <select className="border rounded px-2 py-1 h-8" value={editForm?.used || 'Y'} onChange={(e) => setEditForm({ ...editForm, used: e.target.value })}>
                                      <option value="Y">사용</option>
                                      <option value="N">미사용</option>
                                    </select>
                                  </td>
                                  <td className="p-2">
                                    <Input
                                      value={editForm?.codeval || ''}
                                      onChange={(e) => setEditForm({ ...editForm, codeval: e.target.value })}
                                      className="h-8"
                                    />
                                  </td>
                                  <td className="p-2 text-center space-x-1">
                                    <Button size="sm" variant="default" onClick={() => handleSaveCode(index, false)} disabled={isLoading}>
                                      저장
                                    </Button>
                                    <Button size="sm" variant="outline" onClick={() => {
                                      setEditingChildIdx(null);
                                      setEditForm(null);
                                    }}>
                                      취소
                                    </Button>
                                  </td>
                                </>
                              ) : (
                                <>
                                  <td className="p-2 font-medium">{code.codenm}</td>
                                  <td className="p-2">{code.code}</td>
                                  <td className="p-2 text-center">{code.seq}</td>
                                  <td className="p-2 text-center">{code.used === 'Y' ? '사용' : '미사용'}</td>
                                  <td className="p-2">{code.codeval}</td>
                                  <td className="p-2 text-center space-x-1">
                                    <Button size="sm" variant="ghost" onClick={() => {
                                      setEditingChildIdx(index);
                                      setEditForm(code);
                                    }}>
                                      <Edit2 className="w-4 h-4" />
                                    </Button>
                                    <Button size="sm" variant="ghost" onClick={() => handleChangeSeq(index, 'up', false)}>
                                      <ArrowUp className="w-4 h-4" />
                                    </Button>
                                    <Button size="sm" variant="ghost" onClick={() => handleChangeSeq(index, 'down', false)}>
                                      <ArrowDown className="w-4 h-4" />
                                    </Button>
                                  </td>
                                </>
                              )}
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
