import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { BACKEND_URL } from './config.env';
import React, { useState, useEffect } from 'react';
import './App.css'; // Import your CSS file
import QuestionPage from './pages/QuestionPage';
import Home from './pages/Home';
import Profile from './pages/Profile';
import QuestionList from './pages/QuestionList';
import LogIn from './pages/LogIn';
import CreateAccount from './pages/CreateAccount';
import ClassDashboard from './pages/ClassDashboard';
import QuizPage from './pages/QuizPage'; 
import AddQuestion from './pages/addQuestion'; 
import AddQuiz from './pages/addQuiz';
// import QuizCompletionPage from './pages/QuizCompletionPage'; // Import the new QuizCompletionPage component

function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [id, setID] = useState(null);
  const [refresh, setRefresh] = useState(false);

  const refreshPage = () => {
    setRefresh(!refresh);
  };

  useEffect(() => {
    // Calls the api for checking login
    async function fetchData() {
      const response = await fetch(`${BACKEND_URL}/check_login`, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (response.ok) {
        setLoggedIn(true);
        setID(data.userId);
      } else {
        setLoggedIn(false);
      }
    }

    fetchData();
  }, [refresh]);

  if (loggedIn === null) {
    return <div>Loading...</div>;
  } else if (loggedIn === true) {
    return (
      <Router>
        <Routes>
          <Route path='/' element={<Home refresh={refreshPage} />} />
          <Route path='/home' element={<Home refresh={refreshPage} />} />
          <Route path='/question-list' element={<QuestionList />} />
          <Route path='/question/:questionId' element={<QuestionPage />} />
          <Route path='/profile' element={<Profile refresh={refreshPage} />} />
          <Route path='/class-dashboard' element={<ClassDashboard id={id} />} />
          <Route path='/quiz/:quizId' element={<QuizPage />} /> {/* New route for QuizPage */}
          <Route path= "/addQuestion" element = {<AddQuestion />} />
          <Route path= "/addQuiz" element = {<AddQuiz />} />
          {/* <Route path='/quiz/:quizId/complete' element={<QuizCompletionPage />} /> New route for QuizCompletionPage */}
        </Routes>
      </Router>
    );
  } else {
    return (
      <Router>
        <Routes>
          <Route path='/*' element={<LogIn refresh={refreshPage} />} />
          <Route path='/create-account' element={<CreateAccount />} />
        </Routes>
      </Router>
    );
  }
}

export default App;
