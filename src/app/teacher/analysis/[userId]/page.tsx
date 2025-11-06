'use client';

import StudentReport from '@/app/teacher/components/student-report';
import React from 'react';
import { useParams } from 'next/navigation';

export default function TeacherAnalysisPage() {
  const params = useParams();
  const userId = params.userId as string;

  if (!userId) {
    return <div>User ID not provided.</div>;
  }

  return (
    <StudentReport userId={userId} />
  );
}
