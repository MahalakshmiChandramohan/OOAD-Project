import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { User } from '../types';

export class UserService {
  private users: Map<string, User> = new Map();
  private usersByEmail: Map<string, string> = new Map(); // email -> userId
  private usersByUsername: Map<string, string> = new Map(); // username -> userId

  /**
   * Register a new user
   */
  async register(username: string, email: string, password: string): Promise<User> {
    // Check if username already exists
    if (this.usersByUsername.has(username.toLowerCase())) {
      throw new Error('Username already exists');
    }

    // Check if email already exists
    if (this.usersByEmail.has(email.toLowerCase())) {
      throw new Error('Email already exists');
    }

    // Validate input
    if (username.length < 3) {
      throw new Error('Username must be at least 3 characters');
    }

    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters');
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error('Invalid email format');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user
    const user: User = {
      id: uuidv4(),
      username,
      email: email.toLowerCase(),
      passwordHash,
      createdAt: new Date(),
      totalQuizzes: 0,
      bestScore: 0,
      averageScore: 0
    };

    // Store user
    this.users.set(user.id, user);
    this.usersByEmail.set(user.email, user.id);
    this.usersByUsername.set(username.toLowerCase(), user.id);

    return user;
  }

  /**
   * Authenticate user
   */
  async login(email: string, password: string): Promise<User | null> {
    const userId = this.usersByEmail.get(email.toLowerCase());
    if (!userId) {
      return null;
    }

    const user = this.users.get(userId);
    if (!user) {
      return null;
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return null;
    }

    return user;
  }

  /**
   * Get user by ID
   */
  getUserById(userId: string): User | undefined {
    return this.users.get(userId);
  }

  /**
   * Get user by username
   */
  getUserByUsername(username: string): User | undefined {
    const userId = this.usersByUsername.get(username.toLowerCase());
    if (!userId) return undefined;
    return this.users.get(userId);
  }

  /**
   * Update user stats after quiz completion
   */
  updateUserStats(userId: string, score: number, percentage: number): void {
    const user = this.users.get(userId);
    if (!user) return;

    user.totalQuizzes++;
    
    if (score > user.bestScore) {
      user.bestScore = score;
    }

    // Calculate new average
    const totalScore = user.averageScore * (user.totalQuizzes - 1) + percentage;
    user.averageScore = totalScore / user.totalQuizzes;
  }

  /**
   * Get all users (for leaderboard)
   */
  getAllUsers(): User[] {
    return Array.from(this.users.values());
  }
}

