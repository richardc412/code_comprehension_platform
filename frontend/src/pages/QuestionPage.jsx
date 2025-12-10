import { useState, useEffect } from 'react';
import './QuestionPage.css';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { dracula } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { useParams } from 'react-router-dom';

function QuestionPage() {
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingPage, setLoadingPage] = useState(true);
  const [loadingOllama, setLoadingOllama] = useState(false);
  const [error, setError ] = useState('');
  const [questionData, setQuestionData] = useState(null);
  const [feedback, setFeedback] = useState(null); 
  const [solved, setSolved] = useState(null);
  const [timestarted, setTimeStarted] = useState(null);
  const [explanation, setExplanation] = useState(null);
  const [timesExplained, setTimesExplained] = useState(0);
  const [chatHistory, setChatHistory] = useState([]);

  const { questionId } = useParams();

  const questionDescription = 'Describe the function shown in plain English.';
  const spotBugQuestionDescription = 'Describe what is causing the error in this code in plain English.';

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch("http://localhost:3000/question/" + questionId, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        });
        const data = await response.json();
        console.log(data[0]);
        setQuestionData(data[0]);
        setLoadingPage(false);
        setTimeStarted(Date.now());
        if (questionId >= 100) {
          setLoading(true);
          const buggyTests = await fetch("http://localhost:3000/evaluate_answer/" + data[0].ID, {
            method: "POST",
            credentials: 'include',
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              "description": data[0].Prompt,
              "timestarted": timestarted,
             })
          });
          const bugData = await buggyTests.json();
          console.log(bugData);
          setFeedback(bugData);
          setLoading(false);
          if (bugData.passed === false) {
            setExplanation(null);
          }
        }
      } catch (error) {
        console.log(error);
        setError(error);
      }
    };

    fetchData();
  }, [questionId]);


  const pythonCode = `
  def foo(a, b):
      return a + b
    `;

  const handleChange = (event) => {
    setInputValue(event.target.value);
  };

  const callBackend = async () => {
    setLoading(true);
    const response = await fetch("http://localhost:3000/evaluate_answer/" + questionData.ID, {
      method: "POST",
      credentials: 'include',
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        "description": inputValue,
        "timestarted": timestarted,
       })
    });
    const data = await response.json();
    console.log(data);
    setSolved(data.passed)
    setFeedback(data);
    setLoading(false);
    if (data.passed === false) {
      setExplanation(null);
    }
  }

  const callExplain = async () => {
    setLoadingOllama(true);
    if (inputValue != '') {
      const explain = [6, 7, 8, 9].includes(questionId) ? { role: "user", content: "Explain " + feedback.code + " in plain English and what it does. Also show the code with the body"} : { role: "user", content: "Explain why " + questionData.Prompt + "is does not pass the tests compared to " + feedback.code + " in plain English and what it does. Also show the code with the body"};
      if (timesExplained === 0) {
        chatHistory.push(explain);
      }
      else {
        chatHistory.pop();
        chatHistory.push({role: "user", content: inputValue});
      }
      console.log(chatHistory);
      console.log(timesExplained);
      const response = await fetch("http://localhost:3000/q-chat/" + questionData.ID + "/false", {
        method: "POST",
        credentials: 'include',
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          "chatHist": chatHistory
        })
      });
      const data = await response.json();
      setExplanation(data);
      setSolved(true);
      setTimesExplained(1);
      setInputValue('');
      setLoadingOllama(false);
    }
    else {
      alert("You cannot have an empty input");
      setLoadingOllama(false);
    }
  }

  const retryQuestion = () => {
    setExplanation(null);
    setSolved(null);
    setTimesExplained(0);
  }

  if (loadingPage) {
    return (
      <p>loading...</p>
    )
  } else {
    return (
      <>
        <div className='main-div'>
          <div className='description-div'>
            <b className='question-title'>{questionData.ID + '. ' + questionData.Title} 
              <span className={'attempt-text ' + (solved === true && 'solved ' || solved === false && 'unsolved')}>
                {(solved === null && 'Not Attempted' || solved === true && 'Solved' || solved === false && 'Attempted')}
              </span>
            </b>
            <p className={'question-difficulty ' + questionData.Difficulty}>{questionData.Difficulty}</p>
            {loading && <p className='loading-text'>Getting result...</p>}
            {!loading &&
              <div className='result-div'>
                {(feedback?.passed === true) && <p className='result-text passed'>Accepted</p>}
                {(feedback?.passed === false) && <p className='result-text failed'>Failed</p>}
                {(feedback?.code != null) && 
                  <>          
                    <div className='result-code-title'>Generated Code:</div>      
                    <SyntaxHighlighter className='result-code-block' language="python" style={dracula}>
                    {feedback?.code}
                    </SyntaxHighlighter>
                    <div className='result-code-title'>Test Cases:</div> 
                  </>
                }
                <div className='testcase-div'>
                  {feedback?.testCases?.map((res, index) => (
                    <div className='testcase-block' key={index}>
                      <div className='testcase-title'>{"Testcase " + res.testNumber.toString() + " - "} <span className={res.passed ? "passed testcase-pass" : "failed testcase-pass"}>{res.passed ? "Passed" : "Failed"}</span></div>
                      <div className='testcase-text'> Input: <span className='testcase-code'> {JSON.stringify(res.input)}</span></div>
                      <div className='testcase-text'> Expected: <span className='testcase-code'> {JSON.stringify(res.expected)}</span></div>
                      <div className='testcase-text'> Output: <span className='testcase-code'> {JSON.stringify(res.output)}</span></div>
                    </div>
                  ))}
                </div>
              </div>
            }
          </div>
          <div className='code-div'>
            <SyntaxHighlighter className='code-block' language="python" style={dracula}>
              {questionData.Prompt.replace(/\\n/g, '\n').replace(/\\t/g, '\t')}
            </SyntaxHighlighter>
            {timesExplained === 0 && questionId >= 6 && questionId <= 9 && <textarea
              className='code-textarea'
              type="text"
              value={inputValue}
              onChange={handleChange}
              placeholder="Describe the bug in this function and then describe the correct function..."
              rows="10" // Number of visible text lines
              cols="30" // Width of the text box
            />}
            {timesExplained === 0 && questionId != 6 && questionId != 7 && questionId != 8 && questionId != 9 && <textarea
              className='code-textarea'
              type="text"
              value={inputValue}
              onChange={handleChange}
              placeholder="Describe the function..."
              rows="10"
              cols="30"
            />}
            {timesExplained > 0 && <textarea
              className='code-textarea'
              type="text"
              value={inputValue}
              onChange={handleChange}
              placeholder="Ask for further explanation..."
              rows="10"
              cols="30"
            />}
            {timesExplained === 0 && <button className='submit-button-question' disabled={loading} onClick={() => callBackend()}>
              {loading ? 'Loading...' : 'Submit'}
            </button>}
            {timesExplained > 0 && <button className='submit-button-question' disabled={loading} onClick={() => retryQuestion()}>
              {loading ? 'Loading...' : 'Retry Question'}
            </button>}
            {solved === true &&  timesExplained === 0 && <button className='submit-button-question' disabled={loadingOllama} onClick={() => callExplain()}>
              {loading ? 'Loading...' : 'Explain'}
            </button>}
            {timesExplained > 0 && <button className='submit-button-question' disabled={loadingOllama} onClick={() => callExplain()}>
              {loading ? 'Loading...' : 'Explain Further'}
            </button>}
            {explanation != null && <div className='explain-div'>Explanation: <div className='explain-code'>{explanation.message}</div></div>}
          </div>
        </div>
      </>
    )
  }
}

export default QuestionPage;