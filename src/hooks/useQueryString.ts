'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';

export default function useQueryString() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (!value) {
        params.delete(name);
      } else {
        params.set(name, value);
      }
      return params.toString();
    },
    [searchParams]
  );

  const pushQueryParams = useCallback(
    (updates: Record<string, string | number | undefined>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, value]) => {
        if (value === undefined || value === '' || value === null) {
          params.delete(key);
        } else {
          params.set(key, String(value));
        }
      });
      const query = params.toString();
      router.push(query ? `${pathname}?${query}` : pathname);
    },
    [pathname, router, searchParams]
  );

  const handleSearchData = useCallback(
    (value: string) => {
      pushQueryParams({ search: value.trim(), page: undefined });
    },
    [pushQueryParams]
  );

  const handleSelectFilter = useCallback(
    (key: string, value: string) => {
      pushQueryParams({ [key]: value, page: undefined });
    },
    [pushQueryParams]
  );

  const handleChangePage = useCallback(
    (page: number) => {
      pushQueryParams({ page: page <= 1 ? undefined : page });
    },
    [pushQueryParams]
  );

  const currentPage = Math.max(1, Number(searchParams.get('page')) || 1);

  return {
    router,
    pathname,
    searchParams,
    currentPage,
    createQueryString,
    pushQueryParams,
    handleSearchData,
    handleSelectFilter,
    handleChangePage,
  };
}

export { useQueryString };
