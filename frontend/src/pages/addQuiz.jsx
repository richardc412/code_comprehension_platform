import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './addQuiz.css';

function AddQuiz() {
  const [classroomID, setClassroomID] = useState('');
  const [title, setTitle] = useState('');
  const [availableQuestions, setAvailableQuestions] = useState([]);
  const [selectedQuestions, setSelectedQuestions] = useState([]);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const response = await fetch('http://localhost:3000/questionHeader', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });
        const data = await response.json();
        setAvailableQuestions(data);
      } catch (error) {
        console.log(error);
      }
    }
    fetchQuestions();
  }, []);

  const addQuestionToQuiz = (questionID) => {
    const addedQuestion = availableQuestions.find(q => q.ID === questionID);
    setAvailableQuestions(prev => prev.filter(question => question.ID !== questionID));
    setSelectedQuestions(prev => [...prev, addedQuestion]);
  };

  const removeQuestionFromQuiz = (questionID) => {
    const removedQuestion = selectedQuestions.find(q => q.ID === questionID);
    setSelectedQuestions(prev => prev.filter(question => question.ID !== questionID));
    setAvailableQuestions(prev => [...prev, removedQuestion]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // First, create the quiz
      const response = await fetch(`http://localhost:3000/quiz/classroom/${classroomID}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title, question: selectedQuestions[0].ID }), // Send the first question
      });

      if (!response.ok) {
        throw new Error('Failed to create quiz');
      }

      const quizData = await response.json();
      console.log(quizData);
      const quizID = quizData.ID; // Assume response includes new quiz ID

      // Add additional questions to the quiz
      for (let i = 1; i < selectedQuestions.length; i++) {
        await fetch(`http://localhost:3000/quiz/${quizID}/add-question/${selectedQuestions[i].ID}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({title, classroomID}),
        });
      }

      navigate('/question-list'); // Navigate to quizzes list page
    } catch (error) {
      setError(error.message);
    }
  };

  return (
    <div className='add-quiz-page'>
      <h1>Add a New Quiz</h1>
      {error && <div className='error'>{error}</div>}
      <form onSubmit={handleSubmit} className='add-quiz-form'>
        <label>
          Classroom ID:
          <input type='text' value={classroomID} onChange={(e) => setClassroomID(e.target.value)} required />
        </label>
        <label>
          Quiz Title:
          <input type='text' value={title} onChange={(e) => setTitle(e.target.value)} required />
        </label>
        <div className='questions-section'>
          <div className='available-questions'>
            <h2>Available Questions</h2>
            <ul>
              {availableQuestions.map((question) => (
                <li key={question.ID}>
                  {question.Title}
                  <button type='button' onClick={() => addQuestionToQuiz(question.ID)}>+</button>
                </li>
              ))}
            </ul>
          </div>
          <div className='selected-questions'>
            <h2>Selected Questions</h2>
            <ul>
              {selectedQuestions.map((question) => (
                <li key={question.ID}>
                  {question.Title}
                  <button type='button' onClick={() => removeQuestionFromQuiz(question.ID)}>-</button>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <button type='submit' className='quiz-submit-button'>Create Quiz</button>
      </form>
    </div>
  );
}

export default AddQuiz;
