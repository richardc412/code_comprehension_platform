import './Profile.css';
import React from 'react';
import { useNavigate } from "react-router-dom";
import { BACKEND_URL } from '../config.env';
import { useState, useEffect } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { dracula } from 'react-syntax-highlighter/dist/esm/styles/prism';



function Profile({ refresh }) {
  
  const [userData, setUserData] = useState([]);
  const [attemptData, setAttemptData] = useState([]);
  const [questions, setQuestions] = useState([]);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      const response = await fetch(`${BACKEND_URL}/user`, {
        method: "GET",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const responseAttempts = await fetch(`${BACKEND_URL}/attempts`, {
        method: "GET",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const responseQuestions = await fetch("http://localhost:3000/questionHeader", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      const questionData = await responseQuestions.json();
      setQuestions(questionData);
  
      const retrievedData = await response.json();
      const attempts = await responseAttempts.json();

      console.log(retrievedData[0]);
      console.log(attempts);
      console.log(questionData);
      setUserData(retrievedData[0]);
      setAttemptData(attempts.reverse());
    };

    fetchData();
  }, []);

  const getQuestionTitle = (id) => {
    const question = questions.find(q => q.ID === id);
    return question ? question.Title : null;
  };

  const getQuestionDifficulty = (id) => {
    const question = questions.find(q => q.ID === id);
    return question ? question.Difficulty : null;
  };

  const handleLogout = async () => {
    const response = await fetch(`${BACKEND_URL}/logout`, {
      method: "GET",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    });
    refresh();
  };

  const handleHome = () => {
    navigate(-1);
  }

  const convertToPST = (timestamp) => {
    const utcDate = new Date(timestamp + "Z");
    const options = {
        timeZone: 'America/Los_Angeles',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
    };
    return utcDate.toLocaleString('en-US', options);
  };

  const convertResponseTime = (responseTime) => {
    const minutes = Math.floor(responseTime / 60);
    const seconds = Math.floor(responseTime % 60);
    return `Time Taken: ${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  return (
    <div className='profile-container'>
      <div className="profile-sidebar">
        <button className='profile-sidebar-button' onClick={handleHome}>Home</button>
        <button className='profile-sidebar-button' onClick={handleLogout}>Log Out</button>
      </div>
      
      <div className='profile-page-main'>
        <div className='profile-page-name'>{userData.Username}</div>
        <div className='profile-page-text'>{userData.Email}</div>
        <div className='profile-page-text'>{userData.Role}</div>
        <div className='profile-page-attempts'>
          <div className='profile-page-attempts-title'>Submissions</div>
          {attemptData.map((res, index) => (
            <div className='attempt-box'>
              <div className='attempt-box-2'>
                <div className='attempt-data-2'>
                    <div className='attempt-title'>{getQuestionTitle(res.QuestionID)}</div>
                    <div className={'attempt-difficulty ' + getQuestionDifficulty(res.QuestionID)}>{getQuestionDifficulty(res.QuestionID)}</div>
                    <div className="">{"- Attempt " +  res.AttemptNumber.toString()}</div>
                  </div>
                <code className='attempt-submission'>{"'" + res.Response + "'"}</code>
                <SyntaxHighlighter className="attempt-code-block" language="python" style={dracula}>
                    {res.LLMCode}
                </SyntaxHighlighter>
                <div className={res.Outcome == 1 ? "attempt-pass passed" : "attempt-pass failed"}>{res.Outcome == 1 ? "Passed" : "Failed"}</div>
              </div>
              <div className='attempt-box-3'>
                <div className='attempt-date'>{convertToPST(res.AnswerTimestamp)}</div>
                <div className='attempt-date'>{convertResponseTime(res.ResponseTime)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Profile;