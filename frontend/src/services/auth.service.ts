import { apiService } from './api.service';

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role?: 'ADMIN' | 'RESEARCHER' | 'COLLABORATOR';
  institution?: string;
  bio?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface UserResponse {
  id: number;
  guid: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  role: string;
  institution?: string;
  bio?: string;
  isActive: boolean;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LoginResponse {
  accessToken: string;
  user: {
    id: number;
    guid: string;
    email: string;
    firstName: string;
    lastName: string;
    fullName: string;
    role: string;
    institution?: string;
    bio?: string;
  };
}

class AuthService {
  private readonly TOKEN_KEY = 'auth_token';
  private readonly USER_KEY = 'user_data';

  async register(data: RegisterData): Promise<UserResponse> {
    const response = await apiService.post<UserResponse>('/auth/register', data);
    return response;
  }

  async login(data: LoginData): Promise<LoginResponse> {
    const response = await apiService.post<LoginResponse>('/auth/login', data);

    // Store token and user data
    if (typeof window !== 'undefined') {
      localStorage.setItem(this.TOKEN_KEY, response.accessToken);
      localStorage.setItem(this.USER_KEY, JSON.stringify(response.user));
    }

    return response;
  }

  async getProfile(): Promise<UserResponse> {
    const token = this.getToken();
    const response = await apiService.get<UserResponse>('/auth/profile', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response;
  }

  logout(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(this.TOKEN_KEY);
      localStorage.removeItem(this.USER_KEY);
    }
  }

  getToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(this.TOKEN_KEY);
    }
    return null;
  }

  getUser(): LoginResponse['user'] | null {
    if (typeof window !== 'undefined') {
      const userData = localStorage.getItem(this.USER_KEY);
      return userData ? JSON.parse(userData) : null;
    }
    return null;
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }
}

export const authService = new AuthService();
