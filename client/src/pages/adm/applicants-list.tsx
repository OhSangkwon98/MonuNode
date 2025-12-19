import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Loader2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Applicant {
  idx: number;
  userid: string;
  username: string;
  mb_hp: string;
  status: string;
  regdate: string;
}

export default function ApplicantsListPage() {
  const [, setLocation] = useLocation();
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApplicants, setSelectedApplicants] = useState<Set<number>>(new Set());
  const [notificationMessage, setNotificationMessage] = useState('');
  const [sendingNotification, setSendingNotification] = useState(false);
  const [jobTitle, setJobTitle] = useState('');
  const [jobIdx, setJobIdx] = useState<number | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const jobIdxParam = params.get('jobIdx');
    const jobTitleParam = params.get('jobTitle');
    
    if (jobIdxParam && jobTitleParam) {
      setJobIdx(parseInt(jobIdxParam));
      setJobTitle(decodeURIComponent(jobTitleParam));
      loadApplicants(parseInt(jobIdxParam));
    }
  }, []);

  const loadApplicants = async (idx: number) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/jobs/${idx}/applicants`);
      if (response.ok) {
        const data = await response.json();
        setApplicants(data);
      }
    } catch (err) {
      console.error('Failed to load applicants:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const allIdxs = new Set(applicants.map(a => a.idx));
      setSelectedApplicants(allIdxs);
    } else {
      setSelectedApplicants(new Set());
    }
  };

  const handleSelectOne = (idx: number, checked: boolean) => {
    const newSet = new Set(selectedApplicants);
    if (checked) {
      newSet.add(idx);
    } else {
      newSet.delete(idx);
    }
    setSelectedApplicants(newSet);
  };

  const getStatusLabel = (status: string) => {
    if (status === 'S') return '지원';
    if (status === 'C') return '취소';
    return status;
  };

  const formatApplicantDate = (dateStr: string) => {
    if (!dateStr) return '-';
    try {
      const date = new Date(dateStr);
      const yy = String(date.getFullYear()).slice(-2);
      const mm = String(date.getMonth() + 1).padStart(2, '0');
      const dd = String(date.getDate()).padStart(2, '0');
      const hh = String(date.getHours()).padStart(2, '0');
      const mi = String(date.getMinutes()).padStart(2, '0');
      return `${yy}-${mm}-${dd} ${hh}:${mi}`;
    } catch {
      return dateStr;
    }
  };

  const handleSendNotification = async () => {
    if (!notificationMessage.trim()) {
      alert('메시지를 입력해주세요.');
      return;
    }
    if (selectedApplicants.size === 0) {
      alert('지원자를 선택해주세요.');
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
          job_idx: jobIdx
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
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">{jobTitle}</h1>
          <Button variant="outline" onClick={() => window.history.back()}>
            <X className="w-4 h-4 mr-2" />
            닫기
          </Button>
        </div>

        <div className="bg-white rounded-lg shadow">
          {loading ? (
            <div className="flex items-center justify-center h-32 text-slate-500">
              <Loader2 className="h-5 w-5 animate-spin mr-2" />
              로딩 중...
            </div>
          ) : applicants.length === 0 ? (
            <div className="flex items-center justify-center h-32 text-slate-500">
              지원자가 없습니다.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 sticky top-0">
                  <tr>
                    <th className="px-3 py-3 text-center text-sm font-semibold text-gray-700 w-10">
                      <input
                        type="checkbox"
                        data-testid="checkbox-select-all-applicants"
                        checked={applicants.length > 0 && selectedApplicants.size === applicants.length}
                        onChange={(e) => handleSelectAll(e.target.checked)}
                        className="w-4 h-4 cursor-pointer"
                      />
                    </th>
                    <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">지원자</th>
                    <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">전화번호</th>
                    <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">상태</th>
                    <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">일시</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {applicants.map((applicant) => (
                    <tr key={applicant.idx} className={applicant.status === 'S' ? 'bg-blue-50' : applicant.status === 'C' ? 'bg-red-50' : ''}>
                      <td className="px-3 py-3 text-center">
                        <input
                          type="checkbox"
                          data-testid={`checkbox-applicant-${applicant.idx}`}
                          checked={selectedApplicants.has(applicant.idx)}
                          onChange={(e) => handleSelectOne(applicant.idx, e.target.checked)}
                          className="w-4 h-4 cursor-pointer"
                        />
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-center">{applicant.username}</td>
                      <td className="px-4 py-3 text-sm text-center">{applicant.mb_hp || '-'}</td>
                      <td className="px-4 py-3 text-sm text-center">
                        <span className={`text-sm ${applicant.status === 'S' ? 'text-blue-600' : applicant.status === 'C' ? 'text-red-600' : 'text-gray-600'}`}>
                          {getStatusLabel(applicant.status)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-center">{formatApplicantDate(applicant.regdate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="border-t p-4 bg-gray-50">
            <div className="space-y-3">
              <div className="text-sm font-medium text-gray-700">
                선택된 지원자: {selectedApplicants.size}명
              </div>
              <textarea
                value={notificationMessage}
                onChange={(e) => setNotificationMessage(e.target.value)}
                data-testid="input-notification-message"
                placeholder="전송할 메시지를 입력하세요"
                className="w-full p-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
              />
              <Button
                onClick={handleSendNotification}
                disabled={sendingNotification || !notificationMessage.trim() || selectedApplicants.size === 0}
                className="w-full"
              >
                {sendingNotification ? '전송 중...' : '전송'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
