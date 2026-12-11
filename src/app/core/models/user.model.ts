export interface User {
  id?: number;
  name: string;
  username: string;
  email: string;
  password?: string;
  tel?: string | null;
  uuid?: string;
  isAccountNonLocked?: boolean;
  recoverUuid?: string | null;
  recoverExpiration?: string | null;
}
