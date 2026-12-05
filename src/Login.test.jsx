import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Login from './Login';
import { AuthProvider } from './context/AuthContext';
import Storage from './utils/Storage';

function renderLogin() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<div data-testid="home-page">Home Dashboard</div>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('Login component', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('creates a new user, stores in sessionStorage and leaderboardUsers, and navigates home', () => {
    renderLogin();

    const input = screen.getByLabelText('Username');
    fireEvent.change(input, { target: { value: '  NewAdventurer  ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Initialize Session' }));

    expect(screen.getByTestId('home-page')).toBeInTheDocument();

    const sessionUser = Storage.get('currentUser', { session: true });
    expect(sessionUser).toMatchObject({ username: 'NewAdventurer', xp: 0, level: 1 });

    const allUsers = Storage.get('leaderboardUsers');
    expect(allUsers).toHaveLength(1);
    expect(allUsers[0].username).toBe('NewAdventurer');
  });

  it('reuses an existing user case-insensitively without overwriting XP/level', () => {
    Storage.set('leaderboardUsers', [
      { username: 'ShadowKnight', xp: 140, level: 3, createdAt: '1/1/2026' },
    ]);

    renderLogin();

    const input = screen.getByLabelText('Username');
    fireEvent.change(input, { target: { value: 'shadowknight' } });
    fireEvent.click(screen.getByRole('button', { name: 'Initialize Session' }));

    expect(screen.getByTestId('home-page')).toBeInTheDocument();

    const sessionUser = Storage.get('currentUser', { session: true });
    expect(sessionUser).toMatchObject({ username: 'ShadowKnight', xp: 140, level: 3 });

    const allUsers = Storage.get('leaderboardUsers');
    expect(allUsers).toHaveLength(1);
  });

  it('rejects empty or whitespace-only usernames', () => {
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

    renderLogin();

    const input = screen.getByLabelText('Username');
    fireEvent.change(input, { target: { value: '   ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Initialize Session' }));

    expect(alertSpy).toHaveBeenCalledWith('Please enter a valid name!');
    expect(Storage.get('currentUser', { session: true })).toBeNull();
    expect(screen.queryByTestId('home-page')).not.toBeInTheDocument();
  });
});
