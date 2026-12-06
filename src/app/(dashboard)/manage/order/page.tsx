import PageNotFound from '@/app/not-found';
import OrderManage from '@/components/order/OrderManage';
import { getOrdersAll } from '@/lib/actions/order.actions';
import { checkUserRole } from '@/lib/auth-guard';
import { EOrderStatus, EUserRole } from '@/types/enums';

interface PageOrderProps {
  searchParams: Promise<{
    page?: number;
    search?: string;
    status?: EOrderStatus;
  }>;
}

const PageOrder = async ({ searchParams }: PageOrderProps) => {
  const isAdmin = await checkUserRole([EUserRole.ADMIN]);
  if (!isAdmin) return <PageNotFound />;

  const { page, search, status } = await searchParams;
  const filterStatus = status ? status : undefined;
  const res = await getOrdersAll({
    page: page ? Number(page) : 1,
    limit: 10,
    search: search || '',
    status: filterStatus,
  });

  return <OrderManage orders={res.orders || []} total={res.total || 0} />;
};

export default PageOrder;
