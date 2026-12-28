export function normalizeDigits(value: string) {
  return value.replace(/[۰-۹٠-٩]/g, (d) => String(d.charCodeAt(0) & 15));
}

export function normalizeMobile(value: string) {
  return normalizeDigits(value)
    .replace(/[\s-]/g, "")
    .replace(/^(?:\+98|0098)/, "0");
}

export function validMobile(value: string) {
  return /^09\d{9}$/.test(normalizeMobile(value));
}

export function searchKey(value: string) {
  return normalizeDigits(value)
    .toLowerCase()
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\s\u200C-]+/g, "");
}
