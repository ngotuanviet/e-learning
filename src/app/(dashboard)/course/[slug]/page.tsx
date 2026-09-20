import { IconPlay, IconStudy, IconUsers } from '@/components/icon'
import IconCheck from '@/components/icon/IconCheck'
import { Button } from '@/components/ui/button'
import { getCourseBySlug } from '@/lib/actions/course.actions'
import Image from 'next/image'


const CourseDetail = async ({ params }: { params: { slug: string } }) => {
  const { slug } = await params
  const res = await getCourseBySlug(slug)
  if (!res.success) return null
  const videoId = res.course?.intro_url.split("v=")[1];
  return (
    <div className='grid lg:grid-cols-[2fr_1fr] gap-10 '>
      <div>
        <div className='relative aspect-video mb-5'>
          {
            res.course?.info ?

              <iframe className='w-full h-full rounded-lg' src={`https://www.youtube.com/embed/${videoId}`} title="YouTube video player" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" ></iframe>

              :
              <Image alt='' fill className='  w-full h-full rounded-lg object-cover' loading="eager" src={'https://images.unsplash.com/photo-1773332585771-5c9c5fa642d1?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDF8MHxmZWF0dXJlZC1waG90b3MtZmVlZHwxfHx8ZW58MHx8fHx8'} />
          }

        </div>
        <h1 className='font-bold text-3xl mb-5'>{res.course?.title}</h1>

        <BoxSection title='Mô tả' >
          <div className='mb-1 leading-normal'> {res.course?.description}</div></BoxSection>
        <BoxSection title='Thông tin' >
          <div className='grid grid-cols-4 gap-5 mb-10'>
            <BoxInfo title='Bài học '>
              100
            </BoxInfo>
            <BoxInfo title='Lượt xem '>
              {res.course?.views}
            </BoxInfo>
            <BoxInfo title='Trình độ '>
              Trung bình
            </BoxInfo>
            <BoxInfo title='Thời lượng '>
              100h45p
            </BoxInfo>

          </div>
        </BoxSection>
        <BoxSection title='Yêu cầu' >

          {res.course?.info.requirements.map((r, i) => (
            <div className='mb-3 ml-3 flex items-center gap-2' key={i}>
              <IconCheck className='size-5  ' />
              {r}
            </div>
          ))}
        </BoxSection>
        <BoxSection title='Lợi ích' >  {res.course?.info.benefits.map((b, i) =>
          <div className='mb-3 ml-3 flex items-center gap-2' key={i}>
            <IconCheck className='size-5' />
            {b}
          </div>)}
        </BoxSection>
        <BoxSection title='Q/A' >   {res.course?.info.qa.map((item, i) => <div key={i}><div>{item.question}</div>
          <div>{item.answer}</div>
        </div>)}  </BoxSection>

      </div>
      <div>
        <div className="bg-white dark:bg-grayDarker rounded-lg p-5">
          <div className="flex items-center gap-2 mb-3">
            <strong className="text-primary text-xl font-bold">
              {res.course?.sale_price}
            </strong>
            <span className="text-gray-400 line-through text-sm">
              {res.course?.price}
            </span>
            <span className="ml-auto inline-block py-1 px-3 rounded-lg bg-primary/10 text-primary font-semibold  text-sm">{Math.floor(((res.course?.price ?? 0) / (res.course?.sale_price ?? 0)) * 100) || 0} %</span>
          </div>
          <h3 className='font-bold  mb-2 text-xl '>Khoá học bao gồm có</h3>
          <ul className="mb-5 flex flex-col gap-2 text-sm text-slate-500">
            <li className='flex items-center gap-2'>
              <IconPlay className='size-4' />
              <span>30h học</span>
            </li>
            <li className='flex items-center gap-2'>
              <IconPlay className='size-4' />
              <span>Video fullHD</span>
            </li>
            <li className='flex items-center gap-2'>
              <IconUsers className='size-4' />
              <span>Có nhóm hỗ trợ</span>
            </li>
            <li className='flex items-center gap-2'>
              <IconStudy className='size-4' />
              <span>Tài liệu kèm theo</span>
            </li>
          </ul>
          <Button variant={'primary'} className={'w-full'}>
            Mua khoá học
          </Button>
        </div>
      </div>
    </div >
  )
}
function BoxInfo({ title, children }: { title: string, children: React.ReactNode }) {
  return (
    <div className="bg-white dark:bg-grayDarker rounded-lg p-5">
      <h4 className='text-sm text-slate-400 font-normal'>{title}</h4>
      <h3 className='font-bold'>{children}</h3>
    </div>
  )
}
function BoxSection({ title, children }: { title: string, children: React.ReactNode }) {
  return (
    <>
      <h2 className='font-bold text-xl mb-5'>{title}</h2>
      <div className='mb-1 leading-normal'> {children}</div>
    </>

  )
}
export default CourseDetail
