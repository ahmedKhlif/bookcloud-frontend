export interface UpdateAuthorRequestDto {
  name?: string | null;
  bio?: string | null;
  country?: string | null;
  image?: File | null;
}
