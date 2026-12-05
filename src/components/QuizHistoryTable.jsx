import { useMemo } from 'react';
import Storage from '../utils/Storage';
import { useAuth } from '../context/authContext';

function QuizHistoryTable() {
  const { currentUser } = useAuth();

  const bestQuizzes = useMemo(() => {
    const historyKey = currentUser ? `quizHistory_${currentUser.username.toLowerCase()}` : null;
    const rawHistory = Storage.get(historyKey) || [];
    const difficultyWeights = { hard: 3, medium: 2, easy: 1 };

    const sortedData = [...rawHistory].sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;

      const weightA = difficultyWeights[a.difficulty?.toLowerCase()] || 0;
      const weightB = difficultyWeights[b.difficulty?.toLowerCase()] || 0;
      if (weightB !== weightA) return weightB - weightA;

      const timeA = new Date(a.completedAt || a.date).getTime() || 0;
      const timeB = new Date(b.completedAt || b.date).getTime() || 0;
      return timeB - timeA;
    });

    return sortedData.slice(0, 5);
  }, [currentUser]);

  if (bestQuizzes.length === 0) {
    return null;
  }

  return (
    <div className="history-table">
      <div className="table-header">
        <h3>Top 5 Performance History</h3>
      </div>
      <div className="table-container">
        <table className="quiz-history-table">
          <thead>
            <tr>
              <th>Category</th>
              <th>Difficulty</th>
              <th>Score</th>
              <th>Accuracy</th>
              <th>Time Stamp</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {bestQuizzes.map((quiz, index) => {
              const accuracy = quiz.totalQuestions > 0 ? Math.round((quiz.score / quiz.totalQuestions) * 100) : 0;
              return (
                <tr key={quiz.id || index}>
                  <td className="category-col" data-label="Category"><strong>{quiz.category}</strong></td>
                  <td data-label="Difficulty">
                    <span className={`diff-badge ${quiz.difficulty.toLowerCase()}`}>
                      {quiz.difficulty}
                    </span>
                  </td>
                  <td className="score-col" data-label="Score">{quiz.score}/{quiz.totalQuestions || 10}</td>
                  <td data-label="Accuracy">
                    <div className="accuracy-bar">
                      <span className="accuracy-text">{accuracy}%</span>
                    </div>
                  </td>
                  <td data-label="Time Stamp">{quiz.timeStamp} mins</td>
                  <td className="date-col" data-label="Date">{quiz.date}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default QuizHistoryTable;
