import { getUserById } from '@/lib/actions/user.actions';
import { EUserRole, EUserStatus } from '@/types/enums';
import { auth } from '@clerk/nextjs/server';

export async function checkUserRole(allowedRoles: EUserRole[]): Promise<boolean> {
  const { userId } = await auth();
  if (!userId) return false;
  const res = await getUserById(userId);
  if (!res.user) return false;
  if (res.user.status === EUserStatus.BANNED) return false;
  return allowedRoles.includes(res.user.role || EUserRole.USER);
}
