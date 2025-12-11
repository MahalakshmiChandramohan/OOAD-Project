import axios from 'axios';
import { QuizSession, AnswerResponse, QuizResult, AuthResponse, User, LeaderboardEntry } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// Get token from localStorage
const getToken = () => localStorage.getItem('token');

// Create axios instance with interceptors
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 errors (unauthorized) - but only for authenticated routes
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Only redirect on 401 if we're not on auth pages
    if (error.response?.status === 401) {
      const currentPath = window.location.pathname;
      // Don't redirect if we're already on login/register pages
      if (!currentPath.includes('login') && !currentPath.includes('register')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        // Only redirect if not already on auth page
        if (currentPath !== '/') {
          window.location.href = '/';
        }
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  register: async (username: string, email: string, password: string): Promise<AuthResponse> => {
    const response = await api.post('/auth/register', { username, email, password });
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  login: async (email: string, password: string): Promise<AuthResponse> => {
    const response = await api.post('/auth/login', { email, password });
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser: async (): Promise<User> => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  isAuthenticated: (): boolean => {
    return !!getToken();
  },

  getStoredUser: (): User | null => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },
};

export const quizApi = {
  startQuiz: async (numQuestions: number = 10): Promise<QuizSession> => {
    const response = await api.post('/quiz/start', { numQuestions });
    return response.data;
  },

  submitAnswer: async (
    sessionId: string,
    questionId: string,
    answerIndex: number
  ): Promise<AnswerResponse> => {
    const response = await api.post('/quiz/answer', {
      sessionId,
      questionId,
      answerIndex,
    });
    return response.data;
  },

  getResults: async (sessionId: string): Promise<QuizResult> => {
    const response = await api.get(`/quiz/results/${sessionId}`);
    return response.data;
  },

  getHistory: async (): Promise<{ history: any[] }> => {
    const response = await api.get('/quiz/history');
    return response.data;
  },
};

export const leaderboardApi = {
  getBestScores: async (limit: number = 10): Promise<{ leaderboard: LeaderboardEntry[] }> => {
    const response = await api.get(`/leaderboard/best?limit=${limit}`);
    return response.data;
  },

  getAverageScores: async (limit: number = 10): Promise<{ leaderboard: LeaderboardEntry[] }> => {
    const response = await api.get(`/leaderboard/average?limit=${limit}`);
    return response.data;
  },

  getMyRank: async (sortBy: 'best' | 'average' = 'best'): Promise<{ rank: number; sortBy: string }> => {
    const response = await api.get(`/leaderboard/my-rank?sortBy=${sortBy}`);
    return response.data;
  },

  getMyScores: async (limit: number = 10): Promise<{ scores: any[] }> => {
    const response = await api.get(`/leaderboard/my-scores?limit=${limit}`);
    return response.data;
  },
};

