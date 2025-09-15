/**
 * Security utilities for input sanitization and validation
 */

/**
 * Sanitize input for logging to prevent log injection attacks
 */
export function sanitizeForLogging(input: any): string {
  if (input === null || input === undefined) {
    return 'null';
  }
  
  const str = String(input);
  
  // Remove or escape newline characters and other control characters
  return str
    .replace(/\r\n/g, '\\r\\n')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/\t/g, '\\t')
    .replace(/[\x00-\x1F\x7F]/g, ''); // Remove other control characters
}

/**
 * Sanitize HTML content to prevent XSS attacks
 */
export function sanitizeHtml(input: string): string {
  if (!input) return '';
  
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

/**
 * Validate and sanitize database query parameters
 */
export function sanitizeDbInput(input: any): any {
  if (input === null || input === undefined) {
    return null;
  }
  
  if (typeof input === 'string') {
    // Basic SQL injection prevention
    return input.replace(/['"\\;]/g, '');
  }
  
  if (typeof input === 'object' && !Array.isArray(input)) {
    const sanitized: any = {};
    for (const [key, value] of Object.entries(input)) {
      sanitized[key] = sanitizeDbInput(value);
    }
    return sanitized;
  }
  
  if (Array.isArray(input)) {
    return input.map(item => sanitizeDbInput(item));
  }
  
  return input;
}

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate UUID format
 */
export function isValidUUID(uuid: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}