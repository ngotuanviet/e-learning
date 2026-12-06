import { EUserRole } from '@/types/enums';
import { canAccessManageRoute } from '@/utils/permissions';

describe('RBAC - canAccessManageRoute', () => {
  it('allows public routes for any role or unauthenticated users', () => {
    expect(canAccessManageRoute(undefined, '/')).toBe(true);
    expect(canAccessManageRoute(undefined, '/study')).toBe(true);
    expect(canAccessManageRoute(EUserRole.USER, '/study')).toBe(true);
  });

  it('denies all /manage routes for unauthenticated users and USER role', () => {
    expect(canAccessManageRoute(undefined, '/manage/course')).toBe(false);
    expect(canAccessManageRoute(EUserRole.USER, '/manage/course')).toBe(false);
    expect(canAccessManageRoute(EUserRole.USER, '/manage/member')).toBe(false);
  });

  it('allows EXPERT only course, comment, and rating management routes', () => {
    expect(canAccessManageRoute(EUserRole.EXPERT, '/manage/course')).toBe(true);
    expect(canAccessManageRoute(EUserRole.EXPERT, '/manage/comment')).toBe(true);
    expect(canAccessManageRoute(EUserRole.EXPERT, '/manage/rating')).toBe(true);

    expect(canAccessManageRoute(EUserRole.EXPERT, '/manage/member')).toBe(false);
    expect(canAccessManageRoute(EUserRole.EXPERT, '/manage/coupon')).toBe(false);
    expect(canAccessManageRoute(EUserRole.EXPERT, '/manage/order')).toBe(false);
  });

  it('allows ADMIN full access to all /manage routes', () => {
    expect(canAccessManageRoute(EUserRole.ADMIN, '/manage/course')).toBe(true);
    expect(canAccessManageRoute(EUserRole.ADMIN, '/manage/member')).toBe(true);
    expect(canAccessManageRoute(EUserRole.ADMIN, '/manage/coupon')).toBe(true);
    expect(canAccessManageRoute(EUserRole.ADMIN, '/manage/order')).toBe(true);
    expect(canAccessManageRoute(EUserRole.ADMIN, '/manage/comment')).toBe(true);
    expect(canAccessManageRoute(EUserRole.ADMIN, '/manage/rating')).toBe(true);
  });
});
