import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './QuizPage.css';

function QuizPage() {
  const { quizId } = useParams();
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchQuizData = async () => {
      try {
        let quizStartTime = localStorage.getItem('quizStartTime');
        if (!quizStartTime) {
          // If no start time, set the current time and store it
          quizStartTime = new Date().toISOString();
          localStorage.setItem('quizStartTime', quizStartTime);
        }

        const quizResponse = await fetch(`http://localhost:3000/quiz/details/${quizId}`);
        if (!quizResponse.ok) throw new Error('Failed to fetch quiz details');
        const quizData = await quizResponse.json();
        setQuiz(quizData[0]);

        const userResponse = await fetch(`http://localhost:3000/user/`, {
          method: "GET",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        });
        if (!userResponse.ok) throw new Error('Failed to fetch user data');
        const userData = await userResponse.json();

        const questionResponse = await fetch(`http://localhost:3000/quiz/${quizId}/questions-list`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          }
        });
        if (!questionResponse.ok) throw new Error('Failed to fetch questions');
        const questionsData = await questionResponse.json();
        setQuestions(questionsData);

      } catch (error) {
        console.error(error);
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchQuizData();
  }, [quizId]);

  const handleQuestionClick = (questionId) => {
    navigate(`/question/${questionId}`);
  };

  if (loading) {
    return <div>Loading quiz data, please wait...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  return (
    <div className='main-div'>
      <div className='description-div'>
        <h1>{quiz.Title}</h1>
      </div>
      <div className='question-list'>
        {questions.map((question, index) => (
          <div 
            key={question.ID} 
            className={index % 2 === 0 ? 'list-item-even' : 'list-item-odd'}
            onClick={() => handleQuestionClick(question.ID)}
          >
            <div className='quiz-page-title'>{`${index + 1}. ${question.Title}`}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default QuizPage;
