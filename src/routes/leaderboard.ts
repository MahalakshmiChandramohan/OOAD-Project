import { Router, Request, Response } from 'express';
import { LeaderboardService } from '../services/leaderboardService';
import { userService } from '../services/sharedServices';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();
const leaderboardService = new LeaderboardService(userService);

// Get leaderboard by best score
router.get('/best', (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    const leaderboard = leaderboardService.getLeaderboardByBestScore(limit);
    res.json({ leaderboard });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get leaderboard by average score
router.get('/average', (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    const leaderboard = leaderboardService.getLeaderboardByAverageScore(limit);
    res.json({ leaderboard });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get user's rank
router.get('/my-rank', authenticate, (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const sortBy = (req.query.sortBy as 'best' | 'average') || 'best';
    const rank = leaderboardService.getUserRank(req.user.userId, sortBy);

    res.json({ rank, sortBy });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get user's recent scores
router.get('/my-scores', authenticate, (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const limit = parseInt(req.query.limit as string) || 10;
    const scores = leaderboardService.getUserRecentScores(req.user.userId, limit);

    res.json({ scores });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Export leaderboardService for use in quiz routes
export { leaderboardService };

// Export router as default
export default router;

