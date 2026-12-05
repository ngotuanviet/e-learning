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
import { IconAdd } from '@/components/icon'
import Link from 'next/link'
import { ICourse } from "@/app/database/course.model"
import Swal from 'sweetalert2'
import { deleteCourse } from "@/lib/actions/course.actions"
import { toast } from "react-toastify"
import { ECourseStatus } from "@/types/enums"
import React from "react"
import useQueryString from "@/hooks/useQueryString"
import { Pagination, StatusFilter, TableAction, TableActionItem, TableSearch } from "@/components/common"
interface CourseManageProps {
  course?: ICourse[] | [];
  total?: number;
}

const CourseManage = ({ course = [], total = 0 }: CourseManageProps) => {
  const { pushQueryParams } = useQueryString()
  const handleDeleteCourse = async (slug: string) => {
    Swal.fire({
      title: "Bạn có chắc không?",
      text: "Bạn muốn xoá khoá học này chứ!",
      icon: "warning",
      showCancelButton: true,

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
  const handleChangeStatus = async (slug: string, status: ECourseStatus) => {
    try {
      Swal.fire({
        title: "Bạn có chắc không?",
        text: "Bạn muốn cập nhật trạng thái khoá học này chứ!",
        icon: "warning",
        showCancelButton: true,

        confirmButtonText: "Cập nhật trạng thái!",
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
          pushQueryParams({ status: undefined, search: undefined, page: undefined })
        }
      });
    } catch (error) {

    }
  }
  return (
    <>
      <Link className="size-10 rounded-full bg-primary flexCenter text-white fixed right-5 bottom-5 animate-bounce " href={'/manage/course/new'}>
        <IconAdd className="size-6" />
      </Link>
      <div className="flex flex-col lg:flex-row lg:items-center gap-5 justify-between mb-10">
        <Heading>Quản lý khoá học</Heading>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="w-full lg:w-[400px]">
            <TableSearch placeholder="Tìm kiếm khoá học..." />
          </div>
          <StatusFilter options={courseStatus} />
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
                      <Image alt='' className='shrink-0 size-16 rounded-lg object-cover' src={c.image || './vercel.svg'} width={80} height={80} />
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
                  <TableCell>
                    <TableAction>
                      <TableActionItem type="study" url={`/manage/course/update-content?slug=${c.slug}`} />
                      <TableActionItem type="view" url={`/course/${c.slug}`} />
                      <TableActionItem type="edit" url={`/manage/course/update?slug=${c.slug}`} />
                      <TableActionItem type="delete" onClick={() => handleDeleteCourse(c.slug)} />
                    </TableAction>
                  </TableCell>
                </TableRow>

              )

            })
          }


        </TableBody>

      </Table>
      <Pagination total={total} />
    </>

  )
}

export default CourseManage
