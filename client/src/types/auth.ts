export interface AuthUser {
  id: string;
  full_name: string;
  nickname: string;
  email: string;
  created_at: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  nickname: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  user: AuthUser;
}
