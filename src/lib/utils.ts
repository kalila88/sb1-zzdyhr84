export const formatIDR = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatCompactIDR = (amount: number): string => {
  const absAmount = Math.abs(amount);
  const isNegative = amount < 0;
  const prefix = isNegative ? '-' : '';

  if (absAmount >= 1_000_000_000) {
    const value = absAmount / 1_000_000_000;
    return `${prefix}Rp ${value.toFixed(value % 1 === 0 ? 0 : 1)} M`;
  } else if (absAmount >= 1_000_000) {
    const value = absAmount / 1_000_000;
    return `${prefix}Rp ${value.toFixed(value % 1 === 0 ? 0 : 1)} jt`;
  } else if (absAmount >= 1_000) {
    const value = absAmount / 1_000;
    return `${prefix}Rp ${value.toFixed(value % 1 === 0 ? 0 : 1)} rb`;
  } else {
    return `${prefix}Rp ${absAmount.toFixed(0)}`;
  }
};

export const formatDate = (date: string): string => {
  return new Date(date).toLocaleDateString('id-ID', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

export const formatShortDate = (date: string): string => {
  return new Date(date).toLocaleDateString('id-ID', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const getMonthYear = (date: string): string => {
  return new Date(date).toLocaleDateString('id-ID', {
    year: 'numeric',
    month: 'long',
  });
};
