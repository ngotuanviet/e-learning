import LessonWrapper from '@/app/(dashboard)/[course]/lesson/LessonWrapper';
import React, { Suspense } from 'react';

const Layout = ({
  player,
  outline,
  children,
}: {
  player: React.ReactNode;
  outline: React.ReactNode;
  children: React.ReactNode;
}) => {
  return (
    <LessonWrapper>
      <Suspense>{player}</Suspense>
      <Suspense>{outline}</Suspense>
      {children}
    </LessonWrapper>
  );
};

export default Layout;
