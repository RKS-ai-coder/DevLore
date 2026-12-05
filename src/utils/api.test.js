import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import fetchQuestions from './api';

describe('fetchQuestions', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('decodes HTML entities and preserves all options when shuffling', async () => {
    const mockResults = [
      {
        category: 'Science &amp; Nature',
        difficulty: 'medium',
        question: 'What is &quot;Water&quot;&#039;s formula?',
        correct_answer: 'H2O &amp; pure',
        incorrect_answers: ['CO2', 'O2 &lt;gas&gt;', 'NaCl'],
      },
    ];

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ response_code: 0, results: mockResults }),
      })
    );

    const questions = await fetchQuestions('17', 'medium', 1);

    expect(questions).toHaveLength(1);
    expect(questions[0].category).toBe('Science & Nature');
    expect(questions[0].question).toBe('What is "Water"\'s formula?');
    expect(questions[0].correctAnswer).toBe('H2O & pure');
    expect(questions[0].difficulty).toBe('medium');
    expect(questions[0].options).toHaveLength(4);
    expect(new Set(questions[0].options)).toEqual(
      new Set(['H2O & pure', 'CO2', 'O2 <gas>', 'NaCl'])
    );
  });

  it('throws on response_code 1 (no results) and response_code 2 (invalid parameter)', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValueOnce({
        ok: true,
        json: async () => ({ response_code: 1, results: [] }),
      }).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ response_code: 2, results: [] }),
      })
    );

    await expect(fetchQuestions('9', 'hard')).rejects.toThrow(
      'No questions found for this combination. Try a lower difficulty.'
    );
    await expect(fetchQuestions('999', 'hard')).rejects.toThrow('Invalid request parameters.');
  });

  it('automatically retries once after 5s on response_code 5 and succeeds if retry returns 0', async () => {
    vi.useFakeTimers();

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ response_code: 5, results: [] }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          response_code: 0,
          results: [
            {
              category: 'General Knowledge',
              difficulty: 'easy',
              question: 'Retry question?',
              correct_answer: 'Yes',
              incorrect_answers: ['No', 'Maybe', 'Never'],
            },
          ],
        }),
      });

    vi.stubGlobal('fetch', fetchMock);

    const promise = fetchQuestions('9', 'easy');
    await vi.advanceTimersByTimeAsync(5000);
    const questions = await promise;

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(questions[0].question).toBe('Retry question?');
  });

  it('throws rate-limit error if retry after 5s still returns response_code 5', async () => {
    vi.useFakeTimers();

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ response_code: 5, results: [] }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const promise = fetchQuestions('9', 'easy');
    const assertion = expect(promise).rejects.toThrow(
      'Too many requests. Please wait a few seconds and click Retry.'
    );
    await vi.advanceTimersByTimeAsync(5000);
    await assertion;
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('throws on HTTP non-ok responses and network failures', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValueOnce({
        ok: false,
        status: 503,
      }).mockRejectedValueOnce(new Error('Network down'))
    );

    await expect(fetchQuestions('9', 'easy')).rejects.toThrow(
      'Network response was not ok (Status: 503)'
    );
    await expect(fetchQuestions('9', 'easy')).rejects.toThrow('Network down');
  });
});
