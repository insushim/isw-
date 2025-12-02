import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { MainLayout } from '@/components/layout';
import { Dashboard } from '@/pages/Dashboard';
import { CreativeActivityPage } from '@/pages/records/CreativeActivityPage';
import { BatchGeneratorPage } from '@/pages/records/BatchGeneratorPage';
import { StudentListPage } from '@/pages/students/StudentListPage';
import { useAuthStore } from '@/stores/authStore';
import { PageLoading } from '@/components/common/LoadingSpinner';

// Placeholder pages
const PlaceholderPage: React.FC<{ title: string }> = ({ title }) => (
  <div className="text-center py-12">
    <h1 className="text-2xl font-bold mb-4">{title}</h1>
    <p className="text-gray-500">이 페이지는 개발 중입니다.</p>
  </div>
);

function App() {
  const { initialize, isInitialized } = useAuthStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  if (!isInitialized) {
    return <PageLoading message="앱을 로딩하는 중..." />;
  }

  return (
    <BrowserRouter>
      <Toaster position="top-center" richColors />
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Dashboard />} />

          {/* 교육과정 */}
          <Route path="curriculum">
            <Route index element={<Navigate to="school" replace />} />
            <Route path="school" element={<PlaceholderPage title="학교 교육과정" />} />
            <Route path="grade" element={<PlaceholderPage title="학년 교육과정" />} />
            <Route path="class" element={<PlaceholderPage title="학급 교육과정" />} />
            <Route path="weekly" element={<PlaceholderPage title="주간 계획" />} />
          </Route>

          {/* 평가 */}
          <Route path="assessment">
            <Route index element={<Navigate to="plan" replace />} />
            <Route path="plan" element={<PlaceholderPage title="평가 계획" />} />
            <Route path="input" element={<PlaceholderPage title="성적 입력" />} />
            <Route path="analytics" element={<PlaceholderPage title="성적 분석" />} />
          </Route>

          {/* 학생 관리 */}
          <Route path="students">
            <Route index element={<StudentListPage />} />
            <Route path=":id" element={<PlaceholderPage title="학생 상세" />} />
          </Route>

          {/* 생활기록부 */}
          <Route path="records">
            <Route index element={<Navigate to="creative" replace />} />
            <Route path="creative" element={<CreativeActivityPage />} />
            <Route path="behavior" element={<PlaceholderPage title="행동특성" />} />
            <Route path="subject" element={<PlaceholderPage title="교과별 세특" />} />
            <Route path="batch" element={<BatchGeneratorPage />} />
            <Route path="templates" element={<PlaceholderPage title="템플릿 라이브러리" />} />
          </Route>

          {/* 설정 */}
          <Route path="settings" element={<PlaceholderPage title="설정" />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
