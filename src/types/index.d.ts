type TActiveLinkProps = {
  url: string,
  children: React.ReactNode
}
type TMenuItem = {
  name: string,
  url: string,
  icon?: React.ReactNode
}
// User
type TCreateUserParams = {
  clerkId: string,
  username: string,
  email: string,
  name?: string,
  avatar?: string,
  role?: string,
}
export type { TActiveLinkProps, TMenuItem, TCreateUserParams }