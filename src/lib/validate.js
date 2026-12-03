export const validateEmail = (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Enter a valid email address');
export const validatePassword = (v) =>
  v.length < 8 ? 'Use at least 8 characters' : !/[A-Za-z]/.test(v) ? 'Include at least one letter' : !/\d/.test(v) ? 'Include at least one number' : '';
export const validateName = (v) => (v.trim() ? '' : 'Enter your name');
