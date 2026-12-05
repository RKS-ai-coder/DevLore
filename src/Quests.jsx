import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Nav from "./components/Nav";
import QuestCategory from "./components/QuestCategory";
import QuestLevel from "./components/QuestLevel";
import QuestSummary from "./components/QuestSummary";
import fetchQuestions from "./utils/api";

const Quests = () => {
  const navigate = useNavigate();
  const [category, setCategory] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [error, setError] = useState("");
  const [canRetry, setCanRetry] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleCategorySelect = (id) => {
    setCategory(id);
    setError("");
    setCanRetry(false);
  };

  const handleDifficultySelect = (id) => {
    setDifficulty(id);
    setError("");
    setCanRetry(false);
  };

  const handleBeginQuest = async () => {
    if (isLoading) return;

    if (!category || !difficulty) {
      setError("Please select a category and intensity first!");
      setCanRetry(false);
      return;
    }

    setError("");
    setCanRetry(false);
    setIsLoading(true);

    try {
      const difficultyMap = { Relaxed: "easy", Focused: "medium", Elite: "hard" };
      const apiDifficulty = difficultyMap[difficulty];

      const questions = await fetchQuestions(category, apiDifficulty);

      navigate("/quests/questpage", { state: { questions } });
    } catch (err) {
      setError(err.message || "Failed to load quest questions. Please try again.");
      setCanRetry(true);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Nav />
      <main className="quests-content">
        <div className="quest-content-header">
          <h1>Select Your Next Quest</h1>
          <p>
            Tailor your learning journey. Choose a focus area and set your intensity to maximize your growth within the academy.
          </p>
        </div>
        <QuestCategory
          onSelect={handleCategorySelect}
        />
        {error && (
          <div className="quest-error-banner" role="alert">
            <span>{error}</span>
            {canRetry && (
              <button
                type="button"
                className="retry-quest-btn"
                onClick={handleBeginQuest}
                disabled={isLoading}
              >
                {isLoading ? "Retrying..." : "Retry"}
              </button>
            )}
          </div>
        )}
        <div className="quest-container">
          <div className="quest-left-column">
            <div className="quest-instructions">
              <h2 className="quest-instructions-heading">Instructions</h2>
              <p>Step 1: Choose a category above.</p>
              <p>Step 2: Pick an intensity level below, then click Begin Quest to start your quiz.</p>
            </div>
            <QuestLevel
              onSelect={handleDifficultySelect}
            />
          </div>
          <QuestSummary
            Category={category}
            Level={difficulty}
            onSelect={handleBeginQuest}
            isLoading={isLoading}
          />
        </div>
      </main>
    </>
  );
};

export default Quests;
