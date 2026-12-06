import CommentManage from '@/components/comment/CommentManage';
import { getComments } from '@/lib/actions/comment.actions';
import { ECommentStatus } from '@/types/enums';

interface PageCommentProps {
  searchParams: Promise<{
    page?: number;
    search?: string;
    status?: ECommentStatus;
  }>;
}

const PageComment = async ({ searchParams }: PageCommentProps) => {
  const { page, search, status } = await searchParams;
  const res = await getComments({
    page: page ? Number(page) : 1,
    limit: 10,
    search: search || '',
    status: status || undefined,
  });

  return <CommentManage comments={res.comments || []} total={res.total || 0} />;
};

export default PageComment;
