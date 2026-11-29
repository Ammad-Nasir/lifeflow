export const EXPENSE_CATEGORIES: Record<string, { emoji: string; color: string }> = {
  Food: { emoji: '🍔', color: '#FF6B6B' },
  Transport: { emoji: '🚗', color: '#4ECDC4' },
  Bills: { emoji: '💡', color: '#FFE66D' },
  Shopping: { emoji: '🛍️', color: '#A8E6CF' },
  Health: { emoji: '💊', color: '#FF8B94' },
  Entertainment: { emoji: '🎬', color: '#C7B8EA' },
  Other: { emoji: '📦', color: '#B0B0C0' },
};

export const INCOME_CATEGORIES: Record<string, { emoji: string; color: string }> = {
  Salary: { emoji: '💼', color: '#2ECC71' },
  Freelance: { emoji: '💻', color: '#3498DB' },
  Gift: { emoji: '🎁', color: '#E74C3C' },
  Other: { emoji: '💰', color: '#F39C12' },
};

export const ALL_CATEGORIES = {
  ...EXPENSE_CATEGORIES,
  ...INCOME_CATEGORIES,
};

export const HABIT_EMOJIS = [
  '💪', '📚', '🏃', '🧘', '💧', '🥗', '😴', '✍️', '🎯', '🎸',
  '🌱', '🧠', '❤️', '🌅', '🚴', '🏊', '🧹', '🎨', '🎵', '📝',
  '⚽', '🎮', '🌿', '🧪', '🌞', '🍎', '☕', '🏋️', '🦷', '💊',
];
