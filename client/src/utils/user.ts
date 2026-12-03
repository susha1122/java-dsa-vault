import type { AuthUser } from '../types/auth';

export function getUserInitials(user: Pick<AuthUser, 'full_name' | 'nickname'>): string {
  const parts = user.full_name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2 && parts[0] && parts[parts.length - 1]) {
    return `${parts[0][0]}${parts[parts.length - 1]![0]}`.toUpperCase();
  }
  const source = user.nickname.trim() || user.full_name.trim() || 'LC';
  return source.slice(0, 2).toUpperCase();
}
