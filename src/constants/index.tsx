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
}[] = [
    {
      title: "Đã duyệt",
      value: ECourseStatus.APPROVED,
    },
    {
      title: "Chờ duyệt",
      value: ECourseStatus.PENDING,
    },
    {
      title: "Từ chối",
      value: ECourseStatus.REJECTED,
    },
  ];

export const courseLevel: {
  title: string;
  value: ECourseLevel;
}[] = [
    {
      title: "Dễ",
      value: ECourseLevel.BEGINNER,
    },
    {
      title: "Trung bình",
      value: ECourseLevel.INTERMEDIATE,
    },
    {
      title: "Nâng cao",
      value: ECourseLevel.ADVANCED,
    },
  ];
export const courseLevelTitle: Record<ECourseLevel, string> = {
  [ECourseLevel.BEGINNER]: "Dễ",
  [ECourseLevel.INTERMEDIATE]: "Trung bình",
  [ECourseLevel.ADVANCED]: "Khó"
}