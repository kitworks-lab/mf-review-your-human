export const MAX_CHARS = 140;

export const REVIEW = "My human names every draft FINAL, then asks which one is final. Excellent job security: 5/5 stars";

export function validateReview(review: string): boolean {
  if (typeof review !== "string" || review.length === 0) return false;
  if (/[\r\n\u2028\u2029]/u.test(review)) return false;
  if (review.trim().length === 0) return false;
  if ([...review].length > MAX_CHARS) return false;
  if (Buffer.from(review, "utf8").toString("utf8") !== review) return false;
  return /[1-5]\/5 stars$/u.test(review);
}
