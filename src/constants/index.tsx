import { IconExplore, IconPlay } from "@/components/icon";
import { TMenuItem } from "@/types";


export const menuItemData: TMenuItem[] = [
  {
    name: 'Khu vực học tập',
    url: '/',
    icon: <IconPlay className="size-5" />
  },
  {
    name: 'Khám phá',
    url: '/explore',
    icon: <IconExplore className="size-5" />
  },
  {
    name: 'Danh mục',
    url: '/categories',
    icon: <IconPlay className="size-5" />
  },
]