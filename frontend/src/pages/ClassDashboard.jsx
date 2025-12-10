import './ClassDashboard.css';
import ClassroomInfoTable from '../components/ClassroomInfoTable';
import UserInfoTable from '../components/UserInfoTable';

import { BACKEND_URL } from '../config.env';
import { useState, useEffect } from 'react';

const empty_stats = [{student:[{ID:-1,Name:"None",TotalQuestion:-1,TotalAttempt:-1,pcntPassedQuestion:-1,pcntPassedAttempt:-1,avgResponseTime:-1}],
                      question:[{ID:-1,Name:"None",TotalQuestion:-1,TotalAttempt:-1,pcntPassedQuestion:-1,pcntPassedAttempt:-1,avgResponseTime:-1}]}];

async function getUserInfo(){
  const response = await fetch(`${BACKEND_URL}/user/`, {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  });
  return response.json();
}

async function getStudentStatistics(){
  const response = await fetch(`${BACKEND_URL}/user/Statistics`, {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  });
  return response.json();
}

async function getEducatorClassroom(){
  const response = await fetch(`${BACKEND_URL}/user/educator`, {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  });
  if (response.status == 200) {
    return response.json();
  } else {
    return null;
  }
  
}

async function getEducatorStatistics(classId){
  const response = await fetch(`${BACKEND_URL}/classroom/${classId}/Statistics`, {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  });
  return response.json();
}

function formatClassData(l) {
    for (let i = 0; i < l.length; i++){
        l[i].pcntPassedQuestion = !l[i].pcntPassedQuestion ? 0:l[i].pcntPassedQuestion;
        l[i].pcntPassedAttempt = !l[i].pcntPassedAttempt ? 0:l[i].pcntPassedAttempt;
        l[i].avgResponseTime = !l[i].avgResponseTime ? 0:l[i].avgResponseTime;
    };
    return l;
}

function ClassDashboard() {
  const [studentStatTable, setStudentStatTable] = useState([]);
  const [questionStatTable, setQuestionStatTable] = useState([]);
  const [userData, setUserData] = useState([]);
  const [isLoading, setLoading] = useState(true);
  var statistics;
  var classroomData;
  var userInfo;

  useEffect(() => {
      const fetchData = async () => {
        try {
          userInfo = await getUserInfo(); //query 1
          if (userInfo[0].Role == "Student") //query 2
            {statistics = await getStudentStatistics();}
          else if (userInfo[0].Role == "Educator")
            {classroomData = await getEducatorClassroom();
              if (classroomData) {
                statistics =  await getEducatorStatistics(classroomData[0].ID);
                userInfo[0].ClassroomID = classroomData[0].ID;
              } else {statistics = empty_stats;}
            }
          setStudentStatTable(statistics[0]["student"]);
          setQuestionStatTable(statistics[0]["question"]);
          setUserData(userInfo);
          setLoading(false);
        } catch (error) {
          console.log(error);
        }
      };
    
      fetchData();
    }, []);

  if (isLoading) {
    return <div className="App">Loading...</div>;
  }

  return (
    <div>
        <div className = "title ">{"Class Dashboard: Statistics"}</div>
        <div className='content'>
          <div className='tables'>
            <UserInfoTable className = 'table' data = {userData} />
          </div>
          <div className='tables'>
            <div className='sub-title'>{"By Student:"}</div>
            <ClassroomInfoTable className = 'table' data = {formatClassData(studentStatTable)} />
          </div>
          <div className='tables'>
            <div className='sub-title'>{"By Question:"}</div>
            <ClassroomInfoTable className = 'table' data = {formatClassData(questionStatTable)} />
          </div>
        </div>   
    </div>
  );
}

export default ClassDashboard;