/**
 * Utility function to decode JWT and extract userId
 * @param token - JWT token string
 * @returns userId string or null if token is invalid
 */
export function getUserIdFromToken(token: string | null): string | null {
  if (!token) {
    return null;
  }

  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload.userId || null;
  } catch (error) {
    console.error("Error decoding JWT token:", error);
    return null;
  }
}

/**
 * Get userId from localStorage token
 * @returns userId string or null
 */
export function getUserId(): string | null {
  const token = localStorage.getItem("token");
  return getUserIdFromToken(token);
}
