import { describe, it, expect, vi, afterEach } from 'vitest';
import Storage from './Storage';

describe('Storage utility', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('sets, gets, removes, and clears items in localStorage by default', () => {
    expect(Storage.set('user', { name: 'Alice' })).toBe(true);
    expect(Storage.get('user')).toEqual({ name: 'Alice' });
    expect(sessionStorage.getItem('user')).toBeNull();

    expect(Storage.remove('user')).toBe(true);
    expect(Storage.get('user')).toBeNull();

    Storage.set('a', 1);
    Storage.set('b', 2);
    expect(Storage.clear()).toBe(true);
    expect(Storage.get('a')).toBeNull();
    expect(Storage.get('b')).toBeNull();
  });

  it('stores and retrieves items in sessionStorage when { session: true } is passed', () => {
    expect(Storage.set('currentUser', { username: 'Bob' }, { session: true })).toBe(true);
    expect(Storage.get('currentUser', { session: true })).toEqual({ username: 'Bob' });
    expect(localStorage.getItem('currentUser')).toBeNull();

    expect(Storage.remove('currentUser', { session: true })).toBe(true);
    expect(Storage.get('currentUser', { session: true })).toBeNull();
  });

  it('returns null and logs an error when stored JSON is invalid', () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    localStorage.setItem('corrupt', '{bad json');

    expect(Storage.get('corrupt')).toBeNull();
    expect(errSpy).toHaveBeenCalledWith('Failed to parse stored data');
  });

  it('handles QuotaExceededError gracefully on set and returns false', () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const quotaError = new Error('Quota exceeded');
    quotaError.name = 'QuotaExceededError';
    vi.spyOn(window.Storage.prototype, 'setItem').mockImplementation(() => {
      throw quotaError;
    });

    expect(Storage.set('big', { data: 'x' })).toBe(false);
    expect(errSpy).toHaveBeenCalledWith('Storage quota exceeded');
  });

  it('returns null/false safely for null or empty keys', () => {
    expect(Storage.get(null)).toBeNull();
    expect(Storage.set(null, 'x')).toBe(false);
    expect(Storage.remove('')).toBe(false);
  });
});
