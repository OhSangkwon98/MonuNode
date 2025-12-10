import React from 'react';
import { useLocation } from 'wouter';
import { Bell, Settings } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';

export default function JobHeader() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();

  const handleLogout = () => {
    logout();
  };

  const handleProfile = () => {
    // Placeholder for profile page
    setLocation('/usr/profile');
  };

  return (
    <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
      {/* Left: User Name */}
      <div className="flex items-center gap-2">
        <h1 className="text-lg font-semibold text-slate-900">
          {user?.mb_name || '사용자'}님
        </h1>
      </div>

      {/* Right: Icons */}
      <div className="flex items-center gap-4">
        {/* Notification Icon */}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          data-testid="button-notification"
          className="text-slate-600 hover:text-slate-900"
        >
          <Bell size={20} />
        </Button>

        {/* Settings Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              data-testid="button-settings"
              className="text-slate-600 hover:text-slate-900"
            >
              <Settings size={20} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem onClick={handleProfile} data-testid="menu-profile">
              프로필
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleLogout}
              data-testid="menu-logout"
              className="text-red-600 focus:text-red-600"
            >
              로그아웃
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
