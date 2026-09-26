import { IconExplore, IconPlay, IconOrder, IconStudy, IconUsers, IconComment } from "@/components/icon";

import { TMenuItem } from "@/types";
import { ECourseLevel, ECourseStatus } from "@/types/enums";


export const menuItemData: TMenuItem[] = [
  {
    name: 'Khám phá',
    url: '/',
    icon: <IconPlay className="size-5" />
  },
  {
    name: 'Khu vực học tập',
    url: '/study',
    icon: <IconStudy className="size-5" />
  },
  {
    name: 'Quản lý khoá học',
    url: '/manage/course',
    icon: <IconExplore className="size-5" />
  }, {
    name: 'Quản lý thành viên',
    url: '/manage/member',
    icon: <IconUsers className="size-5" />
  },
  {
    name: 'Quản lý đơn hàng',
    url: '/manage/order',
    icon: <IconOrder className="size-5" />
  },
  {
    name: 'Quản lý bình luận',
    url: '/manage/comment',
    icon: <IconComment className="size-5" />
  },
]

export const courseStatus: {
  title: string;
  value: ECourseStatus;
  className?: string;
}[] = [
    {
      title: "Đã duyệt",
      value: ECourseStatus.APPROVED,
      className: 'text-green-500 bg-green-500/10'
    },
    {
      title: "Chờ duyệt",
      value: ECourseStatus.PENDING,
      className: 'text-orange-500 bg-orange-500/10'
    },
    {
      title: "Từ chối",
      value: ECourseStatus.REJECTED,
      className: 'text-red-500 bg-red-500/10'
    },
  ];

export const courseLevel: {
  title: string;
  value: ECourseLevel;
  className?: string
}[] = [
    {
      title: "Dễ",
      value: ECourseLevel.BEGINNER,
      className: 'text-blue-500 bg-blue-500/10'
    },
    {
      title: "Trung bình",
      value: ECourseLevel.INTERMEDIATE,
      className: 'text-yellow-500 bg-yellow-500/10'
    },
    {
      title: "Nâng cao",
      value: ECourseLevel.ADVANCED,
      className: 'text-red-500 bg-red-500/10'
    },
  ];
export const courseLevelTitle: Record<ECourseLevel, string> = {
  [ECourseLevel.BEGINNER]: "Dễ",
  [ECourseLevel.INTERMEDIATE]: "Trung bình",
  [ECourseLevel.ADVANCED]: "Khó"
}
export const commonClassNames = {
  status: ' border border-current rounded-md font-medium px-3 py-1 text-sm whitespace-nowrap ',
  level: 'border border-current rounded-md font-medium px-3 py-1 text-sm',
  action: 'size-10 rounded-md border border-gray-200 flex items-center justify-center p-2 text-gray-500 bg-green-100 hover:bg-white dark:border-gray-200/15 dark:bg-transparent borderDarkMode dark:hover:bg-gray-500/15  cursor-pointer',
  paginationButton: 'size-10 rounded-md borderDarkMode bgDarkMode border flex items-center justify-center hover:border-primary transition-all hover:text-primary'
}
