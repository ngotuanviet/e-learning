import CourseItem from '@/components/course/CourseItem';
import { ICourse } from '@/app/database/course.model';
import { render, screen } from '@testing-library/react';

jest.mock('next/image', () => ({
  __esModule: true,
  default: (props: React.ImgHTMLAttributes<HTMLImageElement>) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img {...props} alt={props.alt || ''} />
  ),
}));

const mockCourse = {
  _id: 'course-1',
  title: 'Khóa học Next.js Toàn Tập',
  slug: 'khoa-hoc-nextjs',
  image: '/course.png',
  price: 1200000,
  sale_price: 799000,
  views: 1500,
  rating: [4.8],
  lectures: [
    {
      lessons: [{ duration: 60 }, { duration: 45 }],
    },
  ],
} as unknown as ICourse;

describe('CourseItem', () => {
  it('renders course info, views, rating, and computed duration', () => {
    render(<CourseItem data={mockCourse} />);

    expect(screen.getByText('Khóa học Next.js Toàn Tập')).toBeInTheDocument();
    expect(screen.getByText('1,500')).toBeInTheDocument();
    expect(screen.getByText('4.8')).toBeInTheDocument();
    expect(screen.getByText('1h45p')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Xem chi tiết' })).toHaveAttribute(
      'href',
      '/course/khoa-hoc-nextjs'
    );
  });

  it('uses custom cta and url when provided', () => {
    render(
      <CourseItem
        data={mockCourse}
        cta="Tiếp tục học"
        url="/khoa-hoc-nextjs/lesson?slug=bai-1"
      />
    );

    expect(screen.getByRole('link', { name: 'Tiếp tục học' })).toHaveAttribute(
      'href',
      '/khoa-hoc-nextjs/lesson?slug=bai-1'
    );
  });
});
