export const formatPrice = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2, minimumFractionDigits: 0 }).format;
export const formatQuantity = new Intl.NumberFormat('en-IN').format;
