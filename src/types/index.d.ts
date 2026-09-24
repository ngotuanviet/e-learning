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
  slug: string,
  // Partial sẽ biến thành ko bắt buộc, có thể update 1 số trường hoặc tất cả
  updateData: Partial<ICourse>,
  path?: string
}
