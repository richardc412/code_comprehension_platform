import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { pipeline } from 'stream/promises';
import { verifyDescription } from './pythonHandler.js';
import { data } from './appService.js';
import { getOllamaChat, getAnthropicChat } from './chatHandler.js';
import { FRONTEND_URL, LLM_SERVICE } from './config.js';

import { MdTopic } from 'react-icons/md';
import { verifyToken } from './tokenCheck.js';
import jwt from 'jsonwebtoken';

const app = express();
app.use(express.json());
app.use(cors({ origin: FRONTEND_URL, credentials: true }));
app.use(bodyParser.json());
app.use(cookieParser());

console.log("LLM_SERVICE is:", LLM_SERVICE === 'a' ? 'Anthro' : 'Ollama');

const port = 3000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dataHandler = new data();

// This endpoint is just for easy checking if the backend is up
app.get("/ping", (req, res) => {
  res.status(200).json({
    message: "Hello world!",
  });
});

app.get('/check_login', verifyToken, (req, res) => {
    res.status(200).json({ userId: req.userId });
});

// User API Requests

// Username and password are in the body
app.post('/login', (req, res) => {
  const { username, password } = req.body;

   dataHandler.doCredentialsExist(username, password)
    .then(UserID => {
      if (UserID) {
        const token = jwt.sign({ userId: UserID }, 'your-secret-key', {
          expiresIn: '8h',
          });
        res.cookie('token', token, {expires: new Date(Date.now() + 900000), httpOnly: true});
        res.send();
      } else {
        res.status(401).json({ message: "Invalid credentials", passed: false });
      }
    })
    .catch(error => {
      console.error(error);
      res.status(500).json({ message: error.toString(), passed: false });
    }); 
});

app.get("/logout", async (req, res) => {
  res.cookie('token', "", {expires: new Date(Date.now() + 900000), httpOnly: true});
  res.send('HttpOnly cookie deleted');
});

app.get('/user', verifyToken, (req, res) => {
  const id = req.userId;

  dataHandler.getUser(id)
    .then(result => {
      if (result) {
        res.status(200).json(result);
      } else {
        res.status(404).json({ message: "User not found" });
      }
    })
    .catch(error => {
      console.error(error);
      res.status(500).json({ message: error.toString() });
    });
});

app.get('/user/educator', verifyToken, (req, res) => {
  const id = req.userId;

  dataHandler.getClassroomsForEducator(id)
    .then(result => {
      if (result) {
        res.status(200).json(result);
      } else {
        res.status(404).json({ message: "Classroom not found" });
      }
    })
    .catch(error => {
      console.error(error);
      res.status(500).json({ message: error.toString() });
    });
});

app.patch('/user/:id', (req, res) => {
  const { id } = req.params;
  const { username, password, email } = req.body;

  dataHandler.updateUser(id, username, password, email)
    .then(updated => {
      if (updated) {
        res.status(200).json({ message: "User updated successfully" });
      } else {
        res.status(404).json({ message: "User not found" });
      }
    })
    .catch(error => {
      console.error(error);
      res.status(500).json({ message: error.toString() });
    });
});

app.post('/user/:username/:password', (req, res) => {
  const { username, password } = req.params;
  const { email, role } = req.body;

  dataHandler.insertUser(role, username, password, email)
    .then(user => {
      if (user) {
        res.status(200).json({ message: "User created successfully" });
      } else {
        res.status(400).json({ message: "User already exists" });
      }
    })
    .catch(error => {
      console.error(error);
      res.status(400).json({ message: error.toString() });
    });
});

// Question API Requests

app.get('/questionHeader', (req, res) => {
  dataHandler.getQuestionHeaders()
    .then(headers => {
      res.status(200).json(headers);
    })
    .catch(error => {
      console.error(error);
      res.status(500).json({ message: error.toString() });
    });
});

app.get('/question/:id', (req, res) => {
  const { id } = req.params;

  dataHandler.getQuestionByID(id)
    .then(question => {
      if (question) {
        res.status(200).json(question);
      } else {
        res.status(404).json({ message: "Question not found" });
      }
    })
    .catch(error => {
      console.error(error);
      res.status(500).json({ message: error.toString() });
    });
});

app.post('/question/:classroomId', (req, res) => {
  const { classroomId } = req.params;
  const { title, prompt, time_limit, difficulty, topic } = req.body;

  dataHandler.insertQuestion(classroomId, title, prompt, time_limit, difficulty, topic)
    .then(question => {
      if (question) {
        res.status(200).json({ message: "Question created" , ID: question});
      } else {
        res.status(400).json({ message: "Question already exists" });
      }
    })
    .catch(error => {
      console.error(error);
      res.status(500).json({ message: error.toString() });
    });
});


app.patch('/question/:id', (req, res) => {
  const { id } = req.params;
  const { title, prompt, time_limit } = req.body;

  dataHandler.updateQuestion(id, title, prompt, time_limit)
    .then(updated => {
      if (updated) {
        res.status(200).json({ message: "Question updated" });
      } else {
        res.status(404).json({ message: "Question not found" });
      }
    })
    .catch(error => {
      console.error(error);
      res.status(500).json({ message: error.toString() });
    });
});

