export function isValidPassword(password) {
  return typeof password === "string" && password.length >= 8 && /\d/.test(password);
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
}

