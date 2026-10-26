'use client';

import React from 'react';
import Link from 'next/link';
import { commonClassNames } from '@/constants';
import {
  IconCancel,
  IconCheck,
  IconDelete,
  IconEdit,
  IconEye,
  IconStudy,
} from '@/components/icon';

type TableActionIcon = 'edit' | 'delete' | 'view' | 'study' | 'check' | 'cancel';

const TableActionItem = ({
  onClick,
  type,
  url,
}: {
  onClick?: () => void;
  type: TableActionIcon;
  url?: string;
}) => {
  const icon: Record<TableActionIcon, any> = {
    edit: <IconEdit className="size-5" />,
    delete: <IconDelete className="size-5" />,
    view: <IconEye className="size-5" />,
    study: <IconStudy className="size-5" />,
    check: <IconCheck className="size-5" />,
    cancel: <IconCancel className="size-5" />,
  };

  if (url)
    return (
      <Link href={url} className={commonClassNames.action}>
        {icon[type]}
      </Link>
    );

  return (
    <button className={commonClassNames.action} onClick={onClick}>
      {icon[type]}
    </button>
  );
};

export default TableActionItem;

