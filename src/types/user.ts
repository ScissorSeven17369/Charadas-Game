export enum UserRole {
  ADMIN = 'admin',
  PLAYER = 'player'
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  createdAt: Date;
}