import { ICoupon } from '@/app/database/coupon.model';
import { ICourse } from '@/app/database/course.model';
import { ILecture } from '@/app/database/lecture.model';
import { ILesson } from '@/app/database/lesson.model';
import { ECommentStatus, ECouponType, ECourseLevel, ECourseStatus, EOrderStatus, ERatingStatus, EUserRole, EUserStatus } from '@/types/enums';
import { Schema } from 'mongoose';
export type TActiveLinkProps = {
  url: string,
  children: React.ReactNode
}
export type TMenuItem = {
  name: string,
  url: string,
  icon?: React.ReactNode
  onlyIcon?: boolean
}
// User
export type TCreateUserParams = {
  clerkId: string,
  username: string,
  email: string,
  name?: string,
  courses?: string[],
  avatar?: string,
  role?: EUserRole,
  status?: EUserStatus,
}
// Course
export type TCreateCourseParams = {
  title: string,
  slug?: string,
  author: string,
}
export type TGetAllCourseParams = {
  page?: number, limit?: number, search?: string, status?: ECourseStatus
}
export type TUpdateCourseParams = {
  slug: string, // Partial sẽ biến thành ko bắt buộc, có thể update 1 số trường hoặc tất cả
  updateData: Partial<ICourse>,
  path?: string
}
export interface ICourseUpdateLecture extends Omit<ILecture, "lessons"> {
  lessons: ILesson[];
}
export interface ICourseUpdateParams extends Omit<ICourse, "lectures"> {
  _id: string;
  slug: string;
  lectures?: ICourseUpdateLecture[];
}
// Lecture
export type TCreateLectureParams = {
  course: string,
  title?: string,
  order?: number,
  path?: string
}
export interface IUpdateLectureParams {
  lectureId: string,
  path?: string
  updateData: {
    title?: string,
    order?: string,
    _destroy?: boolean,

  }
}
// lesson
export type TCreateLessonParams = {
  lecture: string,
  course: string,
  title?: string,
  order?: string,
  path?: string,
  slug?: string
  url?: string,
  path?: string
}
export type TUpdateLessonParams = {
  lecture: string,
  course: string,
  lessonId: string,
  path?: string
  updateData: {
    title?: string,
    slug?: string,
    duration?: number,
    content?: string,
    video_url?: string,
    _destroy?: boolean,
  }
}
// History
export type TCreateHistoryParams = {
  course: string,
  lesson: string,
  checked: boolean,
  path: string
}
// Order
export type TCreateOrderParams = {
  user: string,
  course: string,
  amount?: number,
  coupon?: string,
  code?: string,
  total?: number,
  discount?: string,
  status: EOrderStatus,
}

export type TGetAllOrderParams = {
  page?: number;
  limit?: number;
  search?: string;
  status?: EOrderStatus;
};

export type TUpdateOrderParams = {
  code: string;
  status?: EOrderStatus;
  path?: string;
};

// Coupon
export type TGetAllCouponParams = {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
};
export type TCreateCouponParams = {
  title: string;
  code: string;
  type: ECouponType;
  value: number;
  active: boolean;
  start_date?: Date | undefined;
  end_date?: Date | undefined;
  limit?: number | undefined;
  courses?: string[] | undefined;
};
export type TCouponParams = Omit<ICoupon, 'courses'> & {
  courses?: { _id: string, title: string }[];
};
export type TUpdateCouponParams = {
  coupon: Partial<TCreateCouponParams>
};

// Rating
export type TCreateRatingParams = {
  rate: number;
  content: string;
  user: string;
  course: string;
};

export type TGetAllRatingParams = {
  page?: number;
  limit?: number;
  search?: string;
  status?: ERatingStatus;
};

export type TUpdateRatingParams = {
  id: string;
  status: ERatingStatus;
  path?: string;
};

export type TRatingItem = {
  _id: string;
  rate: number;
  content: string;
  status: ERatingStatus;
  created_at: string;
  user: {
    _id: string;
    name: string;
    email?: string;
    avatar?: string;
  };
  course: {
    _id: string;
    title: string;
    slug: string;
  };
};

// Comment
export type TCreateCommentParams = {
  content: string;
  lesson: string;
  user: string;
  parentId?: string | null;
  level?: number;
  path?: string;
};

export type TGetAllCommentParams = {
  page?: number;
  limit?: number;
  search?: string;
  status?: ECommentStatus;
};

export type TCommentItem = {
  _id: string;
  content: string;
  lesson:
    | string
    | {
        _id: string;
        title: string;
        slug: string;
      };
  user: {
    _id: string;
    name: string;
    email?: string;
    avatar?: string;
  };
  parentId?: string | null;
  level: number;
  status: ECommentStatus;
  created_at: string;
  replies?: TCommentItem[];
};

// Member
export type TGetAllUserParams = {
  page?: number;
  limit?: number;
  search?: string;
  status?: EUserStatus;
  role?: EUserRole;
};

export type TMemberItem = {
  _id: string;
  clerkId: string;
  name?: string;
  username: string;
  email: string;
  avatar?: string;
  courses: {
    _id: string;
    title: string;
    slug: string;
  }[];
  status: EUserStatus;
  role: EUserRole;
  created_at: string;
};


