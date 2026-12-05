'use client';

import { Input } from '@/components/ui/input';
import useQueryString from '@/hooks/useQueryString';
import { debounce } from 'lodash';
import React, { useMemo } from 'react';

interface TableSearchProps {
  placeholder?: string;
  className?: string;
}

const TableSearch = ({
  placeholder = 'Tìm kiếm...',
  className,
}: TableSearchProps) => {
  const { searchParams, handleSearchData } = useQueryString();
  const currentSearch = searchParams.get('search') || '';

  const debouncedSearch = useMemo(
    () =>
      debounce((value: string) => {
        handleSearchData(value);
      }, 500),
    [handleSearchData]
  );

  return (
    <Input
      key={currentSearch}
      defaultValue={currentSearch}
      placeholder={placeholder}
      className={className}
      onChange={(e) => debouncedSearch(e.target.value)}
    />
  );
};

export default TableSearch;
