import React from 'react';
import { Menu, Bell, User, LogOut, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAuthStore } from '@/stores/authStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { Semester } from '@/types/common';

interface HeaderProps {
  onMenuClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  const { user, profile, logout } = useAuthStore();
  const { currentYear, currentSemester, setCurrentYear, setCurrentSemester } = useSettingsStore();
  const [showUserMenu, setShowUserMenu] = React.useState(false);

  const years = [2024, 2025, 2026];

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white border-b flex items-center px-4 lg:px-6">
      {/* 모바일 메뉴 버튼 */}
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={onMenuClick}
      >
        <Menu className="h-5 w-5" />
      </Button>

      {/* 학년도/학기 선택 */}
      <div className="flex items-center gap-2 ml-4 lg:ml-0">
        <Select
          value={currentYear.toString()}
          onValueChange={(value) => setCurrentYear(parseInt(value))}
        >
          <SelectTrigger className="w-28">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {years.map((year) => (
              <SelectItem key={year} value={year.toString()}>
                {year}학년도
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={currentSemester.toString()}
          onValueChange={(value) => setCurrentSemester(parseInt(value) as Semester)}
        >
          <SelectTrigger className="w-24">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1">1학기</SelectItem>
            <SelectItem value="2">2학기</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* 우측 메뉴 */}
      <div className="ml-auto flex items-center gap-2">
        {/* 알림 */}
        <Button variant="ghost" size="icon">
          <Bell className="h-5 w-5" />
        </Button>

        {/* 사용자 메뉴 */}
        <div className="relative">
          <Button
            variant="ghost"
            className="flex items-center gap-2"
            onClick={() => setShowUserMenu(!showUserMenu)}
          >
            <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
              <User className="h-4 w-4" />
            </div>
            <span className="hidden md:inline text-sm font-medium">
              {profile?.displayName || user?.email}
            </span>
          </Button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border py-1">
              <a
                href="/settings"
                className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                <Settings className="h-4 w-4" />
                설정
              </a>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                로그아웃
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
