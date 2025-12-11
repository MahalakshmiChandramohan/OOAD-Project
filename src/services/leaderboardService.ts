import { User, UserScore, LeaderboardEntry } from '../types';
import { UserService } from './userService';

export class LeaderboardService {
  private scores: UserScore[] = [];
  private userService: UserService;

  constructor(userService: UserService) {
    this.userService = userService;
  }

  /**
   * Add a score to the leaderboard
   */
  addScore(userId: string, score: number, percentage: number, totalQuestions: number, sessionId: string): void {
    const user = this.userService.getUserById(userId);
    if (!user) return;

    const userScore: UserScore = {
      userId,
      username: user.username,
      score,
      percentage,
      totalQuestions,
      completedAt: new Date(),
      sessionId
    };

    this.scores.push(userScore);

    // Update user stats
    this.userService.updateUserStats(userId, score, percentage);

    // Keep only last 1000 scores to prevent memory issues
    if (this.scores.length > 1000) {
      this.scores = this.scores.slice(-1000);
    }
  }

  /**
   * Get leaderboard by best score
   */
  getLeaderboardByBestScore(limit: number = 10): LeaderboardEntry[] {
    const users = this.userService.getAllUsers();
    
    const entries: LeaderboardEntry[] = users
      .filter(user => user.totalQuizzes > 0)
      .map(user => {
        const userScores = this.scores
          .filter(s => s.userId === user.id)
          .sort((a, b) => b.percentage - a.percentage)
          .slice(0, 5)
          .map(s => s.percentage);

        return {
          rank: 0, // Will be set after sorting
          userId: user.id,
          username: user.username,
          bestScore: user.bestScore,
          averageScore: Math.round(user.averageScore * 100) / 100,
          totalQuizzes: user.totalQuizzes,
          recentScores: userScores
        };
      })
      .sort((a, b) => {
        // Sort by best score, then by average score
        if (b.bestScore !== a.bestScore) {
          return b.bestScore - a.bestScore;
        }
        return b.averageScore - a.averageScore;
      })
      .slice(0, limit)
      .map((entry, index) => ({
        ...entry,
        rank: index + 1
      }));

    return entries;
  }

  /**
   * Get leaderboard by average score
   */
  getLeaderboardByAverageScore(limit: number = 10): LeaderboardEntry[] {
    const users = this.userService.getAllUsers();
    
    const entries: LeaderboardEntry[] = users
      .filter(user => user.totalQuizzes > 0)
      .map(user => {
        const userScores = this.scores
          .filter(s => s.userId === user.id)
          .sort((a, b) => b.percentage - a.percentage)
          .slice(0, 5)
          .map(s => s.percentage);

        return {
          rank: 0,
          userId: user.id,
          username: user.username,
          bestScore: user.bestScore,
          averageScore: Math.round(user.averageScore * 100) / 100,
          totalQuizzes: user.totalQuizzes,
          recentScores: userScores
        };
      })
      .sort((a, b) => {
        // Sort by average score, then by best score
        if (b.averageScore !== a.averageScore) {
          return b.averageScore - a.averageScore;
        }
        return b.bestScore - a.bestScore;
      })
      .slice(0, limit)
      .map((entry, index) => ({
        ...entry,
        rank: index + 1
      }));

    return entries;
  }

  /**
   * Get user's rank
   */
  getUserRank(userId: string, sortBy: 'best' | 'average' = 'best'): number {
    const leaderboard = sortBy === 'best' 
      ? this.getLeaderboardByBestScore(1000)
      : this.getLeaderboardByAverageScore(1000);
    
    const entry = leaderboard.find(e => e.userId === userId);
    return entry ? entry.rank : -1;
  }

  /**
   * Get recent scores for a user
   */
  getUserRecentScores(userId: string, limit: number = 10): UserScore[] {
    return this.scores
      .filter(s => s.userId === userId)
      .sort((a, b) => b.completedAt.getTime() - a.completedAt.getTime())
      .slice(0, limit);
  }
}

