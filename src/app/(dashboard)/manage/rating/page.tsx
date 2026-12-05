import RatingManage from '@/components/rating/RatingManage';
import { getRatings } from '@/lib/actions/rating.actions';
import { ERatingStatus } from '@/types/enums';

interface PageRatingProps {
  searchParams: Promise<{
    page?: number;
    search?: string;
    status?: ERatingStatus;
  }>;
}

const PageRating = async ({ searchParams }: PageRatingProps) => {
  const { page, search, status } = await searchParams;
  const res = await getRatings({
    page: page ? Number(page) : 1,
    limit: 10,
    search: search || '',
    status: status || undefined,
  });

  return <RatingManage ratings={res.ratings || []} total={res.total || 0} />;
};

export default PageRating;
