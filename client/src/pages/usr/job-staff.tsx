import React, { useState, useEffect, useRef, useCallback } from 'react';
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
import JobHeader from './components/job-header';

export default function UsrJobStaff() {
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
      sessionStorage.setItem('job-staff-scroll', window.scrollY.toString());
    };
  }, []);

  // Restore scroll position after data is loaded
  useEffect(() => {
    if (!loading && displayedJobs.length > 0 && !scrollRestoredRef.current) {
      const savedScroll = sessionStorage.getItem('job-staff-scroll');
      if (savedScroll) {
        scrollRestoredRef.current = true;
        setTimeout(() => {
          window.scrollTo(0, parseInt(savedScroll));
        }, 100);
      }
    }
  }, [loading, displayedJobs.length]);

  const handleJobClick = (jobIdx: number) => {
    sessionStorage.setItem('job-staff-scroll', window.scrollY.toString());
    sessionStorage.setItem('job-staff-count', displayedJobs.length.toString());
    setLocation(`/usr/job-detail/${jobIdx}`);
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

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/jobs?limit=500&offset=0');
        if (!response.ok) {
          throw new Error('구인 정보를 불러올 수 없습니다.');
        }
        const data = await response.json();
        
        // 오늘 날짜를 YYYYMMDD 형식으로 가져오기
        const today = new Date();
        const todayStr = today.getFullYear() + 
          String(today.getMonth() + 1).padStart(2, '0') + 
          String(today.getDate()).padStart(2, '0');
        
        const approvedJobs = data.jobs.filter((job: Job) => {
          // 승인된 작업만 필터링
          if (job.status !== 'A') return false;
          
          // 근무일이 오늘 이후인 작업만 필터링 (wfdate는 YYYYMMDDHHMM 형식)
          if (job.wfdate) {
            const jobDate = job.wfdate.substring(0, 8); // YYYYMMDD 추출
            return jobDate >= todayStr;
          }
          
          return false;
        }).sort((a: Job, b: Job) => {
          // status asc
          const statusCompare = (a.status || '').localeCompare(b.status || '');
          if (statusCompare !== 0) return statusCompare;
          
          // workclose asc
          const closedCompare = (a.workclose || '').localeCompare(b.workclose || '');
          if (closedCompare !== 0) return closedCompare;
          
          // 작업일(wfdate) desc
          const aDate = a.wfdate || '';
          const bDate = b.wfdate || '';
          return bDate.localeCompare(aDate);
        });
        
        setJobs(approvedJobs);
        const savedCount = sessionStorage.getItem('job-staff-count');
        const initialCount = savedCount ? Math.max(parseInt(savedCount), pageSize) : pageSize;
        setDisplayedJobs(approvedJobs.slice(0, initialCount));
        setHasMore(approvedJobs.length > initialCount);
      } catch (err) {
        setError(err instanceof Error ? err.message : '오류가 발생했습니다.');
      } finally {
        setLoading(false);
      }
    };

    if (pageSize > 0) {
      fetchJobs();
    }
  }, [pageSize, refreshKey]);

  const loadMore = useCallback(() => {
    if (loadingMore || !hasMore) return;
    
    setLoadingMore(true);
    const currentLength = displayedJobs.length;
    const nextItems = jobs.slice(currentLength, currentLength + pageSize);
    
    setTimeout(() => {
      setDisplayedJobs(prev => [...prev, ...nextItems]);
      setHasMore(currentLength + nextItems.length < jobs.length);
      setLoadingMore(false);
    }, 300);
  }, [displayedJobs.length, jobs, pageSize, loadingMore, hasMore]);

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
    <>
      <JobHeader />
      <UsrJobLayout activeTab="staff" onRefresh={handleRefresh}>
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
            <p>구인 정보가 없습니다.</p>
          </div>
        )}

        {!loading && !error && displayedJobs.length > 0 && (
          <div className="space-y-4">
            {displayedJobs.map((job) => (
              <div 
                key={job.idx} 
                data-testid={`job-card-${job.idx}`}
                className={`bg-white p-6 rounded-lg shadow-sm relative overflow-hidden ${job.workclose === 'Y' ? 'cursor-not-allowed' : 'hover:shadow-md transition-shadow cursor-pointer'}`}
                onClick={() => job.workclose !== 'Y' && handleJobClick(job.idx)}
              >
                {job.workclose === 'Y' && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <span className="text-6xl font-bold text-red-500/30 rotate-[-15deg] select-none">마감</span>
                  </div>
                )}
                <div className={job.workclose === 'Y' ? 'opacity-60' : ''}>
                  <h3 className="text-lg font-bold text-slate-900 mb-2 truncate" data-testid={`job-title-${job.idx}`}>
                    {job.title}
                  </h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-slate-700">
                      <MapPin size={16} className="text-blue-600 flex-shrink-0" />
                      <span data-testid={`job-addr-${job.idx}`} className="truncate">{job.addr1}</span>
                    </div>
                    {(() => {
                      if (job.con_par === '1' && codeMap['par']) {
                        return (
                          <div className="flex items-center gap-2 text-xs" data-testid={`badges-${job.idx}`}>
                            <Info size={16} className="text-blue-600 flex-shrink-0" />
                            <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded" data-testid={`badge-info-${job.idx}`}>{getGroupLabel('par')} {codeMap['par']['1']}</span>
                          </div>
                        );
                      }
                      if (job.con_blo === '1' && codeMap['blo']) {
                        return (
                          <div className="flex items-center gap-2 text-xs" data-testid={`badges-${job.idx}`}>
                            <Info size={16} className="text-blue-600 flex-shrink-0" />
                            <span className="px-2 py-1 bg-green-100 text-green-700 rounded" data-testid={`badge-info-${job.idx}`}>{getGroupLabel('blo')} {codeMap['blo']['1']}</span>
                          </div>
                        );
                      }
                      if (job.con_tax === '1' && codeMap['tax']) {
                        return (
                          <div className="flex items-center gap-2 text-xs" data-testid={`badges-${job.idx}`}>
                            <Info size={16} className="text-blue-600 flex-shrink-0" />
                            <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded" data-testid={`badge-info-${job.idx}`}>{getGroupLabel('tax')} {codeMap['tax']['1']}</span>
                          </div>
                        );
                      }
                      if (job.con_bee === '1' && codeMap['bee']) {
                        return (
                          <div className="flex items-center gap-2 text-xs" data-testid={`badges-${job.idx}`}>
                            <Info size={16} className="text-blue-600 flex-shrink-0" />
                            <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded" data-testid={`badge-info-${job.idx}`}>{getGroupLabel('bee')} {codeMap['bee']['1']}</span>
                          </div>
                        );
                      }
                      return null;
                    })()}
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
    </>
  );
}
