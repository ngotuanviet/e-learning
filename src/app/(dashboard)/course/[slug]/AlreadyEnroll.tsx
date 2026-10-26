import Link from "next/link"

const AlreadyEnroll = () => {
  return (
    <div className="bg-white dark:bg-grayDarker rounded-lg p-5">
      Bạn đã đăng kí khoá học này. Vui lòng nhấn vào <Link href={'/study'} className="text-primary font-bold" >Khu vực học tập</Link>
    </div>
  )
}

export default AlreadyEnroll