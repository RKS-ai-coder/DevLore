import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import Questpage from './Questpage';
import { AuthProvider } from './context/AuthContext';
import Storage from './utils/Storage';

const SAMPLE_QUESTIONS = [
  {
    id: 'q1',
    category: 'Computer Science',
    difficulty: 'medium',
    question: 'What does HTTP stand for?',
    correctAnswer: 'HyperText Transfer Protocol',
    options: [
      'HyperText Transfer Protocol',
      'High Text Transport Process',
      'Hyperlink Terminal Tool',
      'Host Transfer Text Protocol',
    ],
  },
  {
    id: 'q2',
    category: 'Computer Science',
    difficulty: 'medium',
    question: 'Which data structure uses LIFO?',
    correctAnswer: 'Stack',
    options: ['Queue', 'Stack', 'Heap', 'Graph'],
  },
  {
    id: 'q3',
    category: 'Computer Science',
    difficulty: 'medium',
    question: 'What is the base of binary?',
    correctAnswer: '2',
    options: ['8', '10', '2', '16'],
  },
];

function ResultsProbe() {
  const { state } = useLocation();
  return (
    <div data-testid="results-probe">
      <span data-testid="result-score">{state?.score}</span>
      <span data-testid="result-attempted">{state?.attempted}</span>
      <span data-testid="result-total">{state?.totalQuestions}</span>
    </div>
  );
}

function renderQuestpage(questions = SAMPLE_QUESTIONS) {
  return render(
    <MemoryRouter
      initialEntries={[{ pathname: '/quests/questpage', state: { questions } }]}
    >
      <AuthProvider>
        <Routes>
          <Route path="/quests" element={<div data-testid="quests-redirect">Quests</div>} />
          <Route path="/quests/questpage" element={<Questpage />} />
          <Route path="/quests/questpage/results" element={<ResultsProbe />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Questpage component', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('supports selecting options, Prev/Next navigation, and computes the right score on submit', () => {
    const user = { username: 'Quizzer', xp: 0, level: 1, createdAt: '12/5/2026' };
    Storage.set('currentUser', user, { session: true });
    Storage.set('leaderboardUsers', [user]);

    renderQuestpage();

    expect(screen.getByText('What does HTTP stand for?')).toBeInTheDocument();
    expect(screen.getByText('Quest Progress: 1/3')).toBeInTheDocument();

    // Select correct answer for Q1
    const q1Opt = screen.getByRole('button', { name: /HyperText Transfer Protocol/i });
    fireEvent.click(q1Opt);
    expect(q1Opt).toHaveClass('active-1');

    // Navigate to Q2 and select correct answer
    fireEvent.click(screen.getByRole('button', { name: /Next/i }));
    expect(screen.getByText('Which data structure uses LIFO?')).toBeInTheDocument();
    expect(screen.getByText('Quest Progress: 2/3')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Stack/i }));

    // Navigate back with Prev and verify selection persisted
    fireEvent.click(screen.getByRole('button', { name: /Prev/i }));
    expect(screen.getByText('What does HTTP stand for?')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /HyperText Transfer Protocol/i })
    ).toHaveClass('active-1');

    // Submit with 2/3 correct (medium -> 2 * 10 * 2 = 40 XP)
    fireEvent.click(screen.getByRole('button', { name: 'Submit Quest' }));

    expect(screen.getByTestId('results-probe')).toBeInTheDocument();
    expect(screen.getByTestId('result-score')).toHaveTextContent('2');
    expect(screen.getByTestId('result-attempted')).toHaveTextContent('2');
    expect(screen.getByTestId('result-total')).toHaveTextContent('3');

    const updatedUser = Storage.get('currentUser', { session: true });
    expect(updatedUser).toMatchObject({ username: 'Quizzer', xp: 40, level: 1 });

    const history = Storage.get('quizHistory_quizzer');
    expect(history).toHaveLength(1);
    expect(history[0].completedAt).toBeTruthy();
  });

  it('auto-submits with latest user selections when timer reaches 00:00', () => {
    vi.useFakeTimers();

    const user = { username: 'TimerTester', xp: 0, level: 1, createdAt: '12/5/2026' };
    Storage.set('currentUser', user, { session: true });
    Storage.set('leaderboardUsers', [user]);

    renderQuestpage();

    // Select 1 correct on Q1, 1 wrong on Q2
    fireEvent.click(screen.getByRole('button', { name: /HyperText Transfer Protocol/i }));
    fireEvent.click(screen.getByRole('button', { name: /Next/i }));
    fireEvent.click(screen.getByRole('button', { name: /Queue/i }));

    // Fast-forward full 600s countdown to 00:00
    act(() => {
      vi.advanceTimersByTime(600 * 1000);
    });

    expect(screen.getByRole('alert')).toHaveTextContent(
      "Time's up! Submitting your quest answers..."
    );

    // Fast-forward 800ms inline banner delay to trigger auto-submit
    act(() => {
      vi.advanceTimersByTime(800);
    });

    expect(screen.getByTestId('results-probe')).toBeInTheDocument();
    expect(screen.getByTestId('result-score')).toHaveTextContent('1');
    expect(screen.getByTestId('result-attempted')).toHaveTextContent('2');
  });
});
