// Main application that imports both services
import { add, calculateArea } from './math-utils';
import { UserService, User } from './user-service';

const userService = new UserService();

// Create test users
const users: User[] = [
  userService.createUser('Alice'),
  userService.createUser('Bob')
];

// Set some scores
users[0].score = 85;
users[1].score = 92;

// Calculate results
const totalScore = userService.calculateTotalScore(users);
const averageScore = totalScore / users.length;
const roomArea = calculateArea(10, 12);

console.log(`Total score: ${totalScore}`);
console.log(`Average score: ${averageScore}`);
console.log(`Room area: ${roomArea} sq ft`);

// Export for testing
export { totalScore, averageScore, roomArea };