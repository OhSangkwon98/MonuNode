import React, { useState } from 'react';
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
      const response = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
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
          regdate: new Date()
        })
      });

      if (response.ok) {
        alert('구인정보가 등록되었습니다.');
        setLocation('/usr/job-staff');
      } else {
        const data = await response.json();
        setError(data.message || '등록 실패');
      }
    } catch (err) {
      setError('등록 중 오류가 발생했습니다.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <UsrJobLayout activeTab="staff">
      <div className="max-w-4xl mx-auto p-4">
        <button
          onClick={() => setLocation('/usr/job-staff')}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-4"
        >
          <ArrowLeft size={20} />
          뒤로가기
        </button>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <h1 className="text-2xl font-bold mb-6">구인정보 등록</h1>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-lg mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  제목 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="예: 편의점 야간 알바"
                  className="w-full px-3 py-2 border rounded-md text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  업체명 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="comname"
                  value={formData.comname}
                  onChange={handleChange}
                  placeholder="구인업체명"
                  className="w-full px-3 py-2 border rounded-md text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">거래처명</label>
                <input
                  type="text"
                  name="custname"
                  value={formData.custname}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border rounded-md text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">현장명</label>
                <input
                  type="text"
                  name="sitename"
                  value={formData.sitename}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border rounded-md text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  인원 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="workcount"
                  value={formData.workcount}
                  onChange={handleChange}
                  placeholder="예: 5"
                  className="w-full px-3 py-2 border rounded-md text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  임금 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="paymoney"
                  value={formData.paymoney}
                  onChange={handleChange}
                  placeholder="예: 12000"
                  className="w-full px-3 py-2 border rounded-md text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">작업일자</label>
                <input
                  type="date"
                  name="workdate"
                  value={formData.workdate}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border rounded-md text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">시작시간</label>
                <input
                  type="datetime-local"
                  name="wfdate"
                  value={formData.wfdate}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border rounded-md text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">종료시간</label>
                <input
                  type="datetime-local"
                  name="wtdate"
                  value={formData.wtdate}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border rounded-md text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">주소</label>
                <input
                  type="text"
                  name="addr1"
                  value={formData.addr1}
                  onChange={handleChange}
                  placeholder="근무지 주소"
                  className="w-full px-3 py-2 border rounded-md text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">연락처</label>
                <input
                  type="tel"
                  name="contact"
                  value={formData.contact}
                  onChange={handleChange}
                  placeholder="010-1234-5678"
                  className="w-full px-3 py-2 border rounded-md text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">성별</label>
                <select
                  name="con_sex"
                  value={formData.con_sex}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border rounded-md text-sm"
                >
                  <option value="A">모두</option>
                  <option value="M">남</option>
                  <option value="F">여</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">국적</label>
                <select
                  name="con_con"
                  value={formData.con_con}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border rounded-md text-sm"
                >
                  <option value="A">모두</option>
                  <option value="L">내국인</option>
                  <option value="F">외국인</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">상세설명</label>
              <textarea
                name="memo"
                value={formData.memo}
                onChange={handleChange}
                placeholder="업무 설명, 특이사항 등"
                rows={4}
                className="w-full px-3 py-2 border rounded-md text-sm"
              />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="con_age"
                  checked={formData.con_age === 'Y'}
                  onChange={handleChange}
                  className="rounded"
                />
                <span className="text-sm">나이 제한</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="con_par"
                  checked={formData.con_par === 'Y'}
                  onChange={handleChange}
                  className="rounded"
                />
                <span className="text-sm">주차 가능</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="con_bee"
                  checked={formData.con_bee === 'Y'}
                  onChange={handleChange}
                  className="rounded"
                />
                <span className="text-sm">식비 지원</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="con_tax"
                  checked={formData.con_tax === 'Y'}
                  onChange={handleChange}
                  className="rounded"
                />
                <span className="text-sm">세금 공제</span>
              </label>
            </div>

            <div className="flex gap-4 pt-6">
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
                onClick={() => setLocation('/usr/job-staff')}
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
