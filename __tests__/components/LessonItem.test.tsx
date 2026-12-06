import LessonItem from '@/components/lesson/LessonItem';
import { ILesson } from '@/app/database/lesson.model';
import { createHistory } from '@/lib/actions/history.actions';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

const mockRefresh = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: mockRefresh }),
}));

jest.mock('@/lib/actions/history.actions', () => ({
  createHistory: jest.fn(),
}));

const mockLesson = {
  _id: 'lesson-1',
  title: 'Bài 1: Giới thiệu',
  slug: 'bai-1-gioi-thieu',
  course: 'course-1',
  duration: 25,
} as unknown as ILesson;

describe('LessonItem', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders lesson title and duration without checkbox when href is empty', () => {
    render(<LessonItem lesson={mockLesson} />);

    expect(screen.getByText('Bài 1: Giới thiệu')).toBeInTheDocument();
    expect(screen.getByText('25 phút')).toBeInTheDocument();
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
  });

  it('toggles completion checkbox and calls createHistory when href is provided', async () => {
    (createHistory as jest.Mock).mockResolvedValue(undefined);

    render(
      <LessonItem
        lesson={mockLesson}
        href="/nextjs/lesson?slug=bai-1-gioi-thieu"
        isChecked={false}
      />
    );

    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).not.toBeChecked();

    fireEvent.click(checkbox);

    await waitFor(() => {
      expect(createHistory).toHaveBeenCalledWith({
        params: {
          course: 'course-1',
          lesson: 'lesson-1',
          checked: true,
          path: '/nextjs/lesson?slug=bai-1-gioi-thieu',
        },
      });
    });
    expect(mockRefresh).toHaveBeenCalled();
  });
});
