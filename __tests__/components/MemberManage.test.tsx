import MemberManage from '@/components/member/MemberManage';
import { deleteUser, toggleUserCourse } from '@/lib/actions/user.actions';
import { TMemberItem } from '@/types';
import { EUserRole, EUserStatus } from '@/types/enums';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import Swal from 'sweetalert2';

jest.mock('@/hooks/useQueryString', () => ({
  __esModule: true,
  default: () => ({
    currentPage: 1,
    searchParams: new URLSearchParams(),
    handleSearchData: jest.fn(),
    handleSelectFilter: jest.fn(),
    handleChangePage: jest.fn(),
  }),
}));

jest.mock('@/lib/actions/user.actions', () => ({
  updateUser: jest.fn(),
  toggleUserCourse: jest.fn(),
  deleteUser: jest.fn(),
}));

jest.mock('sweetalert2', () => ({
  __esModule: true,
  default: { fire: jest.fn() },
}));

jest.mock('react-toastify', () => ({
  toast: { success: jest.fn(), error: jest.fn(), warning: jest.fn() },
}));

const mockUsers: TMemberItem[] = [
  {
    _id: 'admin-1',
    clerkId: 'clerk-admin',
    name: 'Admin User',
    username: 'admin',
    email: 'admin@test.com',
    courses: [],
    role: EUserRole.ADMIN,
    status: EUserStatus.ACTIVE,
    created_at: new Date().toISOString(),
  },
  {
    _id: 'user-2',
    clerkId: 'clerk-user-2',
    name: 'Học viên 2',
    username: 'hocvien2',
    email: 'hv2@test.com',
    courses: [{ _id: 'c1', title: 'React Cơ Bản', slug: 'react-co-ban' }],
    role: EUserRole.USER,
    status: EUserStatus.ACTIVE,
    created_at: new Date().toISOString(),
  },
];

const mockCourses = [
  { _id: 'c1', title: 'React Cơ Bản', slug: 'react-co-ban' },
  { _id: 'c2', title: 'Next.js Nâng Cao', slug: 'nextjs-nang-cao' },
];

describe('MemberManage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('protects current admin account and allows assigning courses or deleting others', async () => {
    (toggleUserCourse as jest.Mock).mockResolvedValue({
      success: true,
      message: 'Đã cấp khóa học cho thành viên',
    });
    (Swal.fire as jest.Mock).mockResolvedValue({ isConfirmed: true });
    (deleteUser as jest.Mock).mockResolvedValue({
      success: true,
      message: 'Xoá thành viên thành công',
    });

    render(
      <MemberManage
        users={mockUsers}
        total={2}
        currentUserId="admin-1"
        courses={mockCourses}
      />
    );

    expect(screen.getByText('Bạn')).toBeInTheDocument();
    // Only 1 delete button (for user-2, not admin-1)
    expect(screen.getAllByTitle('Xoá thành viên')).toHaveLength(1);

    // Open course modal for user-2
    fireEvent.click(screen.getByRole('button', { name: '1 khóa học' }));
    expect(screen.getByText('Quản lý khóa học thành viên')).toBeInTheDocument();

    // Assign Next.js Nâng Cao
    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes[0]).toBeChecked();
    expect(checkboxes[1]).not.toBeChecked();

    fireEvent.click(checkboxes[1]);
    await waitFor(() => {
      expect(toggleUserCourse).toHaveBeenCalledWith({
        targetUserId: 'user-2',
        courseId: 'c2',
        action: 'add',
        path: '/manage/member',
      });
    });

    // Delete user-2
    fireEvent.click(screen.getByTitle('Xoá thành viên'));
    await waitFor(() => {
      expect(deleteUser).toHaveBeenCalledWith({
        targetUserId: 'user-2',
        path: '/manage/member',
      });
    });
  });
});
