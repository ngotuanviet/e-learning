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
    <div className='grid lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-10 items-start '>
      <Suspense>{player}</Suspense>
      <Suspense>{outline}</Suspense>
      {children}
    </div>
  );
};

export default Layout;
