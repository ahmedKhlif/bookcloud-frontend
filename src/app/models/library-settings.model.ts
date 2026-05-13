export interface LibrarySettingsDto {
  id: string;
  defaultLoanDays: number | null;
  maxActiveLoansDefault: number | null;
  reservationExpiryDays: number | null;
  finePerDay: number | null;
  updatedAt: string | null;
}
