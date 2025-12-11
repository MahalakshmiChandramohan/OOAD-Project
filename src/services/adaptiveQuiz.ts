import { Question, Difficulty, QuizSession, AnswerSubmission } from '../types';
import { questions } from '../data/questions';

export class AdaptiveQuizService {
  private sessions: Map<string, QuizSession> = new Map();

  /**
   * Get questions filtered by difficulty
   */
  private getQuestionsByDifficulty(difficulty: Difficulty): Question[] {
    return questions.filter(q => q.difficulty === difficulty);
  }

  /**
   * Determine next difficulty based on performance
   */
  private getNextDifficulty(
    currentDifficulty: Difficulty,
    isCorrect: boolean,
    consecutiveCorrect: number
  ): Difficulty {
    if (isCorrect) {
      if (consecutiveCorrect >= 2) {
        // Two correct in a row -> move up
        switch (currentDifficulty) {
          case Difficulty.EASY:
            return Difficulty.MEDIUM;
          case Difficulty.MEDIUM:
            return Difficulty.HARD;
          case Difficulty.HARD:
            return Difficulty.HARD; // Already at max
        }
      }
      return currentDifficulty; // Stay at same level
    } else {
      // Incorrect answer -> move down
      switch (currentDifficulty) {
        case Difficulty.HARD:
          return Difficulty.MEDIUM;
        case Difficulty.MEDIUM:
          return Difficulty.EASY;
        case Difficulty.EASY:
          return Difficulty.EASY; // Already at min
      }
    }
  }

  /**
   * Start a new quiz session
   */
  startQuiz(userId: string, numQuestions: number = 10): QuizSession {
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Start with medium difficulty
    const initialDifficulty = Difficulty.MEDIUM;
    const availableQuestions = this.getQuestionsByDifficulty(initialDifficulty);
    
    // Select random questions from initial difficulty
    const selectedQuestions: Question[] = [];
    const shuffled = [...availableQuestions].sort(() => Math.random() - 0.5);
    
    for (let i = 0; i < Math.min(numQuestions, shuffled.length); i++) {
      selectedQuestions.push(shuffled[i]);
    }

    // Fill remaining slots with questions from other difficulties if needed
    if (selectedQuestions.length < numQuestions) {
      const allQuestions = [...questions].sort(() => Math.random() - 0.5);
      for (const q of allQuestions) {
        if (!selectedQuestions.find(sq => sq.id === q.id) && selectedQuestions.length < numQuestions) {
          selectedQuestions.push(q);
        }
      }
    }

    const session: QuizSession = {
      id: sessionId,
      userId,
      questions: selectedQuestions,
      currentQuestionIndex: 0,
      answers: new Map(),
      currentDifficulty: initialDifficulty,
      score: 0,
      startTime: new Date()
    };

    this.sessions.set(sessionId, session);
    return session;
  }

  /**
   * Submit an answer and get next question
   */
  submitAnswer(sessionId: string, submission: AnswerSubmission): {
    isCorrect: boolean;
    nextQuestion?: Question;
    isComplete: boolean;
    session: QuizSession;
  } {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    const currentQuestion = session.questions[session.currentQuestionIndex];
    const isCorrect = submission.answerIndex === currentQuestion.correctAnswer;

    // Store answer
    session.answers.set(submission.questionId, submission.answerIndex);

    // Update score
    if (isCorrect) {
      session.score++;
    }

    // Calculate consecutive correct answers
    let consecutiveCorrect = 0;
    for (let i = session.currentQuestionIndex - 1; i >= 0; i--) {
      const prevQuestion = session.questions[i];
      const prevAnswer = session.answers.get(prevQuestion.id);
      if (prevAnswer === prevQuestion.correctAnswer) {
        consecutiveCorrect++;
      } else {
        break;
      }
    }
    if (isCorrect) {
      consecutiveCorrect++;
    }

    // Determine next difficulty
    const nextDifficulty = this.getNextDifficulty(
      session.currentDifficulty,
      isCorrect,
      consecutiveCorrect
    );

    // Move to next question
    session.currentQuestionIndex++;

    // If not complete, potentially replace next question with appropriate difficulty
    if (session.currentQuestionIndex < session.questions.length) {
      const nextQuestion = session.questions[session.currentQuestionIndex];
      
      // If difficulty changed, try to find a better question
      if (nextDifficulty !== session.currentDifficulty) {
        const betterQuestions = this.getQuestionsByDifficulty(nextDifficulty)
          .filter(q => !session.questions.slice(0, session.currentQuestionIndex).find(sq => sq.id === q.id));
        
        if (betterQuestions.length > 0) {
          const randomBetter = betterQuestions[Math.floor(Math.random() * betterQuestions.length)];
          session.questions[session.currentQuestionIndex] = randomBetter;
        }
      }
      
      session.currentDifficulty = nextDifficulty;
    }

    const isComplete = session.currentQuestionIndex >= session.questions.length;
    
    if (isComplete) {
      session.endTime = new Date();
    }

    return {
      isCorrect,
      nextQuestion: isComplete ? undefined : session.questions[session.currentQuestionIndex],
      isComplete,
      session
    };
  }

  /**
   * Get current session
   */
  getSession(sessionId: string): QuizSession | undefined {
    return this.sessions.get(sessionId);
  }

  /**
   * Get all sessions for a user
   */
  getUserSessions(userId: string): QuizSession[] {
    return Array.from(this.sessions.values()).filter(s => s.userId === userId);
  }
}

