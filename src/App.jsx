import { useEffect, useState } from 'react';
import { Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js';
import './App.css';

ChartJS.register(ArcElement, Tooltip, Legend);

function App() {
  const [quiz, setQuiz] = useState([]);
  const [index, setIndex] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [selectedOption, setSelectedOption] = useState('');
  const [score, setScore] = useState(0);
  const [shuffledOptions, setShuffledOptions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(30);

  useEffect(() => {
    getDataFromAPI();
  }, []);

  useEffect(() => {
    if (quiz.length > 0) {
      shuffleOptions();
    }
  }, [quiz, index]);

  useEffect(() => {
    if (!isFinished) {
      setTimeLeft(30); // reset timer to full on each question
      const timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            nextQuestion();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [index, isFinished]);

  function getDataFromAPI() {
    fetch('https://the-trivia-api.com/v2/questions')
      .then(res => res.json())
      .then(data => setQuiz(data))
      .catch(err => console.log(err));
  }

  function shuffleOptions() {
    const options = [...quiz[index].incorrectAnswers, quiz[index].correctAnswer].sort(
      () => Math.random() - 0.5
    );
    setShuffledOptions(options);
    setSelectedOption(answers[index] || '');
  }

  function handleOptionChange(e) {
    setSelectedOption(e.target.value);
  }

  function nextQuestion() {
    setAnswers(prev => ({ ...prev, [index]: selectedOption }));

    if (selectedOption === quiz[index].correctAnswer) {
      setScore(prev => prev + 1);
    }

    if (index < quiz.length - 1) {
      setIndex(index + 1);
    } else {
      setIsFinished(true);
    }
  }

  function previousQuestion(i) {
    if (i >= 0 && answers[i] !== undefined) setIndex(i);
  }

  function clearAnswer() {
    setSelectedOption('');
    setAnswers(prev => ({ ...prev, [index]: '' }));
  }

  function restartQuiz() {
    setIndex(0);
    setIsFinished(false);
    setScore(0);
    setAnswers({});
    shuffleOptions();
  }

  if (!quiz.length) return <h1 className="loading">Loading...</h1>;

  const pieData = {
    labels: ['Correct', 'Wrong'],
    datasets: [
      {
        label: 'Score',
        data: [score, quiz.length - score],
        backgroundColor: ['#0d6efd', '#adb5bd'],
        borderWidth: 1,
      },
    ],
  };

  return (
    <div className="quiz-container">
      <h1 className="title">Quiz App using React JS</h1>

      {isFinished ? (
        <div className="result-card">
          <h2>🎉 Quiz Finished 🎉</h2>
          <p>Your Score: {score} / {quiz.length}</p>

          {/* Pie Chart */}
          <div style={{ maxWidth: '300px', margin: '20px auto' }}>
            <Pie data={pieData} />
          </div>

          <button className="btn" onClick={restartQuiz}>Restart Quiz</button>
        </div>
      ) : (
        <div className="question-card">
          <h2 className="question">Q{index + 1}. {quiz[index].question.text}</h2>

          <div className="timer">
            <div className="timer-bar" style={{ width: `${(timeLeft / 30) * 100}%` }}></div>
            <span>{timeLeft}s</span>
          </div>

          <div className="options">
            {shuffledOptions.map((option, i) => (
              <label key={i} className={`option ${selectedOption === option ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="option"
                  value={option}
                  checked={selectedOption === option}
                  onChange={handleOptionChange}
                />
                {option}
              </label>
            ))}
          </div>

          <div className="buttons">
            <button className="btn" onClick={() => previousQuestion(index - 1)} disabled={index === 0}>Previous</button>
            <button className="btn" onClick={clearAnswer}>Clear</button>
            <button className="btn" onClick={nextQuestion} disabled={!selectedOption}>
              {index === quiz.length - 1 ? 'Finish' : 'Next'}
            </button>
          </div>

          <div className="submitted-questions">
            {quiz.map((_, i) => (
              <button
                key={i}
                className={`submitted-btn ${answers[i] ? 'answered' : ''}`}
                onClick={() => previousQuestion(i)}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
