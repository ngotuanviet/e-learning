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
import { IconAdd, IconArrowLeft, IconArrowRight, IconDelete, IconEdit, IconEye, IconStudy } from '@/components/icon'
import Link from 'next/link'
import { ICourse } from "@/app/database/course.model"
import Swal from 'sweetalert2'
import { deleteCourse } from "@/lib/actions/course.actions"
import { toast } from "react-toastify"
import { ECourseStatus } from "@/types/enums"
import { fa } from "zod/v4/locales"
import { Input } from "@/components/ui/input"

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import React, { useCallback, useEffect, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { debounce } from 'lodash'
const CourseManage = ({ course }: { course: ICourse[] | [] }) => {
  const [page, setPage] = useState(1)
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const currentStatus = searchParams.get('status') || ''
  // select chỉ nhập đối tượng label
  const statusItems = [
    { label: 'Tất cả', value: '' },
    ...courseStatus.map((item) => ({
      label: item.title,
      value: item.value,
    })),
  ]
  // Get a new searchParams string by merging the current
  // searchParams with a provided key/value pair
  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (!value) {
        params.delete(name)
      } else {
        params.set(name, value)
      }
      return params.toString()
    },
    [searchParams]
  )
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
          router.push(`${pathname}?${createQueryString('status', '')}&${createQueryString('search', '')}`)
        }
      });
    } catch (error) {

    }
  }
  useEffect(() => {
    router.push(pathname + '?' + createQueryString('page', page.toString()))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page])
  const handleChangePage = (type: "prev" | "next") => {
    if (type === "prev" && page === 1) return
    if (type === "prev") setPage(page - 1)
    if (type === "next") setPage(page + 1)


  }

  const handleSelectStatus = (status: ECourseStatus) => {
    router.push(pathname + '?' + createQueryString('status', status))
  }
  const handleSearchCourse = debounce((e: React.ChangeEvent<HTMLInputElement>) => {

    router.push(pathname + '?' + createQueryString('search', e.target.value))
  }, 500);
  return (
    <>
      <Link className="size-10 rounded-full bg-primary flexCenter text-white fixed right-5 bottom-5 animate-bounce " href={'/manage/course/new'}>
        <IconAdd className="size-6" />
      </Link>
      <div className="flex flex-col lg:flex-row lg:items-center  gap-5 justify-between mb-10">
        <Heading className='mb-10'>Quản lý khoá học </Heading>
        <div className="flex gap-3">
          <div className="w-full lg:w-[400px] ">
            <Input placeholder="Tìm kiếm khoá học...." onChange={(e) => handleSearchCourse(e)} />
          </div>
          <Select
            value={currentStatus}
            items={statusItems}
            onValueChange={(value) => handleSelectStatus(value as ECourseStatus)}
          >
            <SelectTrigger className="w-full max-w-48">
              <SelectValue placeholder="Chọn trạng thái">
                {(val) => {
                  const item = statusItems.find((s) => s.value === val)
                  return item ? item.label : 'Chọn trạng thái'
                }}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value={""} >
                  Tất cả
                </SelectItem>
                {
                  courseStatus.map((status) => (
                    <SelectItem key={status.value} value={status.value} >
                      {status.title}
                    </SelectItem>
                  ))
                }
              </SelectGroup>
            </SelectContent>
          </Select>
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
                  <TableCell className="" >
                    <div className="flex  gap-3">
                      <Link href={`/manage/course/update-content?slug=${c.slug}`} className={cn(commonClassNames.action)}>
                        <IconStudy className='size-5' />
                      </Link>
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
        <button className={commonClassNames.paginationButton} onClick={() => handleChangePage("prev")}>
          <IconArrowLeft className="size-4" />
        </button>
        <button className={commonClassNames.paginationButton} onClick={() => handleChangePage("next")}>
          <IconArrowRight className="size-4" />
        </button>
      </div>
    </>

  )
}

export default CourseManage
