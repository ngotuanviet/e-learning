'use client';

import React, { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Heading,
  Pagination,
  StatusFilter,
  TableSearch,
} from '@/components/common';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { IconCancel, IconDelete, IconStudy } from '@/components/icon';
import { commonClassNames, userRole, userStatus } from '@/constants';
import { deleteUser, toggleUserCourse, updateUser } from '@/lib/actions/user.actions';
import { TMemberItem } from '@/types';
import { EUserRole, EUserStatus } from '@/types/enums';
import { cn } from 'cn';
import Swal from 'sweetalert2';
import { toast } from 'react-toastify';

interface CourseOption {
  _id: string;
  title: string;
  slug: string;
}

interface MemberManageProps {
  users: TMemberItem[];
  total?: number;
  currentUserId?: string;
  courses?: CourseOption[];
}

const MemberManage = ({
  users = [],
  total = 0,
  currentUserId,
  courses = [],
}: MemberManageProps) => {
  const [selectedMember, setSelectedMember] = useState<TMemberItem | null>(null);
  const [updatingCourseId, setUpdatingCourseId] = useState<string | null>(null);

  const handleRoleChange = async (targetUserId: string, role: EUserRole) => {
    const res = await updateUser({
      targetUserId,
      role,
      path: '/manage/member',
    });
    if (!res.success) {
      toast.error(res.message);
      return;
    }
    toast.success(res.message);
  };

  const handleStatusChange = async (targetUserId: string, status: EUserStatus) => {
    const res = await updateUser({
      targetUserId,
      status,
      path: '/manage/member',
    });
    if (!res.success) {
      toast.error(res.message);
      return;
    }
    toast.success(res.message);
  };

  const handleDeleteUser = (member: TMemberItem) => {
    Swal.fire({
      title: 'Bạn có chắc không?',
      text: `Bạn muốn xoá thành viên "${member.name || member.username}" chứ!`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Đúng, hãy xoá!',
      cancelButtonText: 'Không',
    }).then(async (result) => {
      if (result.isConfirmed) {
        const res = await deleteUser({
          targetUserId: member._id,
          path: '/manage/member',
        });
        if (!res.success) return toast.warning(res.message);
        toast.success(res.message);
      }
    });
  };

  const handleToggleCourse = async (course: CourseOption, isOwned: boolean) => {
    if (!selectedMember) return;
    setUpdatingCourseId(course._id);

    const action = isOwned ? 'remove' : 'add';
    const res = await toggleUserCourse({
      targetUserId: selectedMember._id,
      courseId: course._id,
      action,
      path: '/manage/member',
    });

    setUpdatingCourseId(null);

    if (!res.success) {
      toast.error(res.message);
      return;
    }

    toast.success(res.message);
    setSelectedMember((prev) => {
      if (!prev) return null;
      const nextCourses =
        action === 'add'
          ? [...prev.courses, course]
          : prev.courses.filter((c) => c._id !== course._id);
      return { ...prev, courses: nextCourses };
    });
  };

  return (
    <>
      <div className="flex flex-col lg:flex-row lg:items-center gap-5 justify-between mb-10">
        <Heading>Quản lý thành viên</Heading>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="w-full lg:w-[280px]">
            <TableSearch placeholder="Tìm tên, username, email..." />
          </div>
          <StatusFilter
            options={userRole}
            queryKey="role"
            placeholder="Chọn vai trò"
          />
          <StatusFilter options={userStatus} />
        </div>
      </div>

      <Table className="table-responsive">
        <TableHeader>
          <TableRow>
            <TableHead>Thành viên</TableHead>
            <TableHead>Vai trò</TableHead>
            <TableHead>Trạng thái</TableHead>
            <TableHead>Khóa học</TableHead>
            <TableHead>Ngày tham gia</TableHead>
            <TableHead>Hành động</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.length > 0 ? (
            users.map((member) => {
              const isSelf = currentUserId === member._id;
              const roleItem = userRole.find((r) => r.value === member.role);
              const statusItem = userStatus.find((s) => s.value === member.status);

              return (
                <TableRow key={member._id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="size-10 rounded-full bg-primary/15 text-primary font-bold flex items-center justify-center overflow-hidden shrink-0">
                        {member.avatar ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={member.avatar}
                            alt={member.name || member.username}
                            className="size-full object-cover"
                          />
                        ) : (
                          (member.name?.[0] || member.username?.[0] || 'U').toUpperCase()
                        )}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="font-bold text-sm lg:text-base truncate">
                          {member.name || member.username}
                          {isSelf && (
                            <span className="ml-2 text-xs px-2 py-0.5 rounded bg-primary/10 text-primary font-semibold">
                              Bạn
                            </span>
                          )}
                        </span>
                        <span className="text-xs text-slate-400 truncate">
                          @{member.username} • {member.email}
                        </span>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell>
                    <Select
                      value={member.role}
                      disabled={isSelf}
                      onValueChange={(value) =>
                        handleRoleChange(member._id, value as EUserRole)
                      }
                    >
                      <SelectTrigger
                        className={cn(
                          'w-36 h-8 text-xs font-semibold',
                          roleItem?.className
                        )}
                      >
                        <SelectValue>
                          {(val) =>
                            userRole.find((r) => r.value === val)?.title ||
                            String(val)
                          }
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {userRole.map((r) => (
                            <SelectItem key={r.value} value={r.value}>
                              {r.title}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </TableCell>

                  <TableCell>
                    <Select
                      value={member.status}
                      disabled={isSelf}
                      onValueChange={(value) =>
                        handleStatusChange(member._id, value as EUserStatus)
                      }
                    >
                      <SelectTrigger
                        className={cn(
                          'w-36 h-8 text-xs font-semibold',
                          statusItem?.className
                        )}
                      >
                        <SelectValue>
                          {(val) =>
                            userStatus.find((s) => s.value === val)?.title ||
                            String(val)
                          }
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {userStatus.map((s) => (
                            <SelectItem key={s.value} value={s.value}>
                              {s.title}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </TableCell>

                  <TableCell>
                    <button
                      type="button"
                      onClick={() => setSelectedMember(member)}
                      className="text-xs font-semibold px-3 py-1.5 rounded-md bg-primary/10 text-primary hover:bg-primary/20 transition-colors cursor-pointer"
                    >
                      {member.courses?.length || 0} khóa học
                    </button>
                  </TableCell>

                  <TableCell>
                    <span className="text-sm text-slate-500">
                      {member.created_at
                        ? new Date(member.created_at).toLocaleDateString('vi-VN')
                        : '—'}
                    </span>
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        title="Cấp / gỡ khóa học"
                        onClick={() => setSelectedMember(member)}
                        className={cn(
                          commonClassNames.action,
                          'hover:text-primary'
                        )}
                      >
                        <IconStudy className="size-4" />
                      </button>
                      {!isSelf && (
                        <button
                          type="button"
                          title="Xoá thành viên"
                          onClick={() => handleDeleteUser(member)}
                          className={cn(
                            commonClassNames.action,
                            'hover:text-red-500'
                          )}
                        >
                          <IconDelete className="size-4" />
                        </button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })
          ) : (
            <TableRow>
              <TableCell colSpan={6} className="text-center py-10 text-slate-500">
                Không tìm thấy thành viên nào
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <Pagination total={total} />

      {selectedMember && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          onClick={() => setSelectedMember(null)}
        >
          <div
            className="w-full max-w-lg rounded-xl bg-white dark:bg-grayDarker border borderDarkMode p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold">Quản lý khóa học thành viên</h3>
                <p className="text-xs text-slate-400">
                  {selectedMember.name || selectedMember.username} ({selectedMember.email})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMember(null)}
                className="p-1 rounded-md text-gray-400 hover:text-gray-600 dark:hover:text-white cursor-pointer"
              >
                <IconCancel className="size-5" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto flex flex-col gap-2 pr-1">
              {courses.length > 0 ? (
                courses.map((course) => {
                  const isOwned = selectedMember.courses?.some(
                    (c) => c._id === course._id
                  );
                  const isBusy = updatingCourseId === course._id;

                  return (
                    <label
                      key={course._id}
                      className="flex items-center gap-3 p-3 rounded-lg border borderDarkMode bgDarkMode cursor-pointer hover:border-primary/50 transition-colors"
                    >
                      <Checkbox
                        checked={isOwned}
                        disabled={isBusy}
                        onCheckedChange={() => handleToggleCourse(course, isOwned)}
                      />
                      <span className="text-sm font-medium flex-1 line-clamp-1">
                        {course.title}
                      </span>
                      <span
                        className={cn(
                          'text-xs font-semibold px-2 py-0.5 rounded',
                          isOwned
                            ? 'bg-green-500/10 text-green-500'
                            : 'bg-slate-500/10 text-slate-400'
                        )}
                      >
                        {isBusy
                          ? 'Đang lưu...'
                          : isOwned
                            ? 'Đã sở hữu'
                            : 'Chưa có'}
                      </span>
                    </label>
                  );
                })
              ) : (
                <p className="text-sm text-slate-400 text-center py-6">
                  Chưa có khóa học nào được duyệt.
                </p>
              )}
            </div>

            <div className="flex justify-end mt-5">
              <Button
                type="button"
                variant="outline"
                onClick={() => setSelectedMember(null)}
                className="cursor-pointer"
              >
                Đóng
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default MemberManage;
