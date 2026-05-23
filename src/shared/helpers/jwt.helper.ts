export const extractJwt = (headers: {
  [key: string]: string;
}): string | null => {
  if (!headers?.authorization) {
    return null;
  }

  const auth = headers.authorization.trim();

  // Check if it starts with "Bearer "
  if (!auth.toLowerCase().startsWith('bearer ')) {
    return null;
  }

  const token = auth.substring(7).trim(); // Remove "Bearer " prefix

  // Basic validation
  if (!token || token.length < 10) {
    return null;
  }

  // Check for basic JWT format (3 parts separated by dots)
  const parts = token.split('.');
  if (parts.length !== 3) {
    return null;
  }

  // Validate each part has content
  if (!parts.every(part => part.length > 0)) {
    return null;
  }

  return token;
};
