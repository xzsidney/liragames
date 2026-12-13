import axios from 'axios';
import httpClient from '@/shared/api/httpClient';
import type { AuthUser, UserRole } from '@/shared/types/auth';

const VALID_ROLES: UserRole[] = ['JOGADOR', 'MESTRE', 'ADMIN', 'LIRA'];

function normalizeRole(value: unknown, fallback: UserRole = 'JOGADOR'): UserRole {
  if (typeof value === 'string' && VALID_ROLES.includes(value as UserRole)) {
    return value as UserRole;
  }
  return fallback;
}

/**
 * Seleciona apenas campos seguros do usuário retornados pelo backend,
 * evitando persistir hash de senha quando o endpoint devolve a instância Sequelize bruta.
 */
export function sanitizeAuthUser(
  raw: Record<string, unknown>,
  fallbackRole: UserRole = 'JOGADOR',
): AuthUser {
  return {
    id: String(raw.id ?? ''),
    name: String(raw.name ?? raw.username ?? 'Membro'),
    email: String(raw.email ?? ''),
    role: normalizeRole(raw.role, fallbackRole),
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : undefined,
  };
}

export function extractApiError(error: unknown, fallbackMessage: string): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | {
          message?: string;
          error?: string;
          errors?: Array<{ message?: string }>;
        }
      | undefined;

    if (data?.message) return data.message;
    if (data?.error) return data.error;
    if (data?.errors?.[0]?.message) return data.errors[0].message;

    if (error.code === 'ERR_NETWORK') {
      return 'Não foi possível conectar ao servidor de Nocturna. Tente novamente em instantes.';
    }
  }

  return fallbackMessage;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface ProfilePayload {
  id: string;
  name: string;
  email: string;
  role?: UserRole;
  createdAt?: string;
}

export async function loginRequest(payload: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  const { data } = await httpClient.post<{
    token: string;
    user: Record<string, unknown>;
  }>('/api/auth/login', payload);

  return {
    token: data.token,
    user: sanitizeAuthUser(data.user),
  };
}

export async function registerRequest(payload: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthResponse> {
  const { data } = await httpClient.post<{
    token: string;
    user: Record<string, unknown>;
  }>('/api/auth/register', {
    name: payload.name,
    username: payload.name,
    email: payload.email,
    password: payload.password,
  });

  return {
    token: data.token,
    user: sanitizeAuthUser(data.user, 'JOGADOR'),
  };
}

export async function fetchProfileRequest(): Promise<ProfilePayload> {
  const { data } = await httpClient.get<{ user: ProfilePayload }>('/api/auth/profile');
  return data.user;
}
