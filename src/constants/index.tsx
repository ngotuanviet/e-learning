import { IconExplore, IconPlay, IconOrder, IconStudy, IconUsers, IconComment } from "@/components/icon";

import { TMenuItem } from "@/types";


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