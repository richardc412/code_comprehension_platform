import './QuestionList.css';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';

function QuestionList() {
  const [questions, setQuestions] = useState([]);
  const [loadingPage, setLoadingPage] = useState(true);
  const [quizzes, setQuizzes] = useState([]);
  const [userRole, setUserRole] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch questions
        const response = await fetch("http://localhost:3000/questionHeader", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        });
        const data = await response.json();
        setQuestions(data);

        // Fetch quizzes
        const response2 = await fetch("http://localhost:3000/quizzes/headers", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        });
        const data2 = await response2.json();
        setQuizzes(data2);

        // Fetch user role
        const userResponse = await fetch("http://localhost:3000/user", {
          method: "GET",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        });
        const userData = await userResponse.json();
        setUserRole(userData[0].Role); // Assume response has a `role` field

        setLoadingPage(false);
      } catch (error) {
        console.log(error);
      }
    };

    fetchData();
  }, []);

  const navigate = useNavigate();

  if (loadingPage) {
    return <div>Loading...</div>;
  }

  return (
    <>
      <h1 className='profile'>Question List</h1>
      <div className='profile-page'>
        <div className='list-container'>
          <div className='question-list'>
            {questions.map((res, index) => (
              <div 
                key={index} 
                className={(index % 2 === 0) ? 'list-item-even' : 'list-item-odd'}
                onClick={() => navigate(`/question/${res.ID}`)}
              >
                <div className='question-list-title'>
                  {(res.ID) + ". " + res.Title}
                </div>
                <div className={'difficulty ' + res.Difficulty}>
                  {res.Difficulty}
                </div>
              </div>
            ))}
            {userRole === "Educator" && (
              <button className="add-button" onClick={() => navigate('/addQuestion')}>+</button>
            )}
          </div>
          <div className='quiz-list'>
            {quizzes.map((res, index) => (
              <div 
                key={index} 
                className={(index % 2 === 0) ? 'list-item-even' : 'list-item-odd'}
                onClick={() => navigate(`/quiz/${index + 1}`)}
              >
                <div className='question-list-title'>
                  {(index + 1) + ". " + res.Title}
                </div>
              </div>
            ))}
            {userRole === "Educator" && (
              <button className="add-button" onClick={() => navigate('/addQuiz')}>+</button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default QuestionList;
