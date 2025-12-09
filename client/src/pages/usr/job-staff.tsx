import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { 
  Home, 
  Bell,
  Settings,
  Briefcase,
  MapPin,
  DollarSign,
  Users,
  Calendar
} from 'lucide-react';
import type { Job } from '@shared/schema';

export default function UsrJobStaff() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Protect route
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

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/jobs?limit=50&offset=0');
        if (!response.ok) {
          throw new Error('구인 정보를 불러올 수 없습니다.');
        }
        const data = await response.json();
        // Filter only approved jobs (status === 'A')
        const approvedJobs = data.jobs.filter((job: Job) => job.status === 'A');
        setJobs(approvedJobs);
      } catch (err) {
        setError(err instanceof Error ? err.message : '오류가 발생했습니다.');
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top Navigation */}
      <header className="bg-white border-b shadow-sm sticky top-0 z-10">
        <div className="px-4 h-16 flex items-center justify-between">
          {/* Left: Home Icon */}
          <button 
            onClick={() => setLocation('/usr/dashboard')}
            className="bg-blue-600 text-white p-1.5 rounded-full hover:bg-blue-700"
          >
            <Home size={20} />
          </button>

          {/* Center: Navigation */}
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

          {/* Right: User Info & Icons */}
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

      {/* Main Content */}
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

          {!loading && !error && jobs.length === 0 && (
            <div className="bg-white p-8 rounded-lg shadow-sm text-center text-slate-500">
              <p>구인 정보가 없습니다.</p>
            </div>
          )}

          {!loading && !error && jobs.length > 0 && (
            <div className="space-y-4">
              {jobs.map((job) => (
                <div 
                  key={job.idx} 
                  data-testid={`job-card-${job.idx}`}
                  className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => setLocation(`/usr/job-detail/${job.idx}`)}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Left Column */}
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 mb-2" data-testid={`job-title-${job.idx}`}>
                        {job.title}
                      </h3>
                      <p className="text-sm text-slate-600 mb-3" data-testid={`job-company-${job.idx}`}>
                        {job.comname}
                      </p>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2 text-slate-700">
                          <MapPin size={16} className="text-blue-600 flex-shrink-0" />
                          <span data-testid={`job-addr-${job.idx}`}>{job.addr1}</span>
                        </div>
                        <div className="flex items-center gap-2 text-slate-700">
                          <DollarSign size={16} className="text-blue-600 flex-shrink-0" />
                          <span data-testid={`job-pay-${job.idx}`}>{job.paymoney}원</span>
                        </div>
                      </div>
                    </div>

                    {/* Right Column */}
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2 text-slate-700">
                        <Users size={16} className="text-blue-600 flex-shrink-0" />
                        <span data-testid={`job-count-${job.idx}`}>{job.workcount}명 모집</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-700">
                        <Calendar size={16} className="text-blue-600 flex-shrink-0" />
                        <span data-testid={`job-date-${job.idx}`}>
                          {job.wfdate ? new Date(job.wfdate.substring(0, 4) + '-' + job.wfdate.substring(4, 6) + '-' + job.wfdate.substring(6, 8)).toLocaleDateString('ko-KR') : '날짜 미정'}
                        </span>
                      </div>
                      <div className="flex gap-2 pt-4">
                        <Button 
                          size="sm" 
                          className="flex-1 bg-blue-600 hover:bg-blue-700"
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                        >
                          상세보기
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
