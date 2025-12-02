import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  Users,
  FileText,
  Sparkles,
  Settings,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSettingsStore } from '@/stores/settingsStore';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  children?: { label: string; href: string }[];
}

const navigation: NavItem[] = [
  {
    label: '대시보드',
    href: '/',
    icon: <LayoutDashboard className="h-5 w-5" />,
  },
  {
    label: '교육과정',
    href: '/curriculum',
    icon: <BookOpen className="h-5 w-5" />,
    children: [
      { label: '학교 교육과정', href: '/curriculum/school' },
      { label: '학년 교육과정', href: '/curriculum/grade' },
      { label: '학급 교육과정', href: '/curriculum/class' },
      { label: '주간 계획', href: '/curriculum/weekly' },
    ],
  },
  {
    label: '평가',
    href: '/assessment',
    icon: <ClipboardList className="h-5 w-5" />,
    children: [
      { label: '평가 계획', href: '/assessment/plan' },
      { label: '성적 입력', href: '/assessment/input' },
      { label: '성적 분석', href: '/assessment/analytics' },
    ],
  },
  {
    label: '학생 관리',
    href: '/students',
    icon: <Users className="h-5 w-5" />,
  },
  {
    label: '생활기록부',
    href: '/records',
    icon: <FileText className="h-5 w-5" />,
    children: [
      { label: '창의적 체험활동', href: '/records/creative' },
      { label: '행동특성', href: '/records/behavior' },
      { label: '교과별 세특', href: '/records/subject' },
      { label: '템플릿', href: '/records/templates' },
    ],
  },
  {
    label: 'AI 일괄생성',
    href: '/records/batch',
    icon: <Sparkles className="h-5 w-5" />,
  },
  {
    label: '설정',
    href: '/settings',
    icon: <Settings className="h-5 w-5" />,
  },
];

interface SidebarProps {
  isOpen: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const location = useLocation();
  const { schoolName, grade, classNumber } = useSettingsStore();
  const [expandedItems, setExpandedItems] = React.useState<string[]>([]);

  const toggleExpand = (href: string) => {
    setExpandedItems((prev) =>
      prev.includes(href) ? prev.filter((h) => h !== href) : [...prev, href]
    );
  };

  const isActive = (href: string) => {
    if (href === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(href);
  };

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-40 h-screen w-64 bg-white border-r transition-transform lg:translate-x-0',
        isOpen ? 'translate-x-0' : '-translate-x-full'
      )}
    >
      {/* 로고 */}
      <div className="h-16 flex items-center px-4 border-b">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
            <FileText className="h-5 w-5 text-white" />
          </div>
          <span className="font-bold text-lg">EduRecord Pro</span>
        </Link>
      </div>

      {/* 학교/학급 정보 */}
      {(schoolName || grade) && (
        <div className="p-4 border-b bg-gray-50">
          <p className="text-sm font-medium text-gray-900">
            {schoolName || '학교 미설정'}
          </p>
          {grade && classNumber && (
            <p className="text-sm text-gray-500">
              {grade}학년 {classNumber}반
            </p>
          )}
        </div>
      )}

      {/* 네비게이션 */}
      <nav className="p-4 space-y-1 overflow-y-auto h-[calc(100vh-8rem)]">
        {navigation.map((item) => {
          const active = isActive(item.href);
          const expanded = expandedItems.includes(item.href);
          const hasChildren = item.children && item.children.length > 0;

          return (
            <div key={item.href}>
              {hasChildren ? (
                <button
                  onClick={() => toggleExpand(item.href)}
                  className={cn(
                    'w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg transition-colors',
                    active
                      ? 'bg-primary/10 text-primary'
                      : 'text-gray-600 hover:bg-gray-100'
                  )}
                >
                  <div className="flex items-center gap-3">
                    {item.icon}
                    <span className="text-sm font-medium">{item.label}</span>
                  </div>
                  {expanded ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                </button>
              ) : (
                <Link
                  to={item.href}
                  onClick={onClose}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2 rounded-lg transition-colors',
                    active
                      ? 'bg-primary/10 text-primary'
                      : 'text-gray-600 hover:bg-gray-100'
                  )}
                >
                  {item.icon}
                  <span className="text-sm font-medium">{item.label}</span>
                </Link>
              )}

              {/* 서브메뉴 */}
              {hasChildren && expanded && (
                <div className="ml-8 mt-1 space-y-1">
                  {item.children!.map((child) => (
                    <Link
                      key={child.href}
                      to={child.href}
                      onClick={onClose}
                      className={cn(
                        'block px-3 py-2 text-sm rounded-lg transition-colors',
                        location.pathname === child.href
                          ? 'bg-primary/10 text-primary'
                          : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
                      )}
                    >
                      {child.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
};
