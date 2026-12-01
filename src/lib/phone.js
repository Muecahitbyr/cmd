export function sanitizePhone(value) {
  const cleaned = value.replace(/[^\d+]/g, '');
  const hasLeadingPlus = cleaned.startsWith('+');
  const digits = cleaned.replace(/\+/g, '');
  return hasLeadingPlus ? `+${digits}` : digits;
}
