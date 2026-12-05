'use client';

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import useQueryString from '@/hooks/useQueryString';
import React from 'react';

export type TFilterOption = {
  title: string;
  value: string;
};

interface StatusFilterProps {
  options: TFilterOption[];
  queryKey?: string;
  placeholder?: string;
  allLabel?: string;
  className?: string;
}

const StatusFilter = ({
  options,
  queryKey = 'status',
  placeholder = 'Chọn trạng thái',
  allLabel = 'Tất cả',
  className = 'w-full lg:w-48',
}: StatusFilterProps) => {
  const { searchParams, handleSelectFilter } = useQueryString();
  const currentValue = searchParams.get(queryKey) || '';

  const items = [
    { label: allLabel, value: '' },
    ...options.map((opt) => ({ label: opt.title, value: opt.value })),
  ];

  return (
    <Select
      value={currentValue}
      items={items}
      onValueChange={(value) => handleSelectFilter(queryKey, String(value || ''))}
    >
      <SelectTrigger className={className}>
        <SelectValue placeholder={placeholder}>
          {(val) => {
            const item = items.find((s) => s.value === val);
            return item ? item.label : placeholder;
          }}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectItem value="">{allLabel}</SelectItem>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.title}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
};

export default StatusFilter;
