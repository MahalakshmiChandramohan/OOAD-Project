import { Router, Request, Response } from 'express';
import { AdaptiveQuizService } from '../services/adaptiveQuiz';
import { AnswerSubmission } from '../types';
import { authenticate, AuthRequest } from '../middleware/auth';
import { leaderboardService } from './leaderboard';

const router = Router();
const quizService = new AdaptiveQuizService();

// Start a new quiz (requires authentication)
router.post('/start', authenticate, (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { numQuestions } = req.body;
    const userId = req.user.userId;

    const session = quizService.startQuiz(userId, numQuestions || 10);
    
    res.json({
      sessionId: session.id,
      question: session.questions[0],
      totalQuestions: session.questions.length,
      currentQuestion: 1
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Submit an answer (requires authentication)
router.post('/answer', authenticate, (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { sessionId, questionId, answerIndex } = req.body;

    if (!sessionId || questionId === undefined || answerIndex === undefined) {
      return res.status(400).json({ 
        error: 'sessionId, questionId, and answerIndex are required' 
      });
    }

    const session = quizService.getSession(sessionId);
    if (session && session.userId !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const submission: AnswerSubmission = {
      questionId,
      answerIndex: parseInt(answerIndex)
    };

    const result = quizService.submitAnswer(sessionId, submission);

    res.json({
      isCorrect: result.isCorrect,
      nextQuestion: result.nextQuestion,
      isComplete: result.isComplete,
      currentQuestion: result.session.currentQuestionIndex + 1,
      totalQuestions: result.session.questions.length,
      score: result.session.score,
      currentDifficulty: result.session.currentDifficulty
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get session details
router.get('/session/:sessionId', (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;
    const session = quizService.getSession(sessionId);

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    res.json({
      sessionId: session.id,
      userId: session.userId,
      currentQuestionIndex: session.currentQuestionIndex,
      totalQuestions: session.questions.length,
      score: session.score,
      currentDifficulty: session.currentDifficulty,
      startTime: session.startTime,
      endTime: session.endTime
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get quiz results
router.get('/results/:sessionId', authenticate, (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { sessionId } = req.params;
    const session = quizService.getSession(sessionId);

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Verify session belongs to user
    if (session.userId !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (!session.endTime) {
      return res.status(400).json({ error: 'Quiz session is not complete' });
    }

    const duration = (session.endTime.getTime() - session.startTime.getTime()) / 1000;
    const percentage = (session.score / session.questions.length) * 100;

    // Get difficulty progression
    const difficultyProgression = session.questions.map(q => q.difficulty);

    // Save to leaderboard
    leaderboardService.addScore(
      session.userId,
      session.score,
      percentage,
      session.questions.length,
      session.id
    );

    res.json({
      sessionId: session.id,
      totalQuestions: session.questions.length,
      correctAnswers: session.score,
      score: session.score,
      percentage: Math.round(percentage * 100) / 100,
      duration: Math.round(duration),
      difficultyProgression,
      questions: session.questions.map((q, idx) => ({
        question: q,
        userAnswer: session.answers.get(q.id),
        isCorrect: session.answers.get(q.id) === q.correctAnswer
      }))
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get user's quiz history (requires authentication)
router.get('/history', authenticate, (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const sessions = quizService.getUserSessions(req.user.userId);

    const history = sessions
      .filter(s => s.endTime)
      .map(session => {
        const duration = session.endTime 
          ? (session.endTime.getTime() - session.startTime.getTime()) / 1000 
          : 0;
        const percentage = (session.score / session.questions.length) * 100;

        return {
          sessionId: session.id,
          score: session.score,
          totalQuestions: session.questions.length,
          percentage: Math.round(percentage * 100) / 100,
          duration: Math.round(duration),
          completedAt: session.endTime
        };
      })
      .sort((a, b) => 
        (b.completedAt?.getTime() || 0) - (a.completedAt?.getTime() || 0)
      );

    res.json({ history });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

