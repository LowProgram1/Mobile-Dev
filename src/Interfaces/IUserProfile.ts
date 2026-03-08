export type UserRole = 'admin' | 'user';

export interface IUserProfile {
  id: string;
  display_name: string;
  email: string;
  base_currency: string;
  role: UserRole;
}