app.delete('/question/:id', (req, res) => {
  const { id } = req.params;

  dataHandler.deleteQuestion(id)
    .then(deleted => {
      if (deleted) {
        res.status(200).json({ message: "Question deleted" });
      } else {
        res.status(403).json({ message: "Question does not belong to the user" });
      }
    })
    .catch(error => {
      console.error(error);
      res.status(500).json({ message: error.toString() });
    });
});

// NOTE: Description should to be of the form "This is function that..."
app.post('/evaluate_answer/:question_id', verifyToken, async (req, res) => {
  const questionId = req.params.question_id;
  const description = req.body.description;
  const timestarted = req.body.timestarted;
  const currTime = Date.now();
  const userID = req.userId;
  verifyDescription(questionId, description, res, userID, timestarted, currTime, dataHandler);
});


// Classroom API Requests
app.get('/classroom/:id', (req, res) => {
  const { id } = req.params;

  dataHandler.getClassroomByID(id)
    .then(result => {
      if (result) {
        res.status(200).json(result);
      } else {
        res.status(404).json({ message: "Classroom not found" });
      }
    })
    .catch(error => {
      console.error(error);
      res.status(500).json({ message: error.toString() });
    });
});

app.get('/user/Statistics', verifyToken, (req, res) => {
  var userID = req.userId;

  dataHandler.getStudentStatistics(userID)
    .then(result => {
      if (result) {
        res.status(200).json(result);
      } else {
        res.status(404).json({ message: "Classroom not found" });
      }
    })
    .catch(error => {
      console.error(error);
      res.status(500).json({ message: error.toString() });
    });
});

app.get('/classroom/:id/Statistics/', (req, res) => {
  console.log(req.userID);
  const { id } = req.params;

  dataHandler.getClassroomStatistics(id)
    .then(result => {
      if (result) {
        res.status(200).json(result);
      } else {
        res.status(404).json({ message: "Classroom not found" });
      }
    })
    .catch(error => {
      console.error(error);
      res.status(500).json({ message: error.toString() });
    });
});

app.post('/classroom/:teacherId', (req, res) => {
  const { teacherId } = req.params;

  dataHandler.insertClassroom(teacherId)
    .then(result => {
      if (result) {
        res.status(200).json({ message: "Classroom created" });
      } else {
        res.status(400).json({ message: "Classroom already exists" });
      }
    })
    .catch(error => {
      console.error(error);
      res.status(500).json({ message: error.toString() });
    });
});

app.delete('/classroom/:id', (req, res) => {
  const { id } = req.params;

  dataHandler.deleteClassroom(id)
    .then(result => {
      if (result) {
        res.status(200).json({ message: "Classroom deleted" });
      } else {
        res.status(403).json({ message: "Forbidden" });
      }
    })
    .catch(error => {
      console.error(error);
      res.status(500).json({ message: error.toString() });
    });
});

app.get('/classroom-code/:classroomid', (req, res) => {
  const { classroomid } = req.params;

  dataHandler.addJoinCode(classroomid)
    .then(result => {
      res.status(200).json({ code: result });
    })
    .catch(error => {
      console.error(error);
      res.status(500).json({ message: error.toString() });
    });
});

app.post('/classroom-code/:code', (req, res) => {
  const { code } = req.params;

  dataHandler.joinClassroom(code)
    .then(result => {
      if (result) {
        res.status(200).json({ message: "Successfully joined the classroom" });
      } else {
        res.status(400).json({ message: "Invalid code" });
      }
    })
    .catch(error => {
      console.error(error);
      res.status(500).json({ message: error.toString() });
    });
});

app.post('/test-cases/:questionID', (req, res) => {
  const { questionID } = req.params;
  const { input, output, hint, InputType } = req.body;

  dataHandler.insertTestCase(questionID, input, output, hint, InputType)
    .then(result => {
      if (result) {
        res.status(200).json({ message: "Test case created" });
      } else {
        res.status(400).json({ message: "Test case already exists" });
      }
    })
    .catch(error => {
      console.error(error);
      res.status(500).json({ message: error.toString() });
    });
});

