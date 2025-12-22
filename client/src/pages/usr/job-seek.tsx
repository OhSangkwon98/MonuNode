import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '@/lib/auth';
import { useLocation } from 'wouter';
import { 
  MapPin,
  Users,
  Calendar,
  Loader2,
  Info,
  X
} from 'lucide-react';
import { addDays, format } from 'date-fns';
import type { Job } from '@shared/schema';
import UsrJobLayout from './components/usr-job-layout';

interface Applicant {
  idx: number;
  userid: string;
  username: string;
  mb_hp: string;
  status: string;
  regdate: string;
}

export default function UsrJobSeek() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [displayedJobs, setDisplayedJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [pageSize, setPageSize] = useState(10);
  const [hasMore, setHasMore] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [codeMap, setCodeMap] = useState<Record<string, Record<string, string>>>({});
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const scrollRestoredRef = useRef(false);
  const [showApplicantsModal, setShowApplicantsModal] = useState(false);
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [applicantsLoading, setApplicantsLoading] = useState(false);
  const [selectedJobIdx, setSelectedJobIdx] = useState<number | null>(null);
  const [selectedApplicants, setSelectedApplicants] = useState<Set<number>>(new Set());
  const [notificationMessage, setNotificationMessage] = useState('');
  const [sendingNotification, setSendingNotification] = useState(false);

  const handleRefresh = useCallback(() => {
    setRefreshKey(prev => prev + 1);
    scrollRestoredRef.current = false;
  }, []);

  // Save scroll position when unmounting
  useEffect(() => {
    return () => {
      sessionStorage.setItem('job-seek-scroll', window.scrollY.toString());
    };
  }, []);

  // Restore scroll position after data is loaded
  useEffect(() => {
    if (!loading && displayedJobs.length > 0 && !scrollRestoredRef.current) {
      const savedScroll = sessionStorage.getItem('job-seek-scroll');
      if (savedScroll) {
        scrollRestoredRef.current = true;
        setTimeout(() => {
          window.scrollTo(0, parseInt(savedScroll));
        }, 100);
      }
    }
  }, [loading, displayedJobs.length]);

  const handleJobClick = (jobIdx: number) => {
    sessionStorage.setItem('job-seek-scroll', window.scrollY.toString());
    sessionStorage.setItem('job-seek-count', displayedJobs.length.toString());
    setLocation(`/usr/job-seek-detail/${jobIdx}`);
  };

  const handleShowApplicants = async (jobIdx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedJobIdx(jobIdx);
    setApplicantsLoading(true);
    try {
      const response = await fetch(`/api/jobs/${jobIdx}/applicants`);
      if (response.ok) {
        const data = await response.json();
        setApplicants(data);
      }
    } catch (err) {
      console.error('Failed to fetch applicants:', err);
    } finally {
      setApplicantsLoading(false);
      setSelectedApplicants(new Set());
      setNotificationMessage('');
      setShowApplicantsModal(true);
    }
  };

  const getStatusLabel = (status: string) => {
    if (status === 'S') return '지원';
    if (status === 'C') return '취소';
    return status;
  };

  const getStatusColor = (status: string) => {
    if (status === 'S') return 'bg-blue-100 text-blue-700';
    if (status === 'C') return 'bg-red-100 text-red-700';
    return 'bg-gray-100 text-gray-700';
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

  const handleCancelApplicant = async (applicantIdx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('지원을 취소하시겠습니까?')) return;
    
    try {
      const response = await fetch(`/api/work/${applicantIdx}/cancel`, {
        method: 'PUT',
      });
      
      if (response.ok) {
        setApplicants(prev => prev.map(a => 
          a.idx === applicantIdx ? { ...a, status: 'C' } : a
        ));
      } else {
        const data = await response.json();
        alert(data.message || '취소 처리 중 오류가 발생했습니다.');
      }
    } catch (err) {
      console.error('Cancel applicant error:', err);
      alert('취소 처리 중 오류가 발생했습니다.');
    }
  };

  useEffect(() => {
    const fetchPageSize = async () => {
      try {
        const response = await fetch('/api/config/list-page-size');
        if (response.ok) {
          const data = await response.json();
          setPageSize(data.pageSize || 10);
        }
      } catch (err) {
        console.error('Failed to fetch page size:', err);
      }
    };
    fetchPageSize();
  }, []);

  useEffect(() => {
    const fetchCodes = async () => {
      try {
        const [parRes, bloRes, taxRes, beeRes] = await Promise.all([
          fetch('/api/codes/group/8'),
          fetch('/api/codes/group/10'),
          fetch('/api/codes/group/9'),
          fetch('/api/codes/group/7'),
        ]);
        
        if (!parRes.ok || !bloRes.ok || !taxRes.ok || !beeRes.ok) {
          throw new Error('Failed to fetch codes');
        }
        
        const [parCodes, bloCodes, taxCodes, beeCodes] = await Promise.all([
          parRes.json(),
          bloRes.json(),
          taxRes.json(),
          beeRes.json(),
        ]);
        
        const map: Record<string, Record<string, string>> = {};
        
        parCodes.forEach((c: any) => {
          if (!map['par']) map['par'] = {};
          map['par'][c.code] = c.codenm;
        });
        
        bloCodes.forEach((c: any) => {
          if (!map['blo']) map['blo'] = {};
          map['blo'][c.code] = c.codenm;
        });
        
        taxCodes.forEach((c: any) => {
          if (!map['tax']) map['tax'] = {};
          map['tax'][c.code] = c.codenm;
        });
        
        beeCodes.forEach((c: any) => {
          if (!map['bee']) map['bee'] = {};
          map['bee'][c.code] = c.codenm;
        });
        
        setCodeMap(map);
      } catch (err) {
        console.error('Failed to fetch codes:', err);
      }
    };
    
    fetchCodes();
  }, []);

  const getGroupLabel = (type: string) => {
    if (type === 'par') return codeMap['par']?.['0'] || '';
    if (type === 'blo') return codeMap['blo']?.['0'] || '';
    if (type === 'tax') return codeMap['tax']?.['0'] || '';
    if (type === 'bee') return codeMap['bee']?.['0'] || '';
    return '';
  };

  const [totalJobs, setTotalJobs] = useState(0);

  useEffect(() => {
    const fetchJobs = async () => {
      if (!user?.mb_id) {
        setLoading(false);
        return;
      }
      
      try {
        setLoading(true);
        const savedCount = sessionStorage.getItem('job-seek-count');
        const initialLimit = savedCount ? Math.max(parseInt(savedCount), pageSize) : pageSize;
        
        const userId = `?userId=${encodeURIComponent(user.mb_id)}`;
        const response = await fetch(`/api/jobs/seek/list${userId}&limit=${initialLimit}&offset=0`);
        if (!response.ok) {
          throw new Error('구직 정보를 불러올 수 없습니다.');
        }
        const data = await response.json();
        
        setJobs(data.jobs);
        setDisplayedJobs(data.jobs);
        setTotalJobs(data.total);
        setHasMore(data.jobs.length < data.total);
      } catch (err) {
        setError(err instanceof Error ? err.message : '오류가 발생했습니다.');
      } finally {
        setLoading(false);
      }
    };

    if (pageSize > 0) {
      fetchJobs();
    }
  }, [pageSize, refreshKey, user?.mb_id]);

  const loadMore = useCallback(async () => {
    if (loadingMore || !hasMore || !user?.mb_id) return;
    
    setLoadingMore(true);
    try {
      const currentLength = displayedJobs.length;
      const userId = `?userId=${encodeURIComponent(user.mb_id)}`;
      const response = await fetch(`/api/jobs/seek/list${userId}&limit=${pageSize}&offset=${currentLength}`);
      if (!response.ok) {
        throw new Error('추가 데이터를 불러올 수 없습니다.');
      }
      const data = await response.json();
      
      setJobs(prev => [...prev, ...data.jobs]);
      setDisplayedJobs(prev => [...prev, ...data.jobs]);
      setHasMore(currentLength + data.jobs.length < totalJobs);
    } catch (err) {
      console.error('Load more error:', err);
    } finally {
      setLoadingMore(false);
    }
  }, [displayedJobs.length, pageSize, loadingMore, hasMore, totalJobs, user?.mb_id]);

  useEffect(() => {
    if (observerRef.current) {
      observerRef.current.disconnect();
    }

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingMore && !loading) {
          loadMore();
        }
      },
      { threshold: 0.1 }
    );

    if (loadMoreRef.current) {
      observerRef.current.observe(loadMoreRef.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [loadMore, hasMore, loadingMore, loading]);

  return (
    <UsrJobLayout activeTab="seek" onRefresh={handleRefresh}>
      <div className="max-w-6xl mx-auto">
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

        {!loading && !error && displayedJobs.length === 0 && (
          <div className="bg-white p-8 rounded-lg shadow-sm text-center text-slate-500">
            <p>등록된 자료가 없습니다.</p>
          </div>
        )}

        {!loading && !error && displayedJobs.length > 0 && (
          <div className="space-y-4">
            {displayedJobs.map((job) => (
              <div 
                key={job.idx} 
                data-testid={`job-card-${job.idx}`}
                className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow cursor-pointer relative overflow-hidden flex items-start gap-4"
                onClick={() => handleJobClick(job.idx)}
              >
                {job.workclose === 'Y' && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <span className="text-6xl font-bold text-red-500/30 rotate-[-15deg] select-none">마감</span>
                  </div>
                )}
                <div className={`flex-1 ${job.workclose === 'Y' ? 'opacity-60' : ''}`}>
                  <h3 className="text-lg font-bold text-slate-900 mb-2 truncate" data-testid={`job-title-${job.idx}`}>
                    {job.title}
                  </h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-slate-700">
                      <MapPin size={16} className="text-blue-600 flex-shrink-0" />
                      <span data-testid={`job-addr-${job.idx}`} className="truncate">{job.addr1}</span>
                    </div>
                    {(job.con_bee === '1' || job.con_par === '1' || job.con_blo === '1' || job.con_tax === '1') && (
                      <div className="flex items-center gap-2 text-xs flex-wrap" data-testid={`badges-${job.idx}`}>
                        <Info size={16} className="text-blue-600 flex-shrink-0" />
                        {job.con_bee === '1' && codeMap['bee'] && (
                          <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded" data-testid={`badge-bee-${job.idx}`}>
                            식비 {codeMap['bee']['1']}
                          </span>
                        )}
                        {job.con_par === '1' && codeMap['par'] && (
                          <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded" data-testid={`badge-par-${job.idx}`}>
                            주차 {codeMap['par']['1']}
                          </span>
                        )}
                        {job.con_blo === '1' && codeMap['blo'] && (
                          <span className="px-2 py-1 bg-green-100 text-green-700 rounded" data-testid={`badge-blo-${job.idx}`}>
                            혈압 {codeMap['blo']['1']}
                          </span>
                        )}
                        {job.con_tax === '1' && codeMap['tax'] && (
                          <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded" data-testid={`badge-tax-${job.idx}`}>
                            세금공제 {codeMap['tax']['1']}
                          </span>
                        )}
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-slate-700 flex-wrap">
                      <Users size={16} className="text-blue-600 flex-shrink-0" />
                      <span data-testid={`job-count-${job.idx}`}>{job.workcount}명</span>
                      <span className="text-slate-400">|</span>
                      <span className="text-blue-600 flex-shrink-0 font-bold text-sm">₩</span>
                      <span data-testid={`job-pay-${job.idx}`}>{parseInt(job.paymoney || '0').toLocaleString()}원</span>
                      <span className="text-slate-400">|</span>
                      <Calendar size={16} className="text-blue-600 flex-shrink-0" />
                      <span data-testid={`job-date-${job.idx}`}>
                        {job.workdate ? `${job.workdate.slice(4, 6)}-${job.workdate.slice(6, 8)} ${job.wfdate?.slice(8, 10)}:${job.wfdate?.slice(10, 12)} ~ ${job.wtdate?.slice(8, 10)}:${job.wtdate?.slice(10, 12)}` : '시간 미정'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2 flex-shrink-0">
                  <button
                    data-testid={`button-copy-${job.idx}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      const tomorrow = addDays(new Date(), 1);
                      const workdateStr = format(tomorrow, 'yyyyMMdd');
                      const copiedJob = {
                        ...job,
                        idx: undefined,
                        workdate: workdateStr,
                        wfdate: workdateStr + '0700',
                        wtdate: workdateStr + '1700',
                        regdate: undefined,
                        status: 'A'
                      };
                      sessionStorage.setItem('copyJobData', JSON.stringify(copiedJob));
                      setLocation('/usr/job-staff-create');
                    }}
                    className="px-4 py-2 font-medium text-sm rounded-md whitespace-nowrap bg-slate-600 text-white hover:bg-slate-700 transition-colors"
                  >
                    복사
                  </button>
                  <button
                    data-testid={`button-applicants-${job.idx}`}
                    onClick={(e) => handleShowApplicants(job.idx, e)}
                    disabled={Number((job as any).applicant_count || 0) === 0}
                    className={`px-4 py-2 font-medium text-sm rounded-md whitespace-nowrap transition-colors ${
                      Number((job as any).applicant_count || 0) > 0
                        ? 'bg-green-600 text-white hover:bg-green-700'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    지원자보기
                  </button>
                  <button
                    data-testid={`button-print-${job.idx}`}
                    disabled
                    className="px-4 py-2 font-medium text-sm rounded-md whitespace-nowrap bg-gray-300 text-gray-500 cursor-not-allowed"
                  >
                    출력확인
                  </button>
                </div>
              </div>
            ))}

            <div ref={loadMoreRef} className="py-4 text-center">
              {loadingMore && (
                <div className="flex items-center justify-center gap-2 text-slate-500">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>불러오는 중...</span>
                </div>
              )}
            </div>
          </div>
        )}

        {showApplicantsModal && (
          <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 sm:p-4">
            <div className="bg-white rounded-t-2xl sm:rounded-lg shadow-lg w-full sm:max-w-2xl h-[85vh] sm:h-auto sm:max-h-[80vh] overflow-hidden flex flex-col relative">
              <div className="flex items-center justify-between p-3 sm:p-4 border-b">
                <div className="w-12 h-1 bg-gray-300 rounded-full absolute top-2 left-1/2 -translate-x-1/2 sm:hidden" />
                <h2 className="text-lg font-bold">{displayedJobs.find(job => job.idx === selectedJobIdx)?.title || '지원자 목록'}</h2>
                <button
                  onClick={() => setShowApplicantsModal(false)}
                  className="px-4 py-2 text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 rounded-md transition-colors"
                  data-testid="button-close-applicants-modal"
                >
                  닫기
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto pb-8">
                {applicantsLoading ? (
                  <div className="flex items-center justify-center h-32 text-slate-500">
                    <Loader2 className="h-5 w-5 animate-spin mr-2" />
                    로딩 중...
                  </div>
                ) : applicants.length === 0 ? (
                  <div className="flex items-center justify-center h-32 text-slate-500">
                    지원자가 없습니다.
                  </div>
                ) : (
                  <table className="w-full">
                    <thead className="bg-gray-50 sticky top-0">
                      <tr>
                        <th className="px-3 py-2 text-center text-sm font-semibold text-gray-700 w-10">
                          <input
                            type="checkbox"
                            data-testid="checkbox-select-all-applicants"
                            checked={applicants.length > 0 && selectedApplicants.size === applicants.length}
                            onChange={(e) => {
                              if (e.target.checked) {
                                const allIdxs = new Set(applicants.map(a => a.idx));
                                setSelectedApplicants(allIdxs);
                              } else {
                                setSelectedApplicants(new Set());
                              }
                            }}
                            className="w-4 h-4 cursor-pointer"
                          />
                        </th>
                        <th className="px-4 py-2 text-center text-sm font-semibold text-gray-700">지원자</th>
                        <th className="px-4 py-2 text-center text-sm font-semibold text-gray-700">전화번호</th>
                        <th className="px-4 py-2 text-center text-sm font-semibold text-gray-700">상태</th>
                        <th className="px-4 py-2 text-center text-sm font-semibold text-gray-700">일시</th>
                        <th className="px-4 py-2 text-center text-sm font-semibold text-gray-700">취소</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {applicants.map((applicant) => (
                        <tr
                          key={applicant.idx}
                          data-testid={`applicant-row-${applicant.idx}`}
                          className={applicant.status === 'S' ? 'bg-yellow-200' : applicant.status === 'C' ? 'bg-red-100' : ''}
                        >
                          <td className="px-3 py-3 text-center">
                            <input
                              type="checkbox"
                              data-testid={`checkbox-applicant-${applicant.idx}`}
                              checked={selectedApplicants.has(applicant.idx)}
                              onChange={(e) => {
                                const newSet = new Set(selectedApplicants);
                                if (e.target.checked) {
                                  newSet.add(applicant.idx);
                                } else {
                                  newSet.delete(applicant.idx);
                                }
                                setSelectedApplicants(newSet);
                              }}
                              className="w-4 h-4 cursor-pointer"
                            />
                          </td>
                          <td className="px-4 py-3 text-sm font-medium text-center">{applicant.username}</td>
                          <td className="px-4 py-3 text-sm text-center">{applicant.mb_hp || '-'}</td>
                          <td className="px-4 py-3 text-sm text-center">
                            <span
                              data-testid={`status-${applicant.idx}`}
                              className={`text-sm ${applicant.status === 'S' ? 'text-blue-600' : applicant.status === 'C' ? 'text-red-600' : 'text-gray-600'}`}
                            >
                              {getStatusLabel(applicant.status)}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm text-center">{formatApplicantDate(applicant.regdate)}</td>
                          <td className="px-4 py-3 text-center">
                            {['S', 'O', 'R'].includes(applicant.status) ? (
                              <button
                                onClick={(e) => handleCancelApplicant(applicant.idx, e)}
                                data-testid={`button-cancel-applicant-${applicant.idx}`}
                                className="px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-50 border border-red-300 rounded transition-colors"
                              >
                                취소
                              </button>
                            ) : (
                              <span className="text-gray-400 text-xs">-</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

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
                  <button
                    onClick={async () => {
                      if (!notificationMessage.trim()) {
                        alert('메시지를 입력해주세요.');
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
                            job_idx: selectedJobIdx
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
                    }}
                    disabled={sendingNotification || !notificationMessage.trim() || selectedApplicants.size === 0}
                    data-testid="button-send-notification"
                    className="w-full px-4 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                  >
                    {sendingNotification ? '전송 중...' : '전송'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </UsrJobLayout>
  );
}
