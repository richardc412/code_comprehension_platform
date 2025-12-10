import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './addQuestion.css';

function AddQuestion() {
  const [classroomId, setClassroomId] = useState('');
  const [title, setTitle] = useState('');
  const [prompt, setPrompt] = useState('');
  const [timeLimit, setTimeLimit] = useState('');
  const [difficulty, setDifficulty] = useState('Easy');
  const [topic, setTopic] = useState('');
  const [testcases, setTestcases] = useState([{ input: '', output: '', hint: '' , InputType: ''}]);
  const [error, setError] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [questionID, setQuestionID] = useState(null); // To store the newly created question ID
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await fetch("http://localhost:3000/user", {
          method: "GET",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        });
        const userData = await response.json();
        console.log(userData);
        setUserRole(userData[0].Role);
        setClassroomId(userData[0].ClassroomID);

        if (userData[0].Role !== 'Educator') {
          navigate('/home');
        }
      } catch (error) {
        console.log(error);
      }
    };
    
    fetchUserData();
  }, [navigate]);

  const handleTestcaseChange = (index, field, value) => {
    const updatedTestcases = [...testcases];
    updatedTestcases[index][field] = value;
    setTestcases(updatedTestcases);
  };

  const addTestcase = () => {
    setTestcases([...testcases, { input: '', output: '', hint: '' }]);
  };

  const removeTestcase = (index) => {
    setTestcases(testcases.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (timeLimit < 0) {
      setError('Time limit cannot be negative');
      return;
    }

    try {
      const response = await fetch(`http://localhost:3000/question/${classroomId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          "title": title,
          "prompt": prompt,
          "time_limit": timeLimit,
          "difficulty": difficulty,
          "topic": topic,
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.log(errorData); // Log the error details
        throw new Error('Failed to add question');
      }

      const questionData = await response.json();
      console.log(questionData);
      setQuestionID(questionData.ID); // Assuming the response contains the new question ID
      console.log(testcases);
      addTestCases(questionData.ID);
    } catch (error) {
      setError(error.message);
    }
  };

  const addTestCases = async (questionID) => {
    try {
      const promises = testcases.map(testcase =>
        fetch(`http://localhost:3000/test-cases/${questionID}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(
            testcase
          ),
        })
      );

      await Promise.all(promises);
      navigate('/question-list');
    } catch (error) {
      setError(`Failed to add test cases: ${error.message}`);
    }
  };

  return (
    <div className='add-question-page'>
      <h1>Add a New Question</h1>
      {error && <div className='error'>{error}</div>}
      <form onSubmit={handleSubmit} className='add-question-form'>
        <label>
          Title:
          <input type='text' value={title} onChange={(e) => setTitle(e.target.value)} required />
        </label>
        <label>
          Prompt:
          <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} required />
        </label>
        <label>
          Time Limit (in minutes):
          <input type='number' value={timeLimit} min="0" onChange={(e) => setTimeLimit(e.target.value)} required />
        </label>
        <label>
          Difficulty:
          <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
            <option value='Easy'>Easy</option>
            <option value='Medium'>Medium</option>
            <option value='Hard'>Hard</option>
          </select>
        </label>
        <label>
          Topic:
          <input type='text' value={topic} onChange={(e) => setTopic(e.target.value)} required />
        </label>
        <div className='testcases-section'>
          <h2>Test Cases</h2>
          {testcases.map((testcase, index) => (
            <div key={index} className='testcase'>
              <label>
                Input:
                <textarea value={testcase.input} onChange={(e) => handleTestcaseChange(index, 'input', e.target.value)} required />
              </label>
              <label>
                Output:
                <textarea value={testcase.output} onChange={(e) => handleTestcaseChange(index, 'output', e.target.value)} required />
              </label>
              <label>
                Hint:
                <textarea value={testcase.hint} onChange={(e) => handleTestcaseChange(index, 'hint', e.target.value)} />
              </label>
              <label>
                Input Type:
                <select value={testcase.InputType} onChange={(e) => handleTestcaseChange(index, 'InputType', e.target.value)}>
                  <option value='String'>String</option>
                  <option value='Integer'>Integer</option>
                </select>
              </label>
              <div className='testcase-divider'>
              <button type='button' onClick={() => removeTestcase(index)} className='remove-testcase-button'>Remove</button>
              </div>
            </div>
          ))}
          <button type='button' onClick={addTestcase} className='add-testcase-button'>Add Test Case</button>
        </div>
        <button type='submit' className='submit-button'>Add Question</button>
      </form>
    </div>
  );
}

export default AddQuestion;
