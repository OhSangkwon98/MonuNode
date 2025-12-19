import React, { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '@/lib/auth';
import { Loader2 } from 'lucide-react';

export default function SysAutoLogin() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const performAutoLogin = async () => {
      try {
        // Extract query parameters from URL
        const params = new URLSearchParams(window.location.search);
        const mb_id = params.get('mb_id');
        const device_id = params.get('device_id');

        if (!mb_id) {
          setError('아이디 정보가 없습니다.');
          setTimeout(() => setLocation('/usr/login'), 2000);
          return;
        }

        // Get user info from DB (including password) and update device info
        const apiUrl = device_id 
          ? `/api/member/${mb_id}?device_id=${encodeURIComponent(device_id)}`
          : `/api/member/${mb_id}`;
        
        const userResponse = await fetch(apiUrl);

        if (!userResponse.ok) {
          const errorData = await userResponse.json();
          setError(errorData.message || '사용자 정보를 찾을 수 없습니다.');
          setTimeout(() => setLocation('/usr/login'), 2000);
          return;
        }

        const userData = await userResponse.json();

        // Check mb_type and redirect accordingly
        if (userData.mb_type === 'E') {
          // Withdrawn user - redirect to login page
          setError('탈퇴한 회원입니다. 로그인 페이지로 이동합니다.');
          setTimeout(() => setLocation('/usr/login'), 2000);
        } else if (userData.mb_type === 'U') {
          // Regular user - login and redirect to job list
          login(userData);
          setLocation('/usr/joblist');
        } else {
          // Other types - redirect to login page
          setError('접근 권한이 없습니다.');
          setTimeout(() => setLocation('/usr/login'), 2000);
        }
      } catch (error) {
        console.error('Auto-login error:', error);
        setError('자동 로그인 중 오류가 발생했습니다.');
        setTimeout(() => setLocation('/usr/login'), 2000);
      }
    };

    performAutoLogin();
  }, [login, setLocation]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h2 className="mt-6 text-2xl font-bold tracking-tight text-gray-900">
            로그인 중...
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            잠시만 기다려주세요.
          </p>
        </div>

        <div className="flex justify-center">
          <Loader2 className="h-12 w-12 text-blue-600 animate-spin" />
        </div>

        {error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}
      </div>
    </div>
  );
}
