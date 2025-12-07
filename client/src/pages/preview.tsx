import React from 'react';
import { useLocation } from 'wouter';
import AdmLogin from '@/pages/auth/adm-login';
import UsrLogin from '@/pages/auth/usr-login';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

export default function PreviewPage() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-900">로그인 페이지 비교</h1>
        <Button 
          variant="outline" 
          size="sm"
          onClick={() => setLocation('/usr/login')}
        >
          <X className="w-4 h-4 mr-2" />
          닫기
        </Button>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-2 gap-4 h-[calc(100vh-120px)]">
        {/* Admin Login */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden flex flex-col">
          <div className="bg-slate-900 text-white px-4 py-3 font-semibold text-sm">
            관리자 로그인
          </div>
          <div className="flex-1 overflow-auto">
            <div className="scale-75 origin-top-left" style={{ width: '133.333%', height: '133.333%' }}>
              <AdmLogin />
            </div>
          </div>
        </div>

        {/* User Login */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden flex flex-col">
          <div className="bg-blue-600 text-white px-4 py-3 font-semibold text-sm">
            일반회원 로그인
          </div>
          <div className="flex-1 overflow-auto">
            <div className="scale-75 origin-top-left" style={{ width: '133.333%', height: '133.333%' }}>
              <UsrLogin />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
