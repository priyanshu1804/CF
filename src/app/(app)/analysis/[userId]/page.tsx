'use client';

import { useUser } from '@/firebase';
import UserAnalysis from '@/app/(app)/dashboard/components/user-analysis';

export default function AnalysisPage() {
  const { user } = useUser();
  
  if (!user) {
    return <div>Loading...</div>
  }

  return (
    <UserAnalysis userId={user.uid} />
  );
}