app.post("/q-chat/:question_id/:stream", verifyToken, async (req, res) => {
  const user_id = req.userId;
  // The `req.body.chat` has to be in accordance with what the frontend sends, e.g. if the key containing
  // chat history is actually "chatHist" then the RHS has to be changed to `req.body.chatHist`.
  const chat_history = req.body.chatHist;
  const question_id = req.params.question_id;
  const stream = req.params.stream === 'true';

  if (!chat_history || !(chat_history instanceof Array)) {
    return res.status(400).json({ error: "The 'chat' property in req body JSON has to be an array and truthy" });
  }

  if (chat_history.length <= 0) {
    return res.status(400).json({ error: "The 'chat' property cannot be empty" });
  }

  let user;
  try {
    const data = await dataHandler.getUser(user_id);
    if (!data || data.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    // Note: dataHandler.getUser() returns rows (array). User id is unique, so just read the 0th element in the array.
    user = data[0];
  } catch (err) {
    return res.status(500).json({ error: 'Internal Server Error', details: err.message });
  }

  let question;
  try {
    const data = await dataHandler.getQuestionByID(question_id);
    question = data[0];
  } catch (err) {
    return res.status(500).json({ error: 'Internal Server Error', details: err.message });
  }

  let getLlmChat = (LLM_SERVICE === 'a') ? getAnthropicChat : getOllamaChat;
  if (stream) {
    try {
      const llm_stream = await getLlmChat(user.Username, question.Prompt, chat_history, true);
      
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      res.setHeader("Transfer-Encoding", "chunked");

      // Use pipeline(.) to schedule buffer pushes/pulls between the stream and the res object
      // Note: the llm_stream will be a series of chunks:
      //         "Yes" "!" " S" "licing" " can" " be" " applied" " to" ...
      // , so we are not wrapping each of them into a JSON like we do for non-streaming scenario
      await pipeline(llm_stream, res);
    } catch (error) {
      console.error("Error handling chat:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  } else {
    try {
      const llm_message = await getLlmChat(user.Username, question.Prompt, chat_history);
      // Note: the llm_message will be just a string:
      //          "Yes! Slicing can be applied to ..."
      // , we can wrap it into a JSON under a conventional key name
      res.status(200).json({ message: llm_message });
    } catch (error) {
      //       Maybe a button at frontend.
      console.error("Error handling chat:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  }
});

app.get("/quizzes/headers", (req, res) => {
  dataHandler.getQuizzes()
    .then(headers => {
      res.status(200).json(headers);
    })
    .catch(error => {
      console.error(error);
      res.status(500).json({ message: error.toString() });
    });
});

app.get("/quiz/details/:quizID", (req, res) => {
  const { quizID } = req.params;

  dataHandler.getQuiz(quizID)
  .then(result => {
    if (result) {
      res.status(200).json(result);
    } else {
      res.status(404).json({ message: "Quiz not found" });
    }
  })
  .catch(error => {
    console.error(error);
    res.status(500).json({ message: error.toString() });
  });
});

app.get('/attempts', verifyToken, (req, res) => {
  const id = req.userId;

  dataHandler.getAnswers(-1, id, -1)
    .then(result => {
      if (result) {
        res.status(200).json(result);
      } else {
        res.status(404).json({ message: "Quiz not found" });
      }
    })
    .catch(error => {
      console.error(error);
      res.status(500).json({ message: error.toString() });
    });
});

app.post("/quiz/classroom/:classroomID", (req, res) => {
  const { classroomID } = req.params;
  const { title, question } = req.body;

  dataHandler.createQuiz(classroomID, title, question)
    .then(result => {
      if (result) {
        res.status(200).json({ message: "Quiz created" , ID: result});
      } else {
        res.status(400).json({ message: "Quiz already exists" });
      }
    })
    .catch(error => {
      console.error(error);
      res.status(500).json({ message: error.toString() });
    });
});

app.post("/quiz/:quizID/add-question/:questionID", (req, res) => {
  const { quizID, questionID } = req.params;
  const {title, classroomID} = req.body;

  dataHandler.addQuestionToQuiz(quizID, questionID, title , classroomID)
    .then(result => {
      if (result) {
        res.status(200).json({ message: "Question added to quiz" });
      } else {
        res.status(400).json({ message: "Question already exists in quiz" });
      }
    })
    .catch(error => {
      console.error(error);
      res.status(500).json({ message: error.toString() });
    });
});

app.delete("/quiz/remove/:quizID", (req, res) => {
  const { quizID } = req.params;

  dataHandler.deleteQuiz(quizID)
    .then(result => {
      if (result) {
        res.status(200).json({ message: "Quiz deleted" });
      } else {
        res.status(403).json({ message: "Forbidden" });
      }
    })
    .catch(error => {
      console.error(error);
      res.status(500).json({ message: error.toString() });
    });
});

app.get("/quiz/:quizID/questions-list", (req, res) => {
  const { quizID } = req.params;

  dataHandler.getQuizQuestions(quizID)
    .then(result => {
      if (result) {
        res.status(200).json(result);
      } else {
        res.status(404).json({ message: "Questions not found" });
      }
    })
    .catch(error => {
      console.error(error);
      res.status(500).json({ message: error.toString() });
    });
});

app.get("/quiz/progress-report/:quizID", (req, res) => {
  const { quizID } = req.params;
  const { classroomID, userID, timestamp } = req.query; // Use req.query for GET parameters
  console.log("time:", timestamp);

  dataHandler.getQuizCompletion(quizID, classroomID, userID, timestamp)
    .then(result => {
      if (result) {
        res.status(200).json(result);
      } else {
        res.status(404).json({ message: "Quiz not found" });
      }
    })
    .catch(error => {
      console.error(error);
      res.status(500).json({ message: error.toString() });
    });
});


// Serve static files to present the html hosting some Mocha tests
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use('/test', express.static(path.join(__dirname, '..', 'test')));

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
});
