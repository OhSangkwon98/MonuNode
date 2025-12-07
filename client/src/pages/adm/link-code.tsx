import React, { useState } from 'react';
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
  ArrowRight,
  Plus,
  Trash2,
  Edit2,
  ChevronLeft
} from 'lucide-react';

interface CodeData {
  idx?: number;
  group: number;
  code: string;
  codenm: string;
  codeval: string;
  seq: number;
  used: string;
}

const GROUPS = [
  { id: 0, name: '성별' },
  { id: 1, name: '국적' },
];

export default function AdmLinkCode() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [step, setStep] = useState(1);
  const [selectedGroup, setSelectedGroup] = useState<number | null>(null);
  const [codes, setCodes] = useState<CodeData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<CodeData | null>(null);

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

  const loadCodes = async (groupId: number) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/codes/group/${groupId}`);
      if (res.ok) {
        const data = await res.json();
        setCodes(data.sort((a: CodeData, b: CodeData) => a.seq - b.seq));
        setSelectedGroup(groupId);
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

  const handleAddCode = () => {
    if (!selectedGroup) return;
    const newCode: CodeData = {
      group: selectedGroup,
      code: '',
      codenm: '',
      codeval: '',
      seq: codes.length,
      used: 'Y'
    };
    setCodes([...codes, newCode]);
    setEditingIdx(codes.length);
    setEditForm(newCode);
  };

  const handleSaveCode = async (index: number) => {
    if (!editForm) return;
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
        const updatedCodes = [...codes];
        updatedCodes[index] = savedCode;
        setCodes(updatedCodes);
        setEditingIdx(null);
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

  const handleDeleteCode = async (index: number) => {
    const code = codes[index];
    if (!code.idx) {
      setCodes(codes.filter((_, i) => i !== index));
      return;
    }
    try {
      setIsLoading(true);
      const res = await fetch(`/api/codes/${code.idx}`, { method: 'DELETE' });
      if (res.ok) {
        setCodes(codes.filter((_, i) => i !== index));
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
            <Button variant="secondary" className="w-full justify-start">
              <Code className="mr-2 h-4 w-4" />
              코드 관리
            </Button>
          </nav>
        </aside>

        <main className="flex-1 p-6 overflow-auto">
          {step === 1 ? (
            <div>
              <h2 className="text-2xl font-bold mb-6">코드 관리</h2>
              <div className="grid gap-4 md:grid-cols-2 max-w-2xl">
                {GROUPS.map((group) => (
                  <Card key={group.id} className="cursor-pointer hover:shadow-md transition-shadow" 
                    onClick={() => loadCodes(group.id)}>
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-bold text-lg">{group.name}</h3>
                          <p className="text-sm text-muted-foreground">코드 관리</p>
                        </div>
                        <ArrowRight className="w-5 h-5 text-muted-foreground" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center gap-4 mb-6">
                <Button variant="ghost" size="sm" onClick={() => {
                  setStep(1);
                  setSelectedGroup(null);
                  setEditingIdx(null);
                  setEditForm(null);
                }}>
                  <ChevronLeft className="w-4 h-4" />
                  돌아가기
                </Button>
                <h2 className="text-2xl font-bold">
                  {GROUPS.find(g => g.id === selectedGroup)?.name} 코드 관리
                </h2>
              </div>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>코드 목록</CardTitle>
                  <Button size="sm" onClick={handleAddCode}>
                    <Plus className="w-4 h-4 mr-2" />
                    추가
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {codes.length === 0 ? (
                      <p className="text-muted-foreground text-center py-8">코드가 없습니다.</p>
                    ) : (
                      codes.map((code, index) => (
                        <div key={index} className="flex items-center gap-2 p-3 border rounded-lg bg-white hover:bg-slate-50">
                          {editingIdx === index ? (
                            <>
                              <Input
                                placeholder="코드"
                                value={editForm?.code || ''}
                                onChange={(e) => setEditForm(editForm ? { ...editForm, code: e.target.value } : null)}
                                className="flex-1 h-8"
                              />
                              <Input
                                placeholder="코드명"
                                value={editForm?.codenm || ''}
                                onChange={(e) => setEditForm(editForm ? { ...editForm, codenm: e.target.value } : null)}
                                className="flex-1 h-8"
                              />
                              <Input
                                placeholder="값"
                                value={editForm?.codeval || ''}
                                onChange={(e) => setEditForm(editForm ? { ...editForm, codeval: e.target.value } : null)}
                                className="flex-1 h-8"
                              />
                              <Button size="sm" variant="default" onClick={() => handleSaveCode(index)} disabled={isLoading}>
                                저장
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => {
                                setEditingIdx(null);
                                setEditForm(null);
                              }}>
                                취소
                              </Button>
                            </>
                          ) : (
                            <>
                              <div className="flex-1">
                                <div className="font-medium">{code.codenm}</div>
                                <div className="text-sm text-muted-foreground">{code.codeval}</div>
                              </div>
                              <Button size="sm" variant="ghost" onClick={() => {
                                setEditingIdx(index);
                                setEditForm(code);
                              }}>
                                <Edit2 className="w-4 h-4" />
                              </Button>
                              <Button size="sm" variant="ghost" onClick={() => handleDeleteCode(index)}>
                                <Trash2 className="w-4 h-4 text-destructive" />
                              </Button>
                            </>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
