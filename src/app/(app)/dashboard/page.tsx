'use client';

import { useUser } from '@/firebase';
import UserAnalysis from './components/user-analysis';

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();

  if (isUserLoading) {
    // You can return a global loading spinner here
    return <div>Loading...</div>;
  }
  
  if (!user) {
    // This should ideally be handled by middleware or a higher-order component
    return <div>Please log in to view your dashboard.</div>;
  }

  return (
    <UserAnalysis userId={user.uid} />
  );
}
