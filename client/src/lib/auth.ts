import Cookies from 'js-cookie';
import { User } from '@/types';

export const setAuth = (token: string, user: User) => {
  Cookies.set('zata_token', token, { expires: 1 });
  Cookies.set('zata_user', JSON.stringify(user), { expires: 1 });
};

export const getToken = (): string | undefined => {
  return Cookies.get('zata_token');
};

export const getUser = (): User | null => {
  const data = Cookies.get('zata_user');
  if (!data) return null;
  try { return JSON.parse(data); } catch { return null; }
};

export const clearAuth = () => {
  Cookies.remove('zata_token');
  Cookies.remove('zata_user');
};

export const isAuthenticated = (): boolean => {
  return !!getToken();
};
