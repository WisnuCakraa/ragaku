export const validateFile = (file: File): string | null => {
  if (file.type !== 'application/pdf') return 'Hanya file PDF yang diperbolehkan.'
  if (file.size > 50 * 1024 * 1024) return 'Ukuran file maksimal 50MB.'
  return null
}

