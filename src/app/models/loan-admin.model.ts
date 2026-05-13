export interface UserLoanItem {
  loanId: string;
  bookId: string;
  bookTitle: string;
  bookAuthor: string;
  coverUrl: string | null;
  status: 'ACTIVE' | 'RETURNED' | 'OVERDUE' | string;
  borrowedAt: string | null;
  dueAt: string | null;
  returnedAt: string | null;
  renewalCount: number;
  maxRenewals: number;
  branchId: string | null;
  canRenew: boolean;
  canReturn: boolean;
}

export interface LoanHistoryLine {
  id: string;
  type: string;
  summary: string | null;
  occurredAt: string | null;
}

export interface AdminLoanRow {
  id: string;
  bookId: string;
  bookTitle?: string | null;
  bookAuthor?: string | null;
  coverUrl?: string | null;
  userUid: string;
  userDisplayName?: string | null;
  userEmail?: string | null;
  borrowedAt: string | null;
  dueAt: string | null;
  returnedAt: string | null;
  status: string;
  branchId: string | null;
  copyId: string | null;
  renewalCount: number;
}

export interface AdminLoanDetail extends AdminLoanRow {
  history: LoanHistoryLine[];
}
