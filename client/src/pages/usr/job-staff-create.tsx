import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { NaverAddressSearch } from '@/components/ui/naver-address-search';
import { format, addDays, parseISO } from 'date-fns';
import { ArrowLeft, Loader2 } from 'lucide-react';
import UsrJobLayout from './components/usr-job-layout';

export default function UsrJobStaffCreate() {
  const { user } = useAuth();
  const [location, setLocation] = useLocation();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isCopy, setIsCopy] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [copyJobIdx, setCopyJobIdx] = useState<number | null>(null);
  const [editJobIdx, setEditJobIdx] = useState<number | null>(null);
  const [workdatePickerOpen, setWorkdatePickerOpen] = useState(false);

  const [payMethodOptions, setPayMethodOptions] = useState<Array<{code: string; codenm: string}>>([]);
  const [genderOptions, setGenderOptions] = useState<Array<{code: string; codenm: string}>>([]);
  const [beeOptions, setBeeOptions] = useState<Array<{code: string; codenm: string}>>([]);
  const [parOptions, setParOptions] = useState<Array<{code: string; codenm: string}>>([]);
  const [bloOptions, setBloOptions] = useState<Array<{code: string; codenm: string}>>([]);
  const [taxOptions, setTaxOptions] = useState<Array<{code: string; codenm: string}>>([]);
  const [conOptions, setConOptions] = useState<Array<{code: string; codenm: string}>>([]);
  const [ageRestrictionOptions, setAgeRestrictionOptions] = useState<Array<{code: string; codenm: string}>>([]);
  
  const [formData, setFormData] = useState({
    title: '',
    comname: '',
    custname: '',
    sitename: '',
    workcount: '1',
    addr1: '',
    addr2: '',
    latitude: '',
    longitude: '',
    paymoney: '',
    paymethod: 'H',
    wfdate: '',
    wtdate: '',
    workdate: '',
    contact: '',
    memo: '',
    status: 'A',
    con_age: 'N',
    con_fromage: '18',
    con_toage: '65',
    con_par: '2',
    con_blo: '2',
    con_sex: 'A',
    con_con: '1',
    con_bee: '2',
    con_tax: '1',
    mlevel: '1',
    slevel: '0',
    mgrade: '1',
    sgrade: '0'
  });

  useEffect(() => {
    loadCodeOptions();
    
    const urlParams = new URLSearchParams(window.location.search);
    const mode = urlParams.get('mode');
    const idx = urlParams.get('idx');
    
    const tomorrow = addDays(new Date(), 1);
    const workdateStr = format(tomorrow, 'yyyyMMdd');
    const wfdateStr = workdateStr + '0700';
    const wtdateStr = workdateStr + '1700';

    setIsEdit(false);
    setIsCopy(false);
    setEditJobIdx(null);
    setCopyJobIdx(null);
    setError('');
    
    if (mode === 'edit' && idx) {
      setIsEdit(true);
      setEditJobIdx(parseInt(idx));
      const editData = sessionStorage.getItem('editJobData');
      if (editData) {
        try {
          const job = JSON.parse(editData);
          setFormData({
            title: job.title || '',
            comname: job.comname || '',
            custname: job.custname || '',
            sitename: job.sitename || '',
            workcount: job.workcount || '1',
            addr1: job.addr1 || '',
            addr2: job.addr2 || '',
            latitude: job.latitude || '',
            longitude: job.longitude || '',
            paymoney: job.paymoney || '',
            paymethod: job.paymethod || '2',
            wfdate: job.wfdate || wfdateStr,
            wtdate: job.wtdate || wtdateStr,
            workdate: job.workdate || workdateStr,
            contact: job.contact || '',
            memo: job.memo || '',
            status: job.status || 'A',
            con_age: job.con_age || 'N',
            con_fromage: job.con_fromage || '18',
            con_toage: job.con_toage || '65',
            con_par: job.con_par || '2',
            con_blo: job.con_blo || '2',
            con_sex: job.con_sex || 'A',
            con_con: job.con_con || '1',
            con_bee: job.con_bee || '2',
            con_tax: job.con_tax || '1',
            mlevel: job.mlevel || '1',
            slevel: job.slevel || '0',
            mgrade: job.mgrade || '1',
            sgrade: job.sgrade || '0'
          });
          sessionStorage.removeItem('editJobData');
        } catch (err) {
          console.error('Failed to parse edit data:', err);
        }
      }
    } else {
      const copyData = sessionStorage.getItem('copyJobData');
      if (copyData) {
        try {
          const job = JSON.parse(copyData);
          setFormData({
            title: job.title || '',
            comname: job.comname || '',
            custname: job.custname || '',
            sitename: job.sitename || '',
            workcount: job.workcount || '1',
            addr1: job.addr1 || '',
            addr2: job.addr2 || '',
            latitude: job.latitude || '',
            longitude: job.longitude || '',
            paymoney: job.paymoney || '',
            paymethod: '2', // 인력회사사인지 (2)
            wfdate: wfdateStr,
            wtdate: wtdateStr,
            workdate: workdateStr,
            contact: job.contact || '',
            memo: job.memo || '',
            status: 'A',
            con_age: job.con_age || 'N',
            con_fromage: job.con_fromage || '18',
            con_toage: job.con_toage || '65',
            con_par: job.con_par || '2',
            con_blo: job.con_blo || '2',
            con_sex: job.con_sex || 'A',
            con_con: job.con_con || '1',
            con_bee: job.con_bee || '2',
            con_tax: job.con_tax || '1',
            mlevel: job.mlevel || '1',
            slevel: job.slevel || '0',
            mgrade: job.mgrade || '1',
            sgrade: job.sgrade || '0'
          });
          setIsCopy(true);
          setCopyJobIdx(job.idx);
          sessionStorage.removeItem('copyJobData');
        } catch (err) {
          console.error('Failed to parse copy data:', err);
        }
      } else {
        setFormData({
          title: '',
          comname: '',
          custname: '',
          sitename: '',
          workcount: '1',
          addr1: '',
          addr2: '',
          latitude: '',
          longitude: '',
          paymoney: '',
          paymethod: '2', // 인력회사사인지 (2)
          wfdate: wfdateStr,
          wtdate: wtdateStr,
          workdate: workdateStr,
          contact: '',
          memo: '',
          status: 'A',
          con_age: 'N',
          con_fromage: '18',
          con_toage: '65',
          con_par: '2',
          con_blo: '2',
          con_sex: 'A',
          con_con: '1',
          con_bee: '2',
          con_tax: '1',
          mlevel: '1',
          slevel: '0',
          mgrade: '1',
          sgrade: '0'
        });
      }
    }
  }, []);

  const loadCodeOptions = async () => {
    try {
      const [payRes, genderRes, beeRes, parRes, bloRes, taxRes, conRes, ageRes] = await Promise.all([
        fetch('/api/codes/group/2'),
        fetch('/api/codes/group/5'),
        fetch('/api/codes/group/7'),
        fetch('/api/codes/group/8'),
        fetch('/api/codes/group/10'),
        fetch('/api/codes/group/9'),
        fetch('/api/codes/group/11'),
        fetch('/api/codes/group/4')
      ]);
      
      if (payRes.ok) {
        const data = await payRes.json();
        setPayMethodOptions(data.filter((item: any) => parseInt(item.code) > 0));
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
      if (ageRes.ok) {
        const data = await ageRes.json();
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
      console.error('Failed to load code options', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.workcount || !formData.paymoney) {
      setError('필수 항목을 입력하세요.');
      return;
    }

    setLoading(true);
    try {
      // Handle DELETE case
      if (isEdit && formData.status === 'D') {
        const response = await fetch(`/api/jobs/${editJobIdx}`, {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            _process: 'DELETE'
          })
        });

        if (response.ok) {
          alert('구인정보가 삭제되었습니다.');
          setLocation('/usr/job-seek');
        } else {
          const data = await response.json();
          setError(data.message || '삭제 실패');
        }
      } else {
        // Handle CREATE/UPDATE case
        const method = isCopy || isEdit ? 'PATCH' : 'POST';
        const url = isCopy || isEdit ? `/api/jobs/${isCopy ? copyJobIdx : editJobIdx}` : '/api/jobs';
        const body = {
          ...formData,
          userid: user?.mb_id,
          username: user?.mb_name,
          unid: user?.mb_unid,
          custid: '',
          siteid: '',
          transid: '',
          transname: '',
          setcount: 0,
          workclose: 'N',
          latitude: formData.latitude || '',
          longitude: formData.longitude || '',
          distance: '',
          limit_type: '',
          postingdt: new Date().toISOString().slice(0, 12),
          sigungu: '',
          status: formData.status || 'W',
          regdate: new Date(),
          _process: isCopy ? 'COPY' : isEdit ? 'UPDATE' : 'CREATE'
        };

        const response = await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });

        if (response.ok) {
          let message = '구인정보가 등록되었습니다.';
          if (isCopy) message = '구인정보가 복사되었습니다.';
          if (isEdit) message = '구인정보가 수정되었습니다.';
          alert(message);
          setLocation('/usr/job-seek');
        } else {
          const data = await response.json();
          setError(data.message || '요청 실패');
        }
      }
    } catch (err) {
      setError('요청 중 오류가 발생했습니다.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setIsEdit(false);
    setIsCopy(false);
    setEditJobIdx(null);
    setCopyJobIdx(null);
    setError('');
    setFormData({
      title: '',
      comname: '',
      custname: '',
      sitename: '',
      workcount: '',
      addr1: '',
      addr2: '',
      latitude: '',
      longitude: '',
      paymoney: '',
      paymethod: 'H',
      wfdate: '',
      wtdate: '',
      workdate: '',
      contact: '',
      memo: '',
      status: 'A',
      con_age: 'N',
      con_fromage: '18',
      con_toage: '65',
      con_par: '2',
      con_blo: '2',
      con_sex: 'A',
      con_con: '1',
      con_bee: '2',
      con_tax: '1',
      mlevel: '1',
      slevel: '0',
      mgrade: '1',
      sgrade: '0'
    });
  };

  return (
    <UsrJobLayout activeTab="create" onRefresh={resetForm}>
      <div className="max-w-2xl mx-auto p-4">
        <Button
          onClick={() => setLocation('/usr/job-seek')}
          className="px-4 py-2 font-medium text-sm rounded-md whitespace-nowrap transition-colors bg-gray-600 text-white hover:bg-gray-700 cursor-pointer mb-4"
          data-testid="button-back"
        >
          뒤로
        </Button>

        <Card>
          <CardContent className="p-0">
            {error && (
              <div className="bg-red-50 border-b border-red-200 text-red-800 p-4">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="space-y-0">
                <div className="flex gap-4 p-4 items-center">
                  <div className="w-[25%]">
                    <Label>로그인아이디</Label>
                  </div>
                  <div className="w-[75%]">
                    <Input value={user?.mb_id || ''} disabled className="bg-slate-100" />
                  </div>
                </div>

                <Separator />

                <div className="flex gap-4 p-4 items-center">
                  <div className="w-[25%]">
                    <Label>제목 <span className="text-red-500">*</span></Label>
                  </div>
                  <div className="w-[75%]">
                    <Input 
                      value={formData.title}
                      onChange={(e) => setFormData({...formData, title: e.target.value})}
                      placeholder="예: 편의점 야간 알바"
                      data-testid="input-title"
                    />
                  </div>
                </div>

                <Separator />

                <div className="flex gap-4 p-4 items-center">
                  <div className="w-[25%]">
                    <Label>고객사명</Label>
                  </div>
                  <div className="w-[75%]">
                    <Input 
                      value={formData.custname}
                      onChange={(e) => setFormData({...formData, custname: e.target.value})}
                      data-testid="input-custname"
                    />
                  </div>
                </div>

                <Separator />

                <div className="flex gap-4 p-4 items-center">
                  <div className="w-[25%]">
                    <Label>주소</Label>
                  </div>
                  <div className="w-[75%] space-y-2">
                    <NaverAddressSearch
                      value={formData.addr1}
                      onChange={(address, lat, lng) => setFormData({
                        ...formData, 
                        addr1: address,
                        latitude: lat || '',
                        longitude: lng || ''
                      })}
                      placeholder="주소 검색"
                      data-testid="input-addr1"
                    />
                    <Input 
                      value={formData.addr2}
                      onChange={(e) => setFormData({...formData, addr2: e.target.value})}
                      placeholder="상세주소"
                      data-testid="input-addr2"
                    />
                  </div>
                </div>

                <Separator />

                <div className="flex gap-4 p-4 items-center">
                  <div className="w-[25%]">
                    <Label>급여 <span className="text-red-500">*</span></Label>
                  </div>
                  <div className="w-[75%]">
                    <Input 
                      value={formData.paymoney}
                      onChange={(e) => setFormData({...formData, paymoney: e.target.value})}
                      placeholder="예: 12000"
                      data-testid="input-paymoney"
                    />
                  </div>
                </div>

                <Separator />

                <div className="flex gap-4 p-4 items-center">
                  <div className="w-[25%]">
                    <Label>지급방법</Label>
                  </div>
                  <div className="w-[75%]">
                    <Select 
                      value={formData.paymethod}
                      onValueChange={(value) => setFormData({...formData, paymethod: value})}
                    >
                      <SelectTrigger className="w-40" data-testid="select-paymethod">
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

                <Separator />

                <div className="flex gap-4 p-4 items-center">
                  <div className="w-[25%]">
                    <Label>근무 일시</Label>
                  </div>
                  <div className="w-[75%]">
                    <div className="flex gap-2 items-center flex-wrap">
                      <Popover open={workdatePickerOpen} onOpenChange={setWorkdatePickerOpen}>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="w-32 justify-start text-left" data-testid="button-workdate">
                            {formData.workdate ? format(parseISO(formData.workdate.slice(0, 4) + '-' + formData.workdate.slice(4, 6) + '-' + formData.workdate.slice(6, 8)), 'yyyy-MM-dd') : '날짜선택'}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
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
                              const maxDate = addDays(new Date(today), 7);
                              return date < today || date > maxDate;
                            }}
                          />
                        </PopoverContent>
                      </Popover>
                      <div className="flex gap-1 items-center">
                        <Select
                          value={formData.wfdate ? formData.wfdate.slice(8, 10) : '07'}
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
                        <span>:</span>
                        <Select
                          value={formData.wfdate ? formData.wfdate.slice(10, 12) : '00'}
                          onValueChange={(value) => {
                            const baseDate = formData.workdate || format(new Date(), 'yyyyMMdd');
                            const hours = formData.wfdate?.slice(8, 10) || '07';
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
                      <span className="text-muted-foreground">~</span>
                      <div className="flex gap-1 items-center">
                        <Select
                          value={formData.wtdate ? formData.wtdate.slice(8, 10) : '17'}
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
                        <span>:</span>
                        <Select
                          value={formData.wtdate ? formData.wtdate.slice(10, 12) : '00'}
                          onValueChange={(value) => {
                            const baseDate = formData.workdate || format(new Date(), 'yyyyMMdd');
                            const hours = formData.wtdate?.slice(8, 10) || '17';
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
                </div>

                <Separator />

                <div className="flex gap-4 p-4 items-center">
                  <div className="w-[25%]">
                    <Label>근무인원 <span className="text-red-500">*</span></Label>
                  </div>
                  <div className="w-[75%]">
                    <Select 
                      value={formData.workcount}
                      onValueChange={(value) => setFormData({...formData, workcount: value})}
                    >
                      <SelectTrigger className="w-24" data-testid="select-workcount">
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
                  </div>
                </div>

                <Separator />

                <div className="flex gap-4 p-4 items-center">
                  <div className="w-[25%]">
                    <Label>연령</Label>
                  </div>
                  <div className="w-[75%]">
                    <div className="flex gap-2 items-center flex-wrap">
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
                        <div className="flex gap-2 items-center">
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
                          <span className="text-muted-foreground">~</span>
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
                  </div>
                </div>

                <Separator />

                <div className="flex gap-4 p-4 items-center">
                  <div className="w-[25%]">
                    <Label>성별</Label>
                  </div>
                  <div className="w-[75%]">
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
                  </div>
                </div>

                <Separator />

                <div className="flex gap-4 p-4 items-center">
                  <div className="w-[25%]">
                    <Label>국적</Label>
                  </div>
                  <div className="w-[75%]">
                    <RadioGroup 
                      value={formData.con_con}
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
                  </div>
                </div>

                <Separator />

                <div className="flex gap-4 p-4 items-center">
                  <div className="w-[25%]">
                    <Label>등급</Label>
                  </div>
                  <div className="w-[75%]">
                    <div className="flex gap-2 items-center flex-wrap">
                      <Select
                        value={formData.mlevel || '1'}
                        onValueChange={(value) => setFormData({...formData, mlevel: value})}
                      >
                        <SelectTrigger className="w-20">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Array.from({length: 8}, (_, i) => i + 1).map((level) => (
                            <SelectItem key={level} value={String(level)}>
                              {level}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <span className="text-muted-foreground">~</span>
                      <Select
                        value={formData.slevel || '0'}
                        onValueChange={(value) => setFormData({...formData, slevel: value})}
                      >
                        <SelectTrigger className="w-20">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Array.from({length: 9}, (_, i) => i).map((level) => (
                            <SelectItem key={level} value={String(level)}>
                              {level}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <span className="text-muted-foreground">/</span>
                      <Select
                        value={formData.mgrade || '1'}
                        onValueChange={(value) => setFormData({...formData, mgrade: value})}
                      >
                        <SelectTrigger className="w-20">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Array.from({length: 5}, (_, i) => i + 1).map((grade) => (
                            <SelectItem key={grade} value={String(grade)}>
                              {grade}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <span className="text-muted-foreground">~</span>
                      <Select
                        value={formData.sgrade || '0'}
                        onValueChange={(value) => setFormData({...formData, sgrade: value})}
                      >
                        <SelectTrigger className="w-20">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Array.from({length: 6}, (_, i) => i).map((grade) => (
                            <SelectItem key={grade} value={String(grade)}>
                              {grade}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="flex gap-4 p-4 items-center">
                  <div className="w-[25%]">
                    <Label>식비</Label>
                  </div>
                  <div className="w-[75%]">
                    <RadioGroup 
                      value={formData.con_bee}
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
                  </div>
                </div>

                <Separator />

                <div className="flex gap-4 p-4 items-center">
                  <div className="w-[25%]">
                    <Label>주차</Label>
                  </div>
                  <div className="w-[75%]">
                    <RadioGroup 
                      value={formData.con_par}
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
                  </div>
                </div>

                <Separator />

                <div className="flex gap-4 p-4 items-center">
                  <div className="w-[25%]">
                    <Label>혈압</Label>
                  </div>
                  <div className="w-[75%]">
                    <RadioGroup 
                      value={formData.con_blo}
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
                  </div>
                </div>

                <Separator />

                <div className="flex gap-4 p-4 items-center">
                  <div className="w-[25%]">
                    <Label>세금공제</Label>
                  </div>
                  <div className="w-[75%]">
                    <RadioGroup 
                      value={formData.con_tax}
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
                  </div>
                </div>

                <Separator />

                <div className="flex gap-4 p-4 items-center">
                  <div className="w-[25%]">
                    <Label>연락처</Label>
                  </div>
                  <div className="w-[75%]">
                    <Input 
                      value={formData.contact}
                      onChange={(e) => setFormData({...formData, contact: e.target.value})}
                      placeholder="010-1234-5678"
                      data-testid="input-contact"
                    />
                  </div>
                </div>

                <Separator />

                <div className="p-4">
                  <Textarea 
                    value={formData.memo}
                    onChange={(e) => setFormData({...formData, memo: e.target.value})}
                    placeholder="업무 설명, 특이사항 등"
                    rows={3}
                    className="w-full"
                    data-testid="input-memo"
                  />
                </div>

                {isEdit && (
                  <>
                    <Separator />
                    <div className="flex gap-4 p-4 items-center">
                      <div className="w-[25%]">
                        <Label>상태</Label>
                      </div>
                      <div className="w-[75%]">
                        <RadioGroup value={formData.status} onValueChange={(value) => setFormData({...formData, status: value})} className="flex gap-6" data-testid="radio-group-status">
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="W" id="status-w" data-testid="radio-status-w" />
                            <Label htmlFor="status-w" className="cursor-pointer">대기</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="A" id="status-a" data-testid="radio-status-a" />
                            <Label htmlFor="status-a" className="cursor-pointer">승인</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="D" id="status-d" data-testid="radio-status-d" />
                            <Label htmlFor="status-d" className="cursor-pointer">삭제</Label>
                          </div>
                        </RadioGroup>
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div className="p-4 bg-gray-50 border-t flex gap-3">
                <Button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-blue-600 text-white hover:bg-blue-700"
                  data-testid="button-submit"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      처리 중...
                    </>
                  ) : (
                    isEdit ? '수정' : isCopy ? '복사 등록' : '등록'
                  )}
                </Button>
                <Button
                  type="button"
                  onClick={() => setLocation('/usr/job-seek')}
                  variant="outline"
                  className="flex-1"
                  data-testid="button-cancel"
                >
                  취소
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </UsrJobLayout>
  );
}
