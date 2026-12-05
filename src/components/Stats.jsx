import { useMemo } from 'react';
import Storage from '../utils/Storage';
import { useAuth } from '../context/authContext';
import category from '../assets/category.webp';
import average from '../assets/average.webp';
import quest from '../assets/quest.webp';

const Stats = () => {
  const { currentUser } = useAuth();

  const playerInfo = {
    level: currentUser?.level || 1,
    xp: currentUser?.xp || 0
  };

  const stats = useMemo(() => {
    const historyKey = currentUser ? `quizHistory_${currentUser.username.toLowerCase()}` : null;
    const history = Storage.get(historyKey) || [];

    if (history.length > 0) {
      const questsCompleted = history.length;

      const totalScoreSum = history.reduce((acc, curr) => acc + curr.score, 0);
      const averageScore = ((totalScoreSum / 10) * 10).toFixed(1);

      const difficultyWeights = { hard: 3, medium: 2, easy: 1 };
      const sortedQuizzes = [...history].sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        const weightA = difficultyWeights[a.difficulty?.toLowerCase()] || 0;
        const weightB = difficultyWeights[b.difficulty?.toLowerCase()] || 0;
        if (weightB !== weightA) return weightB - weightA;
        const timeA = new Date(a.completedAt || a.date).getTime() || 0;
        const timeB = new Date(b.completedAt || b.date).getTime() || 0;
        return timeB - timeA;
      });
      const bestCategory = sortedQuizzes[0]?.category || 'None';

      return {
        questsCompleted,
        averageScore,
        bestCategory
      };
    }

    return {
      questsCompleted: 0,
      averageScore: '0.0',
      bestCategory: 'None'
    };
  }, [currentUser]);

  return (
    <div className="stats-container">
      <h1 className="stats-main-heading">
        Your Stats
      </h1>

      <div className="player-info">
        <p>Level: {playerInfo.level}</p>
        <p>XP: {playerInfo.xp}</p>
      </div>

      <div className="stats-flex">
        <div className="stats-card">
          <div className="stat-header">
            <div className="stat-icon i1"><img src={quest} alt="Quest Icon" className="stat-img-asset" width={24} height={24} loading="lazy" /></div>
            <h2>Quests Completed</h2>
          </div>
          <p>{stats.questsCompleted}</p>
        </div>

        <div className="stats-card">
          <div className="stat-header">
            <div className="stat-icon i2"><img src={average} alt="Average Icon" className="stat-img-asset" width={24} height={24} loading="lazy" /></div>
            <h2>Average Score</h2>
          </div>
          <p>{stats.averageScore}/10</p>
        </div>

        <div className="stats-card">
          <div className="stat-header">
            <div className="stat-icon i3"><img src={category} alt="Category Icon" className="stat-img-asset" width={24} height={24} loading="lazy" /></div>
            <h2>Best Category</h2>
          </div>
          <p>{stats.bestCategory}</p>
        </div>

      </div>
    </div>
  );
};

export default Stats;
