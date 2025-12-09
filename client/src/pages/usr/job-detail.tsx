import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth';
import { useLocation, useParams } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { 
  Home, 
  ArrowLeft,
  Navigation,
  CheckCircle
} from 'lucide-react';
import type { Job } from '@shared/schema';

export default function UsrJobDetail() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const params = useParams<{ idx: string }>();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [payMethodOptions, setPayMethodOptions] = useState<Array<{code: string; codenm: string}>>([]);
  const [statusOptions, setStatusOptions] = useState<Array<{code: string; codenm: string}>>([]);
  const [ageRestrictionOptions, setAgeRestrictionOptions] = useState<Array<{code: string; codenm: string}>>([]);
  const [genderOptions, setGenderOptions] = useState<Array<{code: string; codenm: string}>>([]);
  const [beeOptions, setBeeOptions] = useState<Array<{code: string; codenm: string}>>([]);
  const [parOptions, setParOptions] = useState<Array<{code: string; codenm: string}>>([]);
  const [bloOptions, setBloOptions] = useState<Array<{code: string; codenm: string}>>([]);
  const [taxOptions, setTaxOptions] = useState<Array<{code: string; codenm: string}>>([]);
  const [conOptions, setConOptions] = useState<Array<{code: string; codenm: string}>>([]);

  useEffect(() => {
    loadCodeOptions();
    if (params.idx) {
      fetchJobDetail(params.idx);
    }
  }, [params.idx]);

  const loadCodeOptions = async () => {
    try {
      const [payRes, statusRes, ageRes, genderRes, beeRes, parRes, bloRes, taxRes, conRes] = await Promise.all([
        fetch('/api/codes/group/2'),
        fetch('/api/codes/group/3'),
        fetch('/api/codes/group/4'),
        fetch('/api/codes/group/5'),
        fetch('/api/codes/group/7'),
        fetch('/api/codes/group/8'),
        fetch('/api/codes/group/10'),
        fetch('/api/codes/group/9'),
        fetch('/api/codes/group/11')
      ]);

      if (payRes.ok) {
        const data = await payRes.json();
        setPayMethodOptions(data.filter((item: any) => parseInt(item.code) > 0));
      }
      if (statusRes.ok) {
        const data = await statusRes.json();
        setStatusOptions(data.filter((item: any) => item.seq !== 0));
      }
      if (ageRes.ok) {
        const data = await ageRes.json();
        setAgeRestrictionOptions(data.filter((item: any) => item.seq !== 0));
      }
      if (genderRes.ok) {
        const data = await genderRes.json();
        setGenderOptions(data.filter((item: any) => item.seq !== 0));
      }
      if (beeRes.ok) {
        const data = await beeRes.json();
        setBeeOptions(data.filter((item: any) => item.seq > 0));
      }
      if (parRes.ok) {
        const data = await parRes.json();
        setParOptions(data.filter((item: any) => item.seq > 0));
      }
      if (bloRes.ok) {
        const data = await bloRes.json();
        setBloOptions(data.filter((item: any) => item.seq > 0));
      }
      if (taxRes.ok) {
        const data = await taxRes.json();
        setTaxOptions(data.filter((item: any) => item.seq > 0));
      }
      if (conRes.ok) {
        const data = await conRes.json();
        setConOptions(data.filter((item: any) => item.seq > 0));
      }
    } catch (error) {
      console.error("Failed to load code options", error);
    }
  };

  const fetchJobDetail = async (idx: string) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/jobs/${idx}`);
      if (!response.ok) {
        throw new Error('구인 정보를 불러올 수 없습니다.');
      }
      const data = await response.json();
      setJob(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const getCodeName = (options: Array<{code: string; codenm: string}>, code: string) => {
    const found = options.find(opt => opt.code === code);
    return found ? found.codenm : code;
  };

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

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b shadow-sm sticky top-0 z-10">
        <div className="px-4 h-16 flex items-center justify-between">
          <button 
            onClick={() => setLocation('/usr/dashboard')}
            className="bg-blue-600 text-white p-1.5 rounded-full hover:bg-blue-700"
          >
            <Home size={20} />
          </button>

          <div className="flex items-center gap-2">
            <Button
              onClick={() => setLocation('/usr/job-staff')}
              variant="outline"
              size="sm"
              className="text-sm"
            >
              구인정보
            </Button>
            <Button
              onClick={() => setLocation('/usr/job-my')}
              variant="outline"
              size="sm"
              className="text-sm"
            >
              나의모누
            </Button>
            <Button
              onClick={() => setLocation('/usr/job-seek')}
              variant="outline"
              size="sm"
              className="text-sm"
            >
              구직정보
            </Button>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-sm font-medium text-slate-900">{user.mb_name}</div>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center gap-2 mb-6">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => window.history.back()}
            >
              <ArrowLeft size={16} className="mr-1" />
              뒤로
            </Button>
            <Button 
              variant="default" 
              size="sm"
              className="bg-blue-600 hover:bg-blue-700"
              onClick={() => {/* TODO: 일선택 기능 */}}
            >
              <CheckCircle size={16} className="mr-1" />
              일선택
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => {
                if (job?.lat && job?.lng) {
                  window.open(`https://map.kakao.com/link/to/${encodeURIComponent(job.addr1 || '목적지')},${job.lat},${job.lng}`, '_blank');
                } else if (job?.addr1) {
                  window.open(`https://map.kakao.com/link/search/${encodeURIComponent(job.addr1)}`, '_blank');
                }
              }}
            >
              <Navigation size={16} className="mr-1" />
              길찾기
            </Button>
          </div>

          {loading && (
            <div className="text-center py-12 text-slate-500">
              로딩 중...
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-lg mb-6">
              {error}
            </div>
          )}

          {!loading && !error && job && (
            <Card>
              <CardHeader>
                <CardTitle data-testid="job-detail-title">{job.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex gap-4">
                  <div className="w-[25%]">
                    <Label className="text-slate-500">구인자명</Label>
                  </div>
                  <div className="w-[75%]">
                    <span data-testid="job-detail-username">{job.username}</span>
                  </div>
                </div>

                <Separator />

                <div className="flex gap-4">
                  <div className="w-[25%]">
                    <Label className="text-slate-500">회사명</Label>
                  </div>
                  <div className="w-[75%]">
                    <span data-testid="job-detail-comname">{job.comname}</span>
                  </div>
                </div>

                <Separator />

                <div className="flex gap-4">
                  <div className="w-[25%]">
                    <Label className="text-slate-500">고객사명</Label>
                  </div>
                  <div className="w-[75%]">
                    <span data-testid="job-detail-custname">{job.custname}</span>
                  </div>
                </div>

                <Separator />

                <div className="flex gap-4">
                  <div className="w-[25%]">
                    <Label className="text-slate-500">주소</Label>
                  </div>
                  <div className="w-[75%]">
                    <span data-testid="job-detail-addr1">{job.addr1}</span>
                    {job.addr2 && <span className="ml-2">{job.addr2}</span>}
                  </div>
                </div>

                <Separator />

                <div className="flex gap-4">
                  <div className="w-[25%]">
                    <Label className="text-slate-500">급여</Label>
                  </div>
                  <div className="w-[75%]">
                    <span data-testid="job-detail-paymoney">{parseInt(job.paymoney || '0').toLocaleString()}원</span>
                  </div>
                </div>

                <Separator />

                <div className="flex gap-4">
                  <div className="w-[25%]">
                    <Label className="text-slate-500">지급방법</Label>
                  </div>
                  <div className="w-[75%]">
                    <span data-testid="job-detail-paymethod">{getCodeName(payMethodOptions, job.paymethod || '')}</span>
                  </div>
                </div>

                <Separator />

                <div className="flex gap-4">
                  <div className="w-[25%]">
                    <Label className="text-slate-500">근무 일시</Label>
                  </div>
                  <div className="w-[75%]">
                    <span data-testid="job-detail-workdate">
                      {job.workdate && job.wfdate && job.wtdate
                        ? `${job.workdate.slice(0, 4)}-${job.workdate.slice(4, 6)}-${job.workdate.slice(6, 8)} ${job.wfdate.slice(8, 10)}:${job.wfdate.slice(10, 12)} ~ ${job.wtdate.slice(8, 10)}:${job.wtdate.slice(10, 12)}`
                        : '-'
                      }
                    </span>
                  </div>
                </div>

                <Separator />

                <div className="flex gap-4">
                  <div className="w-[25%]">
                    <Label className="text-slate-500">근무인원</Label>
                  </div>
                  <div className="w-[75%]">
                    <span data-testid="job-detail-workcount">{job.workcount}명</span>
                  </div>
                </div>

                <Separator />

                <div className="flex gap-4">
                  <div className="w-[25%]">
                    <Label className="text-slate-500">상태</Label>
                  </div>
                  <div className="w-[75%]">
                    <span data-testid="job-detail-status">{getCodeName(statusOptions, job.status || '')}</span>
                  </div>
                </div>

                <Separator />

                <div className="flex gap-4">
                  <div className="w-[25%]">
                    <Label className="text-slate-500">연령제한</Label>
                  </div>
                  <div className="w-[75%]">
                    <span data-testid="job-detail-age">
                      {job.con_age === 'Y' 
                        ? `${job.con_fromage}세 ~ ${job.con_toage}세` 
                        : getCodeName(ageRestrictionOptions, job.con_age || '')}
                    </span>
                  </div>
                </div>

                <Separator />

                <div className="flex gap-4">
                  <div className="w-[25%]">
                    <Label className="text-slate-500">성별</Label>
                  </div>
                  <div className="w-[75%]">
                    <span data-testid="job-detail-sex">{getCodeName(genderOptions, job.con_sex || '')}</span>
                  </div>
                </div>

                <Separator />

                <div className="flex gap-4">
                  <div className="w-[25%]">
                    <Label className="text-slate-500">등급</Label>
                  </div>
                  <div className="w-[75%]">
                    <span data-testid="job-detail-level">{job.mlevel}.{job.slevel}</span>
                  </div>
                </div>

                <Separator />

                <div className="flex gap-4">
                  <div className="w-[25%]">
                    <Label className="text-slate-500">식비</Label>
                  </div>
                  <div className="w-[75%]">
                    <span data-testid="job-detail-bee">{getCodeName(beeOptions, job.con_bee || '')}</span>
                  </div>
                </div>

                <Separator />

                <div className="flex gap-4">
                  <div className="w-[25%]">
                    <Label className="text-slate-500">주차</Label>
                  </div>
                  <div className="w-[75%]">
                    <span data-testid="job-detail-par">{getCodeName(parOptions, job.con_par || '')}</span>
                  </div>
                </div>

                <Separator />

                <div className="flex gap-4">
                  <div className="w-[25%]">
                    <Label className="text-slate-500">혈압</Label>
                  </div>
                  <div className="w-[75%]">
                    <span data-testid="job-detail-blo">{getCodeName(bloOptions, job.con_blo || '')}</span>
                  </div>
                </div>

                <Separator />

                <div className="flex gap-4">
                  <div className="w-[25%]">
                    <Label className="text-slate-500">세금공제</Label>
                  </div>
                  <div className="w-[75%]">
                    <span data-testid="job-detail-tax">{getCodeName(taxOptions, job.con_tax || '')}</span>
                  </div>
                </div>

                <Separator />

                <div className="flex gap-4">
                  <div className="w-[25%]">
                    <Label className="text-slate-500">대상국적</Label>
                  </div>
                  <div className="w-[75%]">
                    <span data-testid="job-detail-con">{getCodeName(conOptions, job.con_con || '')}</span>
                  </div>
                </div>

                <Separator />

                <div className="flex gap-4">
                  <div className="w-[25%]">
                    <Label className="text-slate-500">연락처</Label>
                  </div>
                  <div className="w-[75%]">
                    <span data-testid="job-detail-contact">{job.contact || '-'}</span>
                  </div>
                </div>

                <Separator />

                <div className="flex gap-4">
                  <div className="w-[25%]">
                    <Label className="text-slate-500">메모</Label>
                  </div>
                  <div className="w-[75%]">
                    <span data-testid="job-detail-memo">{job.memo || '-'}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
