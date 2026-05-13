export interface ResolveModerationReportRequestDto {
  action: 'RESOLVE' | 'REJECT';
  note?: string | null;
  hideContent?: boolean | null;
}
