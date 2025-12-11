import { Question, Difficulty } from '../types';

export const questions: Question[] = [
  // Easy questions
  {
    id: '1',
    text: 'What is 2 + 2?',
    options: ['3', '4', '5', '6'],
    correctAnswer: 1,
    difficulty: Difficulty.EASY,
    category: 'Math',
    explanation: 'Basic addition: 2 + 2 = 4'
  },
  {
    id: '2',
    text: 'What is the capital of France?',
    options: ['London', 'Berlin', 'Paris', 'Madrid'],
    correctAnswer: 2,
    difficulty: Difficulty.EASY,
    category: 'Geography',
    explanation: 'Paris is the capital and largest city of France'
  },
  {
    id: '3',
    text: 'Which planet is closest to the Sun?',
    options: ['Venus', 'Earth', 'Mercury', 'Mars'],
    correctAnswer: 2,
    difficulty: Difficulty.EASY,
    category: 'Science',
    explanation: 'Mercury is the closest planet to the Sun in our solar system'
  },
  {
    id: '4',
    text: 'What is 5 × 3?',
    options: ['10', '15', '20', '25'],
    correctAnswer: 1,
    difficulty: Difficulty.EASY,
    category: 'Math',
    explanation: '5 multiplied by 3 equals 15'
  },
  {
    id: '5',
    text: 'How many continents are there?',
    options: ['5', '6', '7', '8'],
    correctAnswer: 2,
    difficulty: Difficulty.EASY,
    category: 'Geography',
    explanation: 'There are 7 continents: Asia, Africa, North America, South America, Antarctica, Europe, and Australia'
  },
  
  // Medium questions
  {
    id: '6',
    text: 'What is the square root of 144?',
    options: ['10', '11', '12', '13'],
    correctAnswer: 2,
    difficulty: Difficulty.MEDIUM,
    category: 'Math',
    explanation: '12 × 12 = 144, so the square root of 144 is 12'
  },
  {
    id: '7',
    text: 'Which gas makes up the majority of Earth\'s atmosphere?',
    options: ['Oxygen', 'Carbon Dioxide', 'Nitrogen', 'Argon'],
    correctAnswer: 2,
    difficulty: Difficulty.MEDIUM,
    category: 'Science',
    explanation: 'Nitrogen makes up approximately 78% of Earth\'s atmosphere'
  },
  {
    id: '8',
    text: 'What is the chemical symbol for gold?',
    options: ['Go', 'Gd', 'Au', 'Ag'],
    correctAnswer: 2,
    difficulty: Difficulty.MEDIUM,
    category: 'Science',
    explanation: 'Au comes from the Latin word "aurum" meaning gold'
  },
  {
    id: '9',
    text: 'Who wrote "Romeo and Juliet"?',
    options: ['Charles Dickens', 'William Shakespeare', 'Jane Austen', 'Mark Twain'],
    correctAnswer: 1,
    difficulty: Difficulty.MEDIUM,
    category: 'Literature',
    explanation: 'William Shakespeare wrote the famous tragedy "Romeo and Juliet"'
  },
  {
    id: '10',
    text: 'What is 15% of 200?',
    options: ['20', '30', '40', '50'],
    correctAnswer: 1,
    difficulty: Difficulty.MEDIUM,
    category: 'Math',
    explanation: '15% of 200 = 0.15 × 200 = 30'
  },
  
  // Hard questions
  {
    id: '11',
    text: 'What is the derivative of x²?',
    options: ['x', '2x', 'x²', '2x²'],
    correctAnswer: 1,
    difficulty: Difficulty.HARD,
    category: 'Math',
    explanation: 'The derivative of x² is 2x using the power rule'
  },
  {
    id: '12',
    text: 'Which programming paradigm does JavaScript primarily support?',
    options: ['Only Object-Oriented', 'Only Functional', 'Multi-paradigm', 'Only Procedural'],
    correctAnswer: 2,
    difficulty: Difficulty.HARD,
    category: 'Programming',
    explanation: 'JavaScript is a multi-paradigm language supporting object-oriented, functional, and procedural programming'
  },
  {
    id: '13',
    text: 'What is the time complexity of binary search?',
    options: ['O(n)', 'O(log n)', 'O(n log n)', 'O(n²)'],
    correctAnswer: 1,
    difficulty: Difficulty.HARD,
    category: 'Programming',
    explanation: 'Binary search has O(log n) time complexity because it halves the search space in each iteration'
  },
  {
    id: '14',
    text: 'What is the speed of light in vacuum (approximately)?',
    options: ['300,000 km/s', '150,000 km/s', '450,000 km/s', '600,000 km/s'],
    correctAnswer: 0,
    difficulty: Difficulty.HARD,
    category: 'Science',
    explanation: 'The speed of light in vacuum is approximately 299,792,458 m/s, or about 300,000 km/s'
  },
  {
    id: '15',
    text: 'What does HTTP stand for?',
    options: ['HyperText Transfer Protocol', 'High Transfer Text Protocol', 'HyperText Transmission Protocol', 'HyperTransfer Text Protocol'],
    correctAnswer: 0,
    difficulty: Difficulty.HARD,
    category: 'Technology',
    explanation: 'HTTP stands for HyperText Transfer Protocol, the foundation of data communication on the web'
  }
];

