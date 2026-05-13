export interface CreateAuthorRequestDto {
  name: string;
  bio?: string | null;
  country?: string | null;
  image?: File | null;
}
