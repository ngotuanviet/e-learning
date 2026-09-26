import { ICourse } from '@/app/database/course.model';
import { ICourse } from '@/app/database/course.model';
import { TCreateCourseParams } from '@/types';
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
  avatar?: string,
  role?: string,
}
// Course
export type TCreateCourseParams = {
  title: string,
  slug?: string,
  author: string,
}

export type TUpdateCourseParams = {
  slug: string, // Partial sẽ biến thành ko bắt buộc, có thể update 1 số trường hoặc tất cả
  updateData: Partial<ICourse>,
  path?: string
}
export interface ICourseUpdateParams extends Omit<ICourse, "lectures"> {
  _id: string,
  slug: string;
  lectures?: ILecture[];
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
