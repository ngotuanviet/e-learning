import Pagination from '@/components/common/Pagination';
import { fireEvent, render, screen } from '@testing-library/react';

const mockHandleChangePage = jest.fn();

jest.mock('@/hooks/useQueryString', () => ({
  __esModule: true,
  default: () => ({
    currentPage: 2,
    handleChangePage: mockHandleChangePage,
  }),
}));

describe('Pagination', () => {
  beforeEach(() => {
    mockHandleChangePage.mockClear();
  });

  it('renders nothing when total is 0', () => {
    const { container } = render(<Pagination total={0} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders page info and calls handleChangePage when clicking next/prev', () => {
    render(<Pagination total={35} pageSize={10} />);

    expect(screen.getByText(/35 mục/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '1' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '4' })).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Trang trước'));
    expect(mockHandleChangePage).toHaveBeenCalledWith(1);

    fireEvent.click(screen.getByLabelText('Trang sau'));
    expect(mockHandleChangePage).toHaveBeenCalledWith(3);
  });
});
