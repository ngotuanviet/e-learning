import { IconExplore, IconPlay, IconOrder, IconStudy, IconUsers, IconComment, IconStar } from "@/components/icon";

import { TMenuItem } from "@/types";
import { ECommentStatus, ECouponType, ECourseLevel, ECourseStatus, EOrderStatus, ERatingStatus, EUserRole, EUserStatus } from "@/types/enums";
import { title } from "process";
import z from "zod/v3";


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
    name: 'Quản lý mã giảm giá',
    url: '/manage/coupon',
    icon: <IconOrder className="size-5" />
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
  {
    name: 'Quản lý đánh giá',
    url: '/manage/rating',
    icon: <IconStar className="size-5" />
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
      className: 'text-green-500 bg-green-500/10 cursor-pointer'
    },
    {
      title: "Chờ duyệt",
      value: ECourseStatus.PENDING,
      className: 'text-orange-500 bg-orange-500/10 cursor-pointer'
    },
    {
      title: "Từ chối",
      value: ECourseStatus.REJECTED,
      className: 'text-red-500 bg-red-500/10 cursor-pointer'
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
export const orderStatus: {
  title: string;
  value: EOrderStatus;
  className?: string;
}[] = [
    {
      title: "Đã duyệt",
      value: EOrderStatus.COMPLETED,
      className: "text-green-500 bg-green-500/10",
    },
    {
      title: "Chờ duyệt",
      value: EOrderStatus.PENDING,
      className: "text-orange-500 bg-orange-500/10 ",
    },
    {
      title: "Từ chối",
      value: EOrderStatus.CANCELED,
      className: "text-red-500 bg-red-500/10 ",
    },
  ];

export const couponTypes: {
  title: string;
  value: ECouponType;
}[] = [
    {
      title: "Phần trăm",
      value: ECouponType.PERCENT,
    },
    {
      title: "Số Tiền",
      value: ECouponType.AMOUNT,
    }
  ]

export const couponStatuses: {
  title: string;
  value: string;
}[] = [
    {
      title: "Kích hoạt",
      value: "ACTIVE",
    },
    {
      title: "Chưa kích hoạt",
      value: "UNACTIVE",
    },
  ];

export const ratingStatus: {
  title: string;
  value: ERatingStatus;
  className?: string;
}[] = [
    {
      title: "Đã duyệt",
      value: ERatingStatus.ACTIVE,
      className: "text-green-500 bg-green-500/10",
    },
    {
      title: "Chờ duyệt",
      value: ERatingStatus.UNACTIVE,
      className: "text-orange-500 bg-orange-500/10",
    },
  ];

export const ratingList: {
  title: string;
  value: number;
}[] = [
    { title: "Rất tệ", value: 1 },
    { title: "Tệ", value: 2 },
    { title: "Bình thường", value: 3 },
    { title: "Tốt", value: 4 },
    { title: "Rất tốt", value: 5 },
  ];

export const commentStatus: {
  title: string;
  value: ECommentStatus;
  className?: string;
}[] = [
    {
      title: "Đã duyệt",
      value: ECommentStatus.APPROVED,
      className: "text-green-500 bg-green-500/10",
    },
    {
      title: "Chờ duyệt",
      value: ECommentStatus.PENDING,
      className: "text-orange-500 bg-orange-500/10",
    },
    {
      title: "Từ chối",
      value: ECommentStatus.REJECTED,
      className: "text-red-500 bg-red-500/10",
    },
  ];

export const userStatus: {
  title: string;
  value: EUserStatus;
  className?: string;
}[] = [
    {
      title: "Hoạt động",
      value: EUserStatus.ACTIVE,
      className: "text-green-500 bg-green-500/10",
    },
    {
      title: "Chưa kích hoạt",
      value: EUserStatus.UNACTIVE,
      className: "text-orange-500 bg-orange-500/10",
    },
    {
      title: "Bị khóa",
      value: EUserStatus.BANNED,
      className: "text-red-500 bg-red-500/10",
    },
  ];

export const userRole: {
  title: string;
  value: EUserRole;
  className?: string;
}[] = [
    {
      title: "Quản trị viên",
      value: EUserRole.ADMIN,
      className: "text-purple-500 bg-purple-500/10",
    },
    {
      title: "Giảng viên",
      value: EUserRole.EXPERT,
      className: "text-blue-500 bg-blue-500/10",
    },
    {
      title: "Học viên",
      value: EUserRole.USER,
      className: "text-slate-500 bg-slate-500/10",
    },
  ];
export const commonClassNames = {
  status: ' border border-current rounded-md font-medium px-3 py-1 text-sm whitespace-nowrap ',
  level: 'border border-current rounded-md font-medium px-3 py-1 text-sm',
  action: 'size-10 rounded-md border border-gray-200 flex items-center justify-center p-2 text-gray-500 bg-green-100 hover:bg-white dark:border-gray-200/15 dark:bg-transparent borderDarkMode dark:hover:bg-gray-500/15  cursor-pointer',
  paginationButton: 'size-10 rounded-md borderDarkMode bgDarkMode border flex items-center justify-center hover:border-primary transition-all hover:text-primary p-2.5',
  btnPrimary: 'flex items-center justify-center w-full mt-10 rounded-lg text-white font-bold bg-primary h-12 button-primary'
}
export const editorOptions = (field: any, theme: any) => ({
  initialValue: "",
  onBlur: field.onBlur,
  onEditorChange: (content: any) => field.onChange(content),
  init: {
    codesample_global_prismjs: true,
    skin: theme === "dark" ? "oxide-dark" : "oxide",
    height: 300,
    menubar: false,
    plugins: [
      "advlist",
      "autolink",
      "lists",
      "link",
      "image",
      "charmap",
      "preview",
      "anchor",
      "searchreplace",
      "visualblocks",
      "codesample",
      "fullscreen",
      "insertdatetime",
      "media",
      "table",

    ],
    toolbar:
      "undo redo | " +
      "codesample | bold italic forecolor | alignleft aligncenter |" +
      "alignright alignjustify | bullist numlist |" +
      "image |" +
      "h1 h2 h3 h4 h5 h6 | preview | fullscreen |" +
      "link",
    content_style: `@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@200..800&display=swap');body { font-family: Manrope,Helvetica,Arial,sans-serif; font-size:14px; line-height: 2; padding-bottom: 32px; } img { max-width: 100%; height: auto; display: block; margin: 0 auto; };`,
  },
});

export const lastLessonKey = "lastLesson" 