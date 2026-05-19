export function friendlyAuthError(message: string): string {
  const lower = message.toLowerCase();

  if (lower.includes("invalid login credentials")) {
    return "Email or password doesn't match. Try again or sign up.";
  }
  if (lower.includes("email not confirmed")) {
    return "Please confirm your email first. Check your inbox for a link.";
  }
  if (lower.includes("user already registered")) {
    return "An account with this email already exists. Try logging in instead.";
  }
  if (lower.includes("password") && lower.includes("least")) {
    return "Password must be at least 6 characters.";
  }
  if (lower.includes("valid email")) {
    return "Please enter a valid email address.";
  }
  if (lower.includes("rate limit")) {
    return "Too many attempts. Please wait a moment and try again.";
  }

  return message;
}
