/** Keep moderation metadata out of anonymous API responses. */
export function publicContent<T extends {
  reviewedById: unknown;
  reviewNote: unknown;
  reviewedAt: unknown;
}>(row: T) {
  const content: Partial<T> = { ...row };
  delete content.reviewedById;
  delete content.reviewNote;
  delete content.reviewedAt;
  return content;
}
