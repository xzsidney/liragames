export type UserRole = 'JOGADOR' | 'MESTRE' | 'ADMIN' | 'LIRA';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt?: string;
}
