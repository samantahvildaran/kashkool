export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
}

export interface RegisterResponse {
  result: {
    otp: number
  },
  status: string | number,
  message?: string,
  success?: boolean
  errors?: {
    [key: string]: string[];
  }
}

export interface ConfirmRegisterRequest {
  mobile: string,
  full_name: string,
  otp: string,
  address: string
}

export interface UserRegisterResponse {
  id: number;
  mobile: string;
  full_name: string;
  address: string;
}

export interface ConfirmRegisterResponse {
  status: string | number
  result?: {
    token: string;
    refresh_token: string;
    expires_in: number;
    customer: UserRegisterResponse
  };
  success?: boolean;
  message?: string;
  errors?: {
    [key: string]: any[]
  }
}
