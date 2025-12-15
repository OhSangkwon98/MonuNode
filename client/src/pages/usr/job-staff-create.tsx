import React, { useState } from 'react';
import { useAuth } from '@/lib/auth';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2, ChevronRight } from 'lucide-react';
import UsrJobLayout from './components/usr-job-layout';

export default function UsrJobStaffCreate() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedField, setSelectedField] = useState<string | null>(null);
  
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
        setLocation('/usr/job-seek');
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

  const fields = [
    { key: 'title', label: '제목', type: 'text', required: true, placeholder: '예: 편의점 야간 알바' },
    { key: 'comname', label: '업체명', type: 'text', required: true, placeholder: '구인업체명' },
    { key: 'custname', label: '거래처명', type: 'text', required: false, placeholder: '' },
    { key: 'sitename', label: '현장명', type: 'text', required: false, placeholder: '' },
    { key: 'workcount', label: '인원', type: 'text', required: true, placeholder: '예: 5' },
    { key: 'paymoney', label: '임금', type: 'text', required: true, placeholder: '예: 12000' },
    { key: 'addr1', label: '주소', type: 'text', required: false, placeholder: '근무지 주소' },
    { key: 'contact', label: '연락처', type: 'tel', required: false, placeholder: '010-1234-5678' },
    { key: 'workdate', label: '작업일자', type: 'date', required: false },
    { key: 'wfdate', label: '시작시간', type: 'datetime-local', required: false },
    { key: 'wtdate', label: '종료시간', type: 'datetime-local', required: false },
  ];

  return (
    <UsrJobLayout activeTab="seek">
      <div className="max-w-4xl mx-auto p-4">
        <button
          onClick={() => setLocation('/usr/job-seek')}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-4"
        >
          <ArrowLeft size={20} />
          뒤로가기
        </button>

        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="p-4 border-b bg-gray-50">
            <h1 className="text-xl font-bold">구인정보 등록</h1>
          </div>

          {error && (
            <div className="bg-red-50 border-b border-red-200 text-red-800 p-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="divide-y">
            {fields.map((field) => (
              <div
                key={field.key}
                onClick={() => setSelectedField(selectedField === field.key ? null : field.key)}
                className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-slate-900 flex items-center gap-1">
                      {field.label}
                      {field.required && <span className="text-red-500">*</span>}
                    </div>
                    <div className="text-sm text-slate-600 mt-1 truncate">
                      {formData[field.key as keyof typeof formData] || '입력 필요'}
                    </div>
                  </div>
                  <ChevronRight size={20} className={`text-slate-400 flex-shrink-0 transition-transform ${selectedField === field.key ? 'rotate-90' : ''}`} />
                </div>

                {selectedField === field.key && (
                  <div className="mt-4 pt-4 border-t">
                    {field.key === 'con_sex' ? (
                      <select
                        name={field.key}
                        value={formData[field.key as keyof typeof formData]}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border rounded-md text-sm"
                      >
                        <option value="A">모두</option>
                        <option value="M">남</option>
                        <option value="F">여</option>
                      </select>
                    ) : field.key === 'con_con' ? (
                      <select
                        name={field.key}
                        value={formData[field.key as keyof typeof formData]}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border rounded-md text-sm"
                      >
                        <option value="A">모두</option>
                        <option value="L">내국인</option>
                        <option value="F">외국인</option>
                      </select>
                    ) : (
                      <input
                        type={field.type}
                        name={field.key}
                        value={formData[field.key as keyof typeof formData]}
                        onChange={handleChange}
                        placeholder={field.placeholder}
                        className="w-full px-3 py-2 border rounded-md text-sm"
                        required={field.required}
                      />
                    )}
                  </div>
                )}
              </div>
            ))}

            <div
              onClick={() => setSelectedField(selectedField === 'memo' ? null : 'memo')}
              className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="text-sm font-medium text-slate-900">상세설명</div>
                  <div className="text-sm text-slate-600 mt-1 line-clamp-2">
                    {formData.memo || '입력 필요'}
                  </div>
                </div>
                <ChevronRight size={20} className={`text-slate-400 flex-shrink-0 transition-transform ${selectedField === 'memo' ? 'rotate-90' : ''}`} />
              </div>

              {selectedField === 'memo' && (
                <div className="mt-4 pt-4 border-t">
                  <textarea
                    name="memo"
                    value={formData.memo}
                    onChange={handleChange}
                    placeholder="업무 설명, 특이사항 등"
                    rows={3}
                    className="w-full px-3 py-2 border rounded-md text-sm"
                  />
                </div>
              )}
            </div>

            <div className="p-4 bg-gray-50 border-t flex gap-3">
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
