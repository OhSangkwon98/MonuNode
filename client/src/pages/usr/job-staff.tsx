import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '@/lib/auth';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { 
  Home, 
  Bell,
  Settings,
  Briefcase,
  MapPin,
  Users,
  Calendar,
  Loader2
} from 'lucide-react';
import type { Job } from '@shared/schema';

export default function UsrJobStaff() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [displayedJobs, setDisplayedJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [pageSize, setPageSize] = useState(10);
  const [hasMore, setHasMore] = useState(true);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);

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
    const fetchJobs = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/jobs?limit=500&offset=0');
        if (!response.ok) {
          throw new Error('구인 정보를 불러올 수 없습니다.');
        }
        const data = await response.json();
        const approvedJobs = data.jobs.filter((job: Job) => job.status === 'A');
        setJobs(approvedJobs);
        setDisplayedJobs(approvedJobs.slice(0, pageSize));
        setHasMore(approvedJobs.length > pageSize);
      } catch (err) {
        setError(err instanceof Error ? err.message : '오류가 발생했습니다.');
      } finally {
        setLoading(false);
      }
    };

    if (pageSize > 0) {
      fetchJobs();
    }
  }, [pageSize]);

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
              className="text-sm bg-blue-50 border-blue-300"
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
            <Button variant="ghost" size="icon">
              <Bell className="h-5 w-5 text-slate-500" />
            </Button>
            <Button variant="ghost" size="icon">
              <Settings className="h-5 w-5 text-slate-500" />
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-8">
            <Briefcase size={28} className="text-blue-600" />
            <h1 className="text-2xl font-bold text-slate-900">구인정보</h1>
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
                  className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => setLocation(`/usr/job-detail/${job.idx}`)}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 mb-2 truncate" data-testid={`job-title-${job.idx}`}>
                        {job.title}
                      </h3>
                      <p className="text-sm text-slate-600 mb-3" data-testid={`job-company-${job.idx}`}>
                        {job.comname}
                      </p>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2 text-slate-700">
                          <MapPin size={16} className="text-blue-600 flex-shrink-0" />
                          <span data-testid={`job-addr-${job.idx}`} className="truncate">{job.addr1}</span>
                        </div>
                        <div className="flex items-center gap-2 text-slate-700">
                          <span className="text-blue-600 flex-shrink-0 font-bold text-sm">₩</span>
                          <span data-testid={`job-pay-${job.idx}`}>{parseInt(job.paymoney || '0').toLocaleString()}원</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2 text-slate-700">
                        <Users size={16} className="text-blue-600 flex-shrink-0" />
                        <span data-testid={`job-count-${job.idx}`}>{job.workcount}명 모집</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-700">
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
      </main>
    </div>
  );
}
