export interface AdminDashboardOverview {
  totalBooks: number;
  totalCopies: number;
  availableCopies: number;
  borrowedCopies: number;
  totalUsers: number;
  newUsersThisMonth: number;
  activeUsers: number;
  activeLoans: number;
  overdueLoans: number;
  loansToday: number;
  pendingReservations: number;
  approvedReservations: number;
  totalFines: number;
  openFines: number;
  totalFineAmountCents: number;
  usersWithDebt: number;
}

export interface AdminTopBook {
  bookId: string;
  title: string;
  author: string;
  coverUrl: string | null;
  borrowCount: number;
  favoriteCount: number;
  totalCopies: number;
  availableCopies: number;
}

export interface AdminTopUser {
  userUid: string;
  displayName: string;
  email: string | null;
  totalLoans: number;
  activeLoans: number;
}

export interface AdminMonthlySeriesPoint {
  month: string;
  loans: number;
  signups: number;
  reservations: number;
  fines: number;
}

export interface AdminCategoryCount {
  categoryId: string;
  categoryName: string;
  books: number;
}
