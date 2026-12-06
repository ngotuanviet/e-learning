import PageNotFound from '@/app/not-found';
import MemberManage from '@/components/member/MemberManage';
import { getCourseAllPublic } from '@/lib/actions/course.actions';
import { getUserById, getUsers } from '@/lib/actions/user.actions';
import { checkUserRole } from '@/lib/auth-guard';
import { EUserRole, EUserStatus } from '@/types/enums';
import { auth } from '@clerk/nextjs/server';

interface PageMemberProps {
  searchParams: Promise<{
    page?: number;
    search?: string;
    status?: EUserStatus;
    role?: EUserRole;
  }>;
}

const PageMember = async ({ searchParams }: PageMemberProps) => {
  const isAdmin = await checkUserRole([EUserRole.ADMIN]);
  if (!isAdmin) return <PageNotFound />;

  const [{ page, search, status, role }, { userId }] = await Promise.all([
    searchParams,
    auth(),
  ]);

  const [usersRes, currentUserRes, coursesRes] = await Promise.all([
    getUsers({
      page: page ? Number(page) : 1,
      limit: 10,
      search: search || '',
      status: status || undefined,
      role: role || undefined,
    }),
    getUserById(userId || ''),
    getCourseAllPublic({ limit: 100 }),
  ]);

  const currentMongoId = (currentUserRes?.user as { _id?: string } | undefined)?._id;
  const courseOptions = (coursesRes.course || []).map((c) => ({
    _id: String(c._id),
    title: c.title,
    slug: c.slug,
  }));

  return (
    <MemberManage
      users={usersRes.users || []}
      total={usersRes.total || 0}
      currentUserId={currentMongoId ? String(currentMongoId) : undefined}
      courses={courseOptions}
    />
  );
};

export default PageMember;
