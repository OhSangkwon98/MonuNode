import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth';
import { useLocation, useRoute } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LayoutDashboard, LogOut, ArrowLeft } from 'lucide-react';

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
}

export default function JobDetail() {
  const [match, params] = useRoute('/adm/job-detail/:idx');
  const idx = params?.idx || '';
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const { toast } = useToast();

  const [formData, setFormData] = useState<JobData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [payMethodOptions, setPayMethodOptions] = useState<Array<{code: string; codenm: string}>>([]);

  useEffect(() => {
    if (user && (user.mb_type === 'J' || user.mb_type === 'A' || user.mb_type === 'H') && idx && match) {
      loadJobDetail();
      loadPayMethodOptions();
    }
  }, [user, idx, match]);

  const loadPayMethodOptions = async () => {
    try {
      const res = await fetch('/api/codes/group/2');
      if (res.ok) {
        const data = await res.json();
        const filtered = data.filter((item: any) => parseInt(item.code) > 0);
        setPayMethodOptions(filtered);
      }
    } catch (error) {
      console.error("Failed to load pay method options", error);
    }
  };

  const loadJobDetail = async () => {
    try {
      setIsLoading(true);
      const res = await fetch(`/api/jobs/${idx}`);
      if (res.ok) {
        const data = await res.json();
        setFormData(data);
      } else {
        toast({
          variant: "destructive",
          title: "오류",
          description: "구인 정보를 불러올 수 없습니다."
        });
        setLocation('/adm/link-monu');
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "오류",
        description: "구인 정보를 불러오는 중 오류가 발생했습니다."
      });
      setLocation('/adm/link-monu');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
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
      const res = await fetch(`/api/jobs/${formData.idx}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        toast({
          title: "성공",
          description: "구인 정보가 저장되었습니다."
        });
        setIsEditing(false);
        loadJobDetail();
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

  const handleDelete = async () => {
    if (!confirm('삭제하시겠습니까?')) return;

    try {
      setIsLoading(true);
      const res = await fetch(`/api/jobs/${formData?.idx}`, { method: 'DELETE' });
      if (res.ok) {
        toast({
          title: "성공",
          description: "구인 정보가 삭제되었습니다."
        });
        setLocation('/adm/link-monu');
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

  if (isLoading && !formData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>로드 중...</div>
      </div>
    );
  }

  if (!formData) return null;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b h-16 flex items-center px-6 justify-between sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <div className="bg-slate-900 text-white p-1.5 rounded">
            <LayoutDashboard size={20} />
          </div>
          <h1 className="font-bold text-lg text-slate-900">구인정보 상세</h1>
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

      <main className="flex-1 p-6">
        <div className="max-w-2xl">
          <Button
            variant="ghost"
            onClick={() => setLocation('/adm/link-monu')}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            목록으로 돌아가기
          </Button>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>구인정보 상세</CardTitle>
              <div className="flex gap-2">
                {!isEditing && (
                  <Button onClick={() => setIsEditing(true)} variant="outline">
                    수정
                  </Button>
                )}
                {isEditing && (
                  <Button onClick={() => setIsEditing(false)} variant="outline">
                    취소
                  </Button>
                )}
                {isEditing && (
                  <Button onClick={handleSave} disabled={isLoading}>
                    저장
                  </Button>
                )}
                <Button onClick={handleDelete} variant="destructive" disabled={isLoading}>
                  삭제
                </Button>
              </div>
            </CardHeader>

            <CardContent>
              <div className="space-y-2">
                <div className="flex gap-4">
                  <div className="w-[25%]">
                    <Label>구인자명</Label>
                  </div>
                  <div className="w-[75%]">
                    <Input
                      value={formData.username}
                      onChange={(e) => setFormData({...formData, username: e.target.value})}
                      disabled={!isEditing}
                    />
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-[25%]">
                    <Label>제목</Label>
                  </div>
                  <div className="w-[75%]">
                    <Input
                      value={formData.title}
                      onChange={(e) => setFormData({...formData, title: e.target.value})}
                      disabled={!isEditing}
                    />
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-[25%]">
                    <Label>회사명</Label>
                  </div>
                  <div className="w-[75%]">
                    <Input
                      value={formData.comname}
                      onChange={(e) => setFormData({...formData, comname: e.target.value})}
                      disabled={!isEditing}
                    />
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-[25%]">
                    <Label>고객사명</Label>
                  </div>
                  <div className="w-[75%]">
                    <Input
                      value={formData.custname}
                      onChange={(e) => setFormData({...formData, custname: e.target.value})}
                      disabled={!isEditing}
                    />
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-[25%]">
                    <Label>주소1</Label>
                  </div>
                  <div className="w-[75%]">
                    <Input
                      value={formData.addr1}
                      onChange={(e) => setFormData({...formData, addr1: e.target.value})}
                      disabled={!isEditing}
                    />
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-[25%]">
                    <Label>주소2</Label>
                  </div>
                  <div className="w-[75%]">
                    <Input
                      value={formData.addr2}
                      onChange={(e) => setFormData({...formData, addr2: e.target.value})}
                      disabled={!isEditing}
                    />
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-[25%]">
                    <Label>시금</Label>
                  </div>
                  <div className="w-[75%]">
                    <Input
                      value={formData.paymoney}
                      onChange={(e) => setFormData({...formData, paymoney: e.target.value})}
                      disabled={!isEditing}
                    />
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-[25%]">
                    <Label>지급방법</Label>
                  </div>
                  <div className="w-[75%]">
                    <Select
                      value={formData.paymethod}
                      onValueChange={(value) => setFormData({...formData, paymethod: value})}
                      disabled={!isEditing}
                    >
                      <SelectTrigger>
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
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-[25%]">
                    <Label>근무날짜</Label>
                  </div>
                  <div className="w-[75%]">
                    <Input
                      value={formData.workdate}
                      onChange={(e) => setFormData({...formData, workdate: e.target.value})}
                      disabled={!isEditing}
                      placeholder="YYYYMMDD"
                    />
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-[25%]">
                    <Label>근무시작</Label>
                  </div>
                  <div className="w-[75%]">
                    <Input
                      value={formData.wfdate}
                      onChange={(e) => setFormData({...formData, wfdate: e.target.value})}
                      disabled={!isEditing}
                      placeholder="YYYYMMDDHHmm"
                    />
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-[25%]">
                    <Label>근무종료</Label>
                  </div>
                  <div className="w-[75%]">
                    <Input
                      value={formData.wtdate}
                      onChange={(e) => setFormData({...formData, wtdate: e.target.value})}
                      disabled={!isEditing}
                      placeholder="YYYYMMDDHHmm"
                    />
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-[25%]">
                    <Label>근무인원</Label>
                  </div>
                  <div className="w-[75%]">
                    <Input
                      value={formData.workcount}
                      onChange={(e) => setFormData({...formData, workcount: e.target.value})}
                      disabled={!isEditing}
                    />
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-[25%]">
                    <Label>상태</Label>
                  </div>
                  <div className="w-[75%]">
                    <Select
                      value={formData.status}
                      onValueChange={(value) => setFormData({...formData, status: value})}
                      disabled={!isEditing}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="W">승인대기</SelectItem>
                        <SelectItem value="A">승인</SelectItem>
                        <SelectItem value="D">삭제</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-[25%]">
                    <Label>연령제한</Label>
                  </div>
                  <div className="w-[75%]">
                    <Select
                      value={formData.con_age}
                      onValueChange={(value) => setFormData({...formData, con_age: value})}
                      disabled={!isEditing}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="N">제한없음</SelectItem>
                        <SelectItem value="Y">제한있음</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-[25%]">
                    <Label>성별</Label>
                  </div>
                  <div className="w-[75%]">
                    <Select
                      value={formData.con_sex}
                      onValueChange={(value) => setFormData({...formData, con_sex: value})}
                      disabled={!isEditing}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="M">남</SelectItem>
                        <SelectItem value="F">여</SelectItem>
                        <SelectItem value="A">무관</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-[25%]">
                    <Label>연락처</Label>
                  </div>
                  <div className="w-[75%]">
                    <Input
                      value={formData.contact}
                      onChange={(e) => setFormData({...formData, contact: e.target.value})}
                      disabled={!isEditing}
                    />
                  </div>
                </div>

                <div className="w-full">
                  <Textarea
                    value={formData.memo}
                    onChange={(e) => setFormData({...formData, memo: e.target.value})}
                    disabled={!isEditing}
                    rows={3}
                    placeholder="메모"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
