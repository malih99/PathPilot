import type { ResourceKind } from '@/types/database'

export const KIND_LABEL: Record<ResourceKind, string> = {
  article: 'مقاله',
  video: 'ویدیو',
  book: 'کتاب',
  course: 'دوره',
  other: 'سایر',
}
