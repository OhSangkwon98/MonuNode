import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2 } from 'lucide-react';
import UsrJobLayout from './components/usr-job-layout';

export default function UsrJobStaffCreate() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isCopy, setIsCopy] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [copyJobIdx, setCopyJobIdx] = useState<number | null>(null);
  const [editJobIdx, setEditJobIdx] = useState<number | null>(null);
  
  const [formData, setFormData] = useState({
    title: '',
    comname: '',
    custname: '',
    sitename: '',
    workcount: '',
    addr1: '',
    paymoney: '',
    wfdate: '',
    wtdate: '',
    workdate: '',
    contact: '',
    memo: '',
    con_age: 'N',
    con_fromage: '',
    con_toage: '',
    con_par: 'N',
    con_blo: 'Y',
    con_sex: 'A',
    con_con: 'A',
    con_bee: 'N',
    con_tax: 'Y'
  });

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const mode = urlParams.get('mode');
    const idx = urlParams.get('idx');
    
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
            workcount: job.workcount || '',
            addr1: job.addr1 || '',
            paymoney: job.paymoney || '',
            wfdate: job.wfdate || '',
            wtdate: job.wtdate || '',
            workdate: job.workdate || '',
            contact: job.contact || '',
            memo: job.memo || '',
            con_age: job.con_age || 'N',
            con_fromage: job.con_fromage || '',
            con_toage: job.con_toage || '',
            con_par: job.con_par || 'N',
            con_blo: job.con_blo || 'Y',
            con_sex: job.con_sex || 'A',
            con_con: job.con_con || 'A',
            con_bee: job.con_bee || 'N',
            con_tax: job.con_tax || 'Y'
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
            workcount: job.workcount || '',
            addr1: job.addr1 || '',
            paymoney: job.paymoney || '',
            wfdate: job.wfdate || '',
            wtdate: job.wtdate || '',
            workdate: job.workdate || '',
            contact: job.contact || '',
            memo: job.memo || '',
            con_age: job.con_age || 'N',
            con_fromage: job.con_fromage || '',
            con_toage: job.con_toage || '',
            con_par: job.con_par || 'N',
            con_blo: job.con_blo || 'Y',
            con_sex: job.con_sex || 'A',
            con_con: job.con_con || 'A',
            con_bee: job.con_bee || 'N',
            con_tax: job.con_tax || 'Y'
          });
          setIsCopy(true);
          setCopyJobIdx(job.idx);
          sessionStorage.removeItem('copyJobData');
        } catch (err) {
          console.error('Failed to parse copy data:', err);
        }
      }
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked ? 'Y' : 'N' : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.comname || !formData.workcount || !formData.paymoney) {
      setError('필수 항목을 입력하세요.');
      return;
    }

    setLoading(true);
    try {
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
        addr2: '',
        latitude: '',
        longitude: '',
        paymethod: 'H',
        distance: '',
        mlevel: '5',
        slevel: '0',
        limit_type: '',
        postingdt: new Date().toISOString().slice(0, 12),
        sigungu: '',
        mgrade: '',
        sgrade: '',
        status: 'W',
        regdate: new Date(),
        _process: isCopy ? 'COPY' : isEdit ? 'UPDATE' : undefined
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
    } catch (err) {
      setError('요청 중 오류가 발생했습니다.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <UsrJobLayout activeTab="create">
      <div className="max-w-2xl mx-auto p-4">
        <button
          onClick={() => setLocation('/usr/job-seek')}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-4"
        >
          <ArrowLeft size={20} />
          뒤로가기
        </button>

        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="p-4 border-b bg-gray-50">
            <h1 className="text-xl font-bold">{isEdit ? '구인정보 수정' : isCopy ? '구인정보 복사' : '구인정보 등록'}</h1>
          </div>

          {error && (
            <div className="bg-red-50 border-b border-red-200 text-red-800 p-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="divide-y">
            <div className="p-4 border-b flex items-center gap-4">
              <label className="w-24 text-sm font-medium whitespace-nowrap flex-shrink-0">
                제목 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="예: 편의점 야간 알바"
                className="flex-1 px-3 py-2 border rounded-md text-sm"
                required
              />
            </div>

            <div className="p-4 border-b flex items-center gap-4">
              <label className="w-24 text-sm font-medium whitespace-nowrap flex-shrink-0">
                업체명 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="comname"
                value={formData.comname}
                onChange={handleChange}
                placeholder="구인업체명"
                className="flex-1 px-3 py-2 border rounded-md text-sm"
                required
              />
            </div>

            <div className="p-4 border-b flex items-center gap-4">
              <label className="w-24 text-sm font-medium whitespace-nowrap flex-shrink-0">거래처명</label>
              <input
                type="text"
                name="custname"
                value={formData.custname}
                onChange={handleChange}
                className="flex-1 px-3 py-2 border rounded-md text-sm"
              />
            </div>

            <div className="p-4 border-b flex items-center gap-4">
              <label className="w-24 text-sm font-medium whitespace-nowrap flex-shrink-0">현장명</label>
              <input
                type="text"
                name="sitename"
                value={formData.sitename}
                onChange={handleChange}
                className="flex-1 px-3 py-2 border rounded-md text-sm"
              />
            </div>

            <div className="p-4 border-b flex items-center gap-4">
              <label className="w-24 text-sm font-medium whitespace-nowrap flex-shrink-0">
                인원 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="workcount"
                value={formData.workcount}
                onChange={handleChange}
                placeholder="예: 5"
                className="flex-1 px-3 py-2 border rounded-md text-sm"
                required
              />
            </div>

            <div className="p-4 border-b flex items-center gap-4">
              <label className="w-24 text-sm font-medium whitespace-nowrap flex-shrink-0">
                임금 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="paymoney"
                value={formData.paymoney}
                onChange={handleChange}
                placeholder="예: 12000"
                className="flex-1 px-3 py-2 border rounded-md text-sm"
                required
              />
            </div>

            <div className="p-4 border-b flex items-center gap-4">
              <label className="w-24 text-sm font-medium whitespace-nowrap flex-shrink-0">작업일자</label>
              <input
                type="date"
                name="workdate"
                value={formData.workdate}
                onChange={handleChange}
                className="flex-1 px-3 py-2 border rounded-md text-sm"
              />
            </div>

            <div className="p-4 border-b flex items-center gap-4">
              <label className="w-24 text-sm font-medium whitespace-nowrap flex-shrink-0">시작시간</label>
              <input
                type="datetime-local"
                name="wfdate"
                value={formData.wfdate}
                onChange={handleChange}
                className="flex-1 px-3 py-2 border rounded-md text-sm"
              />
            </div>

            <div className="p-4 border-b flex items-center gap-4">
              <label className="w-24 text-sm font-medium whitespace-nowrap flex-shrink-0">종료시간</label>
              <input
                type="datetime-local"
                name="wtdate"
                value={formData.wtdate}
                onChange={handleChange}
                className="flex-1 px-3 py-2 border rounded-md text-sm"
              />
            </div>

            <div className="p-4 border-b flex items-center gap-4">
              <label className="w-24 text-sm font-medium whitespace-nowrap flex-shrink-0">주소</label>
              <input
                type="text"
                name="addr1"
                value={formData.addr1}
                onChange={handleChange}
                placeholder="근무지 주소"
                className="flex-1 px-3 py-2 border rounded-md text-sm"
              />
            </div>

            <div className="p-4 border-b flex items-center gap-4">
              <label className="w-24 text-sm font-medium whitespace-nowrap flex-shrink-0">연락처</label>
              <input
                type="tel"
                name="contact"
                value={formData.contact}
                onChange={handleChange}
                placeholder="010-1234-5678"
                className="flex-1 px-3 py-2 border rounded-md text-sm"
              />
            </div>

            <div className="p-4 border-b flex items-center gap-4">
              <label className="w-24 text-sm font-medium whitespace-nowrap flex-shrink-0">성별</label>
              <select
                name="con_sex"
                value={formData.con_sex}
                onChange={handleChange}
                className="flex-1 px-3 py-2 border rounded-md text-sm"
              >
                <option value="A">모두</option>
                <option value="M">남</option>
                <option value="F">여</option>
              </select>
            </div>

            <div className="p-4 border-b flex items-center gap-4">
              <label className="w-24 text-sm font-medium whitespace-nowrap flex-shrink-0">국적</label>
              <select
                name="con_con"
                value={formData.con_con}
                onChange={handleChange}
                className="flex-1 px-3 py-2 border rounded-md text-sm"
              >
                <option value="A">모두</option>
                <option value="L">내국인</option>
                <option value="F">외국인</option>
              </select>
            </div>

            <div className="p-4 border-b">
              <label className="block text-sm font-medium mb-2">상세설명</label>
              <textarea
                name="memo"
                value={formData.memo}
                onChange={handleChange}
                placeholder="업무 설명, 특이사항 등"
                rows={3}
                className="w-full px-3 py-2 border rounded-md text-sm"
              />
            </div>

            <div className="p-4 bg-gray-50 flex gap-3">
              <Button
                type="submit"
                disabled={loading}
                className="flex-1 bg-blue-600 text-white hover:bg-blue-700"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    등록 중...
                  </>
                ) : (
                  '등록'
                )}
              </Button>
              <Button
                type="button"
                onClick={() => setLocation('/usr/job-seek')}
                variant="outline"
                className="flex-1"
              >
                취소
              </Button>
            </div>
          </form>
        </div>
      </div>
    </UsrJobLayout>
  );
}
