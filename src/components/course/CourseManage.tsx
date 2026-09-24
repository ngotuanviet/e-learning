'use client'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import Heading from '@/components/common/Heading'
import Image from 'next/image'
import { commonClassNames, courseLevel, courseStatus } from '@/constants'
import { cn } from 'cn'
import { IconDelete, IconEdit, IconEye, IconStudy } from '@/components/icon'
import Link from 'next/link'
import { ICourse } from "@/app/database/course.model"
import Swal from 'sweetalert2'
import { deleteCourse } from "@/lib/actions/course.actions"
import { toast } from "react-toastify"
import { ECourseStatus } from "@/types/enums"
import { fa } from "zod/v4/locales"
import { Input } from "@/components/ui/input"


const CourseManage = ({ course }: { course: ICourse[] | [] }) => {

  const handleDeleteCourse = async (slug: string) => {
    Swal.fire({
      title: "Bạn có chắc không?",
      text: "Bạn muốn xoá khoá học này chứ!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Đúng, hãy xoá!",
      cancelButtonText: "không"
    }).then(async (result) => {
      if (result.isConfirmed) {
        const res = await deleteCourse({
          slug, updateData: {
            status: ECourseStatus.PENDING,
            _destroy: true
          },
          path: "/manage/course"
        })
        if (!res.success) return toast.warning(res.message)
        toast.success("Xoá khoá học thành công")
      }
    });
  }
  const handleChangeStatus = async (slug: string, status: string) => {
    try {
      Swal.fire({
        title: "Bạn có chắc không?",
        text: "Bạn muốn cập nhật trạng thái khoá học này chứ!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Đúng, hãy xoá!",
        cancelButtonText: "không"
      }).then(async (result) => {
        if (result.isConfirmed) {
          const res = await deleteCourse({
            slug, updateData: {
              status: ECourseStatus.PENDING === status ? ECourseStatus.APPROVED : ECourseStatus.PENDING,
              _destroy: false
            },
            path: "/manage/course"
          })
          if (!res.success) return toast.warning(res.message)
          toast.success("Cập nhật trạng thái khoá học thành công")
        }
      });
    } catch (error) {

    }
  }
  return (
    <>
      <Link className="size-10 rounded-full bg-primary flexCenter text-white fixed right-5 bottom-5 animate-bounce " href={'/manage/course/new'}><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
      </svg>
      </Link>
      <div className="flex flex-col lg:flex-row lg:items-center  gap-5 justify-between mb-10">
        <Heading className='mb-10'>Quản lý khoá học </Heading>
        <div className="w-full lg:w-[400px] ">
          <Input placeholder="Tìm kiếm khoá học...." />
        </div>

      </div>

      <Table className="table-responsive">

        <TableHeader>
          <TableRow>
            <TableHead >Thông tin</TableHead>
            <TableHead>Giá</TableHead>
            <TableHead>Trạng thái</TableHead>
            <TableHead>Trình độ</TableHead>
            <TableHead >Hành động</TableHead>

          </TableRow>
        </TableHeader>
        <TableBody>
          {
            course.length > 0 && course.map((c, i) => {
              const courseStatusItem = courseStatus.find((status) => status.value === c.status)
              const courseLevelItem = courseLevel.find((level) => level.value === c.level)

              return (
                <TableRow key={c._id} >
                  <TableCell width={'600px'} >
                    <div className="flex items-center gap-3">
                      <Image alt='' className='shrink-0 size-16 rounded-lg object-cover' src={c.image} width={80} height={80} />
                      <div className='flex flex-col gap-1'>
                        <h3 className='font-bold text-sm lg:text-base'>{c.title}</h3>
                        <h4 className='text-sm text-slate-500'>{new Date(c.created_at).toLocaleDateString('vi')}</h4>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="font-bold text-sm lg:text-base">
                      {c.price.toLocaleString()}đ
                    </span>
                  </TableCell>
                  <TableCell>
                    <button type="button" onClick={() => handleChangeStatus(c.slug, c.status)} className={cn(commonClassNames.status,
                      courseStatusItem?.className)} >{courseStatusItem?.title}</button>


                  </TableCell>
                  <TableCell>
                    {<span className={cn(commonClassNames.level,
                      courseLevelItem?.className)} >{courseLevelItem?.title}</span>

                    }
                  </TableCell>
                  <TableCell className="" >
                    <div className="flex  gap-3">
                      <button className={cn(commonClassNames.action)}>
                        <IconStudy className='size-5' />
                      </button>
                      <Link href={`/course/${c.slug}`} target='_blank' className={cn(commonClassNames.action)}>
                        <IconEye className='size-5' />
                      </Link>
                      <Link href={`/manage/course/update?slug=${c.slug}`} className={cn(commonClassNames.action)}>
                        <IconEdit className='size-5' />
                      </Link>
                      <button onClick={() => handleDeleteCourse(c.slug)} className={cn(commonClassNames.action)}>
                        <IconDelete className='size-5' />
                      </button>


                    </div>
                  </TableCell>
                </TableRow>

              )

            })
          }


        </TableBody>

      </Table>
      <div className="flex justify-end gap-3 mt-5">
        <button className={commonClassNames.paginationButton}>
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>

        </button>
        <button className={commonClassNames.paginationButton}>
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
          </svg>


        </button>
      </div>
    </>

  )
}

export default CourseManage
