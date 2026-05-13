export interface ReservationHistoryLine {
  id: string;
  type: string;
  summary: string | null;
  occurredAt: string | null;
}

export interface AdminReservationRow {
  id: string;
  bookId: string;
  bookTitle?: string | null;
  bookAuthor?: string | null;
  coverUrl?: string | null;
  userUid: string;
  userDisplayName?: string | null;
  userEmail?: string | null;
  reservedAt: string | null;
  expiresAt: string | null;
  queuePosition: number | null;
  status: string;
  pickupBranchId: string | null;
}

export interface AdminReservationDetail extends AdminReservationRow {
  history: ReservationHistoryLine[];
}
