export interface CategoryUpsertPayloadDto {
  name: string;
  description?: string | null;
  image?: File | null;
}
