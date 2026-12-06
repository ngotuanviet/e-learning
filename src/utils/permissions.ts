import { EUserRole } from '@/types/enums';

export const ADMIN_ONLY_ROUTES = [
  '/manage/member',
  '/manage/coupon',
  '/manage/order',
];

export const MANAGE_ROUTES_BY_ROLE: Record<EUserRole, string[]> = {
  [EUserRole.ADMIN]: [
    '/manage/course',
    '/manage/member',
    '/manage/coupon',
    '/manage/order',
    '/manage/comment',
    '/manage/rating',
  ],
  [EUserRole.EXPERT]: [
    '/manage/course',
    '/manage/comment',
    '/manage/rating',
  ],
  [EUserRole.USER]: [],
};

export function canAccessManageRoute(
  role: EUserRole | undefined | null,
  url: string
): boolean {
  if (!url.startsWith('/manage')) return true;
  if (!role) return false;
  const allowedRoutes = MANAGE_ROUTES_BY_ROLE[role] || [];
  return allowedRoutes.some((route) => url.startsWith(route));
}
