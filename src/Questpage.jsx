import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Storage from './utils/Storage';
import { useAuth } from './context/authContext';
import { calculateXp, applyXp } from './utils/progress';

const Questpage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, updateUser } = useAuth();

  const questions = useMemo(() => location.state?.questions || [], [location.state]);

  const [selectedOption, setSelectedOption] = useState({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timer, setTimer] = useState(600);
  const [isTimeUp, setIsTimeUp] = useState(false);

  const hasSubmittedRef = useRef(false);
  const handleSubmitRef = useRef(null);

  useEffect(() => {
    if (questions.length === 0) {
      navigate("/quests");
    }
  }, [questions, navigate]);

  const handleSubmit = useCallback(() => {
    if (hasSubmittedRef.current || questions.length === 0) return;
    hasSubmittedRef.current = true;

    let finalScore = 0;
    const timeTaken = ((600 - timer) / 60).toFixed(2);
    const attempted = Object.keys(selectedOption).length;

    questions.forEach((q, index) => {
      if (selectedOption[index] === q.correctAnswer) {
        finalScore += 1;
      }
    });

    const now = new Date();
    const currentResultData = {
      score: finalScore,
      totalQuestions: questions.length,
      questions,
      timeStamp: timeTaken,
      attempted,
      selectedOption,
      category: questions[0]?.category || "General Knowledge",
      difficulty: questions[0]?.difficulty || "medium",
      date: now.toLocaleDateString(),
      completedAt: now.toISOString(),
    };

    const historyKey = currentUser ? `quizHistory_${currentUser.username.toLowerCase()}` : "quizHistory";

    if (currentUser) {
      const existingHistory = Storage.get(historyKey) || [];
      existingHistory.push(currentResultData);
      Storage.set(historyKey, existingHistory);

      const gainedXp = calculateXp(finalScore, currentResultData.difficulty);
      const { xp: totalXp, level } = applyXp(
        { xp: currentUser.xp || 0, level: currentUser.level || 1 },
        gainedXp
      );

      const updatedUser = {
        ...currentUser,
        xp: totalXp,
        level,
      };
      updateUser(updatedUser);

      const allUsers = Storage.get("leaderboardUsers") || [];
      const userIndex = allUsers.findIndex(
        (u) => u.username.toLowerCase() === currentUser.username.toLowerCase()
      );

      if (userIndex !== -1) {
        allUsers[userIndex].xp = totalXp;
        allUsers[userIndex].level = level;
        Storage.set("leaderboardUsers", allUsers);
      }
    } else {
      const defaultHistory = Storage.get("quizHistory") || [];
      defaultHistory.push(currentResultData);
      Storage.set("quizHistory", defaultHistory);
    }

    const fallbackKey = currentUser
      ? `latestResult_${currentUser.username.toLowerCase()}`
      : "latestQuizResult";
    Storage.set(fallbackKey, currentResultData);

    navigate("/quests/questpage/results", {
      state: currentResultData,
    });
  }, [questions, timer, selectedOption, currentUser, updateUser, navigate]);

  useEffect(() => {
    handleSubmitRef.current = handleSubmit;
  }, [handleSubmit]);

  useEffect(() => {
    if (questions.length === 0) return;

    const timeInterval = setInterval(() => {
      setTimer((prevTime) => {
        if (prevTime <= 1) {
          clearInterval(timeInterval);
          setIsTimeUp(true);
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);
    return () => clearInterval(timeInterval);
  }, [questions.length]);

  useEffect(() => {
    if (!isTimeUp) return;

    const timeoutId = setTimeout(() => {
      handleSubmitRef.current?.();
    }, 800);
    return () => clearTimeout(timeoutId);
  }, [isTimeUp]);

  if (questions.length === 0) {
    return <p style={{ textAlign: "center", marginTop: "50px" }}>Loading Quest...</p>;
  }

  const currentQ = questions[currentIndex];

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleOptionClick = (option) => {
    if (isTimeUp) return;
    setSelectedOption({ ...selectedOption, [currentIndex]: option });
  };

  const formatGlobalTime = (totalSeconds) => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    const paddedMinutes = minutes < 10 ? `0${minutes}` : minutes;
    const paddedSeconds = seconds < 10 ? `0${seconds}` : seconds;

    return `${paddedMinutes}:${paddedSeconds}`;
  };

  return (
    <>
      <main className="quest-game-container">
        {isTimeUp && (
          <p className="quest-status-banner" role="alert">
            Time&apos;s up! Submitting your quest answers...
          </p>
        )}

        <div className="quest-progress">
          <div className="container-2">
            <div className="quest-game-category">{currentQ.category}</div>

            <div className="quest-timer-badge">
              <span className="timer-icon">&#9201;</span>
              <span className="timer-countdown">{formatGlobalTime(timer)}</span>
            </div>
          </div>
          <div className="quest-progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
            ></div>
          </div>
          <div className="quest-progress-value">
            Quest Progress: {currentIndex + 1}/{questions.length}
          </div>
        </div>

        <div className="question-box">
          <div className="qsn-container">
            <div className="question-icon"> @ </div>
            <h2 className="question">{currentQ.question}</h2>
          </div>

          <div className="options-flex">
            {currentQ.options.map((option, index) => (
              <button
                key={index}
                type="button"
                disabled={isTimeUp}
                className={`option-btn ${(selectedOption[currentIndex] === option) ? "active-1" : ""}`}
                onClick={() => handleOptionClick(option)}
              >
                <div className="answer-icon"> {String.fromCharCode(65 + index)} </div>
                <div className="button-content">
                  {option}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="container-3">
          <button
            type="button"
            disabled={isTimeUp}
            className="prev-question"
            onClick={handlePrev}
          >
            <span className="arrow-symbol">&laquo;</span>
            Prev
          </button>
          <button
            type="button"
            disabled={isTimeUp}
            className="next-question"
            onClick={handleNext}
          >
            Next
            <span className="arrow-symbol">&raquo;</span>
          </button>
        </div>

        <button
          type="button"
          disabled={isTimeUp}
          className="submit-button"
          onClick={handleSubmit}
        >
          Submit Quest
        </button>
      </main>
    </>
  );
};

export default Questpage;
