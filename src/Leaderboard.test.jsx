import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Leaderboard from './Leaderboard';
import { AuthProvider } from './context/AuthContext';
import Storage from './utils/Storage';

function renderLeaderboard() {
  return render(
    <MemoryRouter initialEntries={['/leaderboard']}>
      <AuthProvider>
        <Leaderboard />
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Leaderboard component', () => {
  it('renders the empty state when no players are stored', () => {
    renderLeaderboard();

    expect(
      screen.getByText('No quiz adventurers logged in this arena footprint yet.')
    ).toBeInTheDocument();
  });

  it('sorts players by level descending, then XP descending', () => {
    Storage.set('leaderboardUsers', [
      { username: 'LowLevel', xp: 90, level: 1 },
      { username: 'MidLowerXp', xp: 20, level: 2 },
      { username: 'TopPlayer', xp: 50, level: 3 },
      { username: 'MidHigherXp', xp: 180, level: 2 },
    ]);

    const { container } = renderLeaderboard();
    const usernames = [...container.querySelectorAll('.player-username')].map(
      (el) => el.textContent
    );

    expect(usernames).toEqual([
      'TopPlayer',
      'MidHigherXp',
      'MidLowerXp',
      'LowLevel',
    ]);
  });
});
