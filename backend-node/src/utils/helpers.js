// Utility function to generate UUIDs
const generateUUID = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

// Utility to format dates
const formatDate = (date) => {
  return new Date(date).toISOString();
};

// Utility to validate email
const isValidEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

// Utility to hash sensitive data for logs
const hashForLogging = (data) => {
  return data.slice(0, 3) + '*'.repeat(data.length - 6) + data.slice(-3);
};

// Pagination helper
const getPagination = (page = 1, limit = 10) => {
  const offset = (page - 1) * limit;
  return { limit, offset };
};

module.exports = {
  generateUUID,
  formatDate,
  isValidEmail,
  hashForLogging,
  getPagination,
};
