import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RecordGenerator, StudentSelector } from '@/components/records';
import { useStudentStore } from '@/stores/studentStore';
import { Student } from '@/types/student';

export const CreativeActivityPage: React.FC = () => {
  const { students, selectedStudent, selectStudent } = useStudentStore();
  const [activeTab, setActiveTab] = useState('autonomous');

  const handleStudentSelect = (student: Student) => {
    selectStudent(student);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">창의적 체험활동</h1>
        <p className="text-gray-500">
          자율활동, 동아리활동, 봉사활동, 진로활동 기록을 AI로 생성합니다.
        </p>
      </div>

      {/* 학생 선택 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">학생 선택</CardTitle>
        </CardHeader>
        <CardContent>
          {students.length > 0 ? (
            <StudentSelector
              students={students}
              selectedId={selectedStudent?.id || null}
              onSelect={handleStudentSelect}
            />
          ) : (
            <p className="text-gray-500 text-center py-4">
              등록된 학생이 없습니다. 먼저 학생을 등록해주세요.
            </p>
          )}
        </CardContent>
      </Card>

      {/* 기록 생성기 */}
      {selectedStudent ? (
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="autonomous">자율활동</TabsTrigger>
            <TabsTrigger value="club">동아리활동</TabsTrigger>
            <TabsTrigger value="volunteer">봉사활동</TabsTrigger>
            <TabsTrigger value="career">진로활동</TabsTrigger>
          </TabsList>

          <TabsContent value="autonomous" className="mt-6">
            <RecordGenerator
              studentId={selectedStudent.id}
              onSave={(content) => {
                console.log('Saved autonomous:', content);
              }}
            />
          </TabsContent>

          <TabsContent value="club" className="mt-6">
            <RecordGenerator
              studentId={selectedStudent.id}
              onSave={(content) => {
                console.log('Saved club:', content);
              }}
            />
          </TabsContent>

          <TabsContent value="volunteer" className="mt-6">
            <RecordGenerator
              studentId={selectedStudent.id}
              onSave={(content) => {
                console.log('Saved volunteer:', content);
              }}
            />
          </TabsContent>

          <TabsContent value="career" className="mt-6">
            <RecordGenerator
              studentId={selectedStudent.id}
              onSave={(content) => {
                console.log('Saved career:', content);
              }}
            />
          </TabsContent>
        </Tabs>
      ) : (
        <Card>
          <CardContent className="py-12 text-center text-gray-500">
            학생을 선택하면 기록을 생성할 수 있습니다.
          </CardContent>
        </Card>
      )}
    </div>
  );
};
