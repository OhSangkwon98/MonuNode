import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '@/lib/auth';
import { useLocation } from 'wouter';
import { 
  MapPin,
  Users,
  Calendar,
  Loader2,
  Info
} from 'lucide-react';
import type { Job } from '@shared/schema';
import UsrJobLayout from './components/usr-job-layout';

export default function UsrJobMy() {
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

  const handleRefresh = useCallback(() => {
    setRefreshKey(prev => prev + 1);
    scrollRestoredRef.current = false;
  }, []);

  // Save scroll position when unmounting
  useEffect(() => {
    return () => {
      sessionStorage.setItem('job-my-scroll', window.scrollY.toString());
    };
  }, []);

  // Restore scroll position after data is loaded
  useEffect(() => {
    if (!loading && displayedJobs.length > 0 && !scrollRestoredRef.current) {
      const savedScroll = sessionStorage.getItem('job-my-scroll');
      if (savedScroll) {
        scrollRestoredRef.current = true;
        setTimeout(() => {
          window.scrollTo(0, parseInt(savedScroll));
        }, 100);
      }
    }
  }, [loading, displayedJobs.length]);

  const handleJobClick = (jobIdx: number) => {
    sessionStorage.setItem('job-my-scroll', window.scrollY.toString());
    sessionStorage.setItem('job-my-count', displayedJobs.length.toString());
    setLocation(`/usr/job-my-detail/${jobIdx}`);
  };

  const handleFieldTrip = async (e: React.MouseEvent<HTMLButtonElement>, jobIdx: number) => {
    e.stopPropagation();
    try {
      const response = await fetch(`/api/work/${jobIdx}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'S' })
      });
      if (response.ok) {
        handleRefresh();
      } else {
        console.error('Failed to update work status');
      }
    } catch (err) {
      console.error('Error updating work status:', err);
    }
  };

  const handleCancel = async (e: React.MouseEvent<HTMLButtonElement>, jobIdx: number) => {
    e.stopPropagation();
    try {
      const response = await fetch(`/api/work/${jobIdx}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'O' })
      });
      if (response.ok) {
        handleRefresh();
      } else {
        console.error('Failed to update work status');
      }
    } catch (err) {
      console.error('Error updating work status:', err);
    }
  };

  const getWorkStartTime = (wfdate: string): Date | null => {
    if (!wfdate || wfdate.length < 10) return null;
    const year = parseInt(wfdate.slice(0, 4));
    const month = parseInt(wfdate.slice(4, 6));
    const day = parseInt(wfdate.slice(6, 8));
    const hour = parseInt(wfdate.slice(8, 10));
    const min = parseInt(wfdate.slice(10, 12)) || 0;
    return new Date(year, month - 1, day, hour, min);
  };

  const isFieldTripButtonEnabled = (wfdate: string): boolean => {
    const startTime = getWorkStartTime(wfdate);
    if (!startTime) return false;
    const now = new Date();
    const threeHoursBefore = new Date(startTime.getTime() - 3 * 60 * 60 * 1000);
    return now >= threeHoursBefore && now <= startTime;
  };

  const isCancelButtonEnabled = (wfdate: string): boolean => {
    const startTime = getWorkStartTime(wfdate);
    if (!startTime) return false;
    const now = new Date();
    return now <= startTime;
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
        const savedCount = sessionStorage.getItem('job-my-count');
        const initialLimit = savedCount ? Math.max(parseInt(savedCount), pageSize) : pageSize;
        
        const response = await fetch(`/api/jobs/my/list?userId=${encodeURIComponent(user.mb_id)}&limit=${initialLimit}&offset=0`);
        if (!response.ok) {
          throw new Error('나의 일을 불러올 수 없습니다.');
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
      const response = await fetch(`/api/jobs/my/list?userId=${encodeURIComponent(user.mb_id)}&limit=${pageSize}&offset=${currentLength}`);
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
    <UsrJobLayout activeTab="my" onRefresh={handleRefresh}>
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
            <p>등록된 구인 정보가 없습니다.</p>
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
                    data-testid={`button-field-trip-${job.idx}`}
                    onClick={(e) => handleFieldTrip(e, job.idx)}
                    disabled={!isFieldTripButtonEnabled(job.wfdate)}
                    className={`px-4 py-2 font-medium text-sm rounded-md whitespace-nowrap transition-colors ${
                      isFieldTripButtonEnabled(job.wfdate)
                        ? 'bg-blue-600 text-white hover:bg-blue-700 cursor-pointer'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    현장출발
                  </button>
                  <button
                    data-testid={`button-cancel-${job.idx}`}
                    onClick={(e) => handleCancel(e, job.idx)}
                    disabled={!isCancelButtonEnabled(job.wfdate)}
                    className={`px-4 py-2 font-medium text-sm rounded-md whitespace-nowrap transition-colors ${
                      isCancelButtonEnabled(job.wfdate)
                        ? 'bg-purple-600 text-white hover:bg-purple-700 cursor-pointer'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    선택취소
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
              {!hasMore && displayedJobs.length > 0 && (
                <p className="text-slate-400 text-sm">모든 구인 정보를 불러왔습니다.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </UsrJobLayout>
  );
}
