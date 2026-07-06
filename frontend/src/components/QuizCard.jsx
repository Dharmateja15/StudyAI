import { useState } from "react";

function QuizCard({ quiz, onSubmit }) {

  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [score, setScore] = useState(null);

  if (!quiz || quiz.length === 0) {
    return null;
  }

  const handleOptionChange = (questionIndex, option) => {

    setSelectedAnswers({
      ...selectedAnswers,
      [questionIndex]: option,
    });

  };

  const handleSubmit = () => {

    let correct = 0;

    let incorrectQuestions = [];

    quiz.forEach((question, index) => {

      if (selectedAnswers[index] === question.answer) {

        correct++;

      } else {

        incorrectQuestions.push(question.question);

      }

    });

    setScore(correct);

    if (onSubmit) {

      onSubmit(
        correct,
        quiz.length,
        incorrectQuestions
      );

    }

  };

  return (

    <div
      style={{
        marginTop: "30px",
        padding: "20px",
        border: "1px solid #ccc",
        borderRadius: "10px",
      }}
    >

      <h2>📝 AI Quiz</h2>

      {quiz.map((question, index) => (

        <div
          key={index}
          style={{
            marginBottom: "25px",
          }}
        >

          <h4>
            {index + 1}. {question.question}
          </h4>

          {question.options.map((option, optionIndex) => (

            <div key={optionIndex}>

              <label>

                <input
                  type="radio"
                  name={`question-${index}`}
                  value={option}
                  onChange={() =>
                    handleOptionChange(index, option)
                  }
                />

                {" "}
                {option}

              </label>

            </div>

          ))}

        </div>

      ))}

      <button onClick={handleSubmit}>
        Submit Quiz
      </button>

      {score !== null && (

        <div
          style={{
            marginTop: "20px",
            padding: "15px",
            backgroundColor: "#f5f5f5",
            borderRadius: "8px",
          }}
        >

          <h3>
            🎯 Your Score: {score} / {quiz.length}
          </h3>

          {score === quiz.length && (
            <p>🏆 Perfect Score!</p>
          )}

          {score >= 7 && score < quiz.length && (
            <p>🎉 Great Job!</p>
          )}

          {score >= 5 && score < 7 && (
            <p>👍 Good effort. Keep practicing!</p>
          )}

          {score < 5 && (
            <p>📚 You should revise this topic.</p>
          )}

        </div>

      )}

    </div>

  );

}

export default QuizCard;