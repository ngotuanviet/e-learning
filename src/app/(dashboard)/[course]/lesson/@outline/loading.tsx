import React from 'react';

const OutlineLoading = () => {
  return (
    <div>
      <div className="h-3 w-full mb-2 skeleton rounded-full"></div>
      <div className="flex flex-col gap-3">
        <div className="skeleton w-full h-14 rounded-lg"></div>
        <div className="skeleton w-full h-14 rounded-lg"></div>
        <div className="skeleton w-full h-14 rounded-lg"></div>
      </div>
    </div>
  );
};

export default OutlineLoading;

