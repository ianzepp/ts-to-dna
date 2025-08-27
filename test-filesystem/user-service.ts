// User service that imports math utilities
import { add } from './math-utils';

export interface User {
  id: number;
  name: string;
  score: number;
}

export class UserService {
  calculateTotalScore(users: User[]): number {
    return users.reduce((total, user) => add(total, user.score), 0);
  }
  
  createUser(name: string): User {
    return {
      id: Date.now(),
      name,
      score: 0
    };
  }
}