export type UserRole = "ADMIN" | "CUSTOMER";

export type User = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  isActive: boolean;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type RegisterInput = {
  email: string;
  name: string;
  password: string;
};

export type TokenResponse = {
  accessToken: string;
  tokenType: string;
};
