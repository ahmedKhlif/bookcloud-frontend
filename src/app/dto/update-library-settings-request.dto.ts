export interface UpdateLibrarySettingsRequestDto {
  defaultLoanDays?: number | null;
  maxActiveLoansDefault?: number | null;
  reservationExpiryDays?: number | null;
  finePerDay?: number | null;
}
