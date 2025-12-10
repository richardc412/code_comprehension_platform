// This is an equivalent for class data in ../src/appService.js, but rewritten for
// browser-runnable Mocha tests. Because could not import that file with node modules
// like sqlite3. This could be done with dependency injection or class inheritance, but
// that would require refactoring multiple files, which is not preferrable at this stage.
//
// ... Since it is rewritten by this different dev, I can only vow that I tried my best
// to make them equivalent. Anyway at least most querying functions are exact copies.

// This is a class to mock sqlite3 and our database. The ifs are doing heavy lifting so
// SQL parsing is super janky, but this beats using a library for now. Might improve this later.
class InMemoryDB {
  constructor() {
    this.tables = {
      Users: [],
      Questions: [],
      Answers: [],
      Classrooms: [],
      TestCases: [],
      Quizzes: [],
    };
    this.nextID = {
      Users: 1,
      Questions: 1,
      Answers: 1,
      Classrooms: 1,
      TestCases: 1,
      Quizzes: 1,
    };
  }

  async all(query, params) {
    //Users
    if (query.includes("SELECT * FROM Users WHERE Username=? AND Passhash=?")) {
      return this.tables.Users.filter(
        (user) => user.Username === params[0] && user.Passhash === params[1]
      );
    }
    if (query.includes("SELECT * FROM Users WHERE ID=?")) {
      return this.tables.Users.filter((user) => user.ID === params[0]);
    }

    //Questions
    if (query.includes("SELECT Title, Difficulty FROM Questions")) {
      return this.tables.Questions.map((question) => ({
        Title: question.Title,
        Difficulty: question.Difficulty,
      }));
    }
    if (query.includes("SELECT * FROM Questions WHERE ID=?")) {
      return this.tables.Questions.filter(
        (question) => question.ID === params[0]
      );
    }

    //Classrooms
    if (query.includes("SELECT * FROM Classrooms WHERE ID=?")) {
      return this.tables.Classrooms.filter(
        (classroom) => classroom.ID === params[0]
      );
    }
    if (
      query.includes(
        "SELECT * FROM Answers WHERE QuestionID=? AND StudentID=? AND AttemptNumber=?"
      )
    ) {
      return this.tables.Answers.filter(
        (answer) =>
          answer.QuestionID === params[0] &&
          answer.StudentID === params[1] &&
          answer.AttemptNumber === params[2]
      );
    }
    if (query.includes("SELECT * FROM Classrooms WHERE ID=?")) {
      return this.tables.Classrooms.filter(
        (classroom) => classroom.ID === params[0]
      );
    }
    if (query.includes("SELECT * FROM Classrooms WHERE JoinCode=?")) {
      return this.tables.Classrooms.filter(
        (classroom) => classroom.JoinCode === params[0]
      );
    }

    //TestCases
    if (query.includes("SELECT * FROM TestCases WHERE QuestionID=?")) {
      return this.tables.TestCases.filter(
        (testCase) => testCase.QuestionID === params[0]
      );
    }
    if (query.includes("SELECT * FROM Questions WHERE ClassroomID=?")) {
      return this.tables.Questions.filter(
        (question) => question.ClassroomID === params[0]
      );
    }

    //Answers
    if (
      query.includes("SELECT * FROM Answers WHERE StudentID=? AND QuestionID=?")
    ) {
      return this.tables.Answers.filter(
        (answer) =>
          answer.StudentID === params[0] && answer.QuestionID === params[1]
      );
    }

    //Quizzes
    if (query.includes("SELECT DISTINCT ID, Title FROM Quizzes")) {
      return this.tables.Quizzes.map((quiz) => ({
        ID: quiz.ID,
        Title: quiz.Title,
      }));
    }
    if (query.includes("SELECT * FROM Quizzes WHERE ID=?")) {
      return this.tables.Quizzes.filter((quiz) => quiz.ID === params[0]);
    }
    if (query.includes("SELECT MAX(ID) FROM Quizzes")) {
      const maxID = this.tables.Quizzes.reduce(
        (max, quiz) => (quiz.ID > max ? quiz.ID : max),
        0
      );
      return [{ "MAX(ID)": maxID }];
    }
    if (query.includes('SELECT * FROM Quizzes WHERE ID=')) {
      const quizID = params[0];
      return this.tables.Quizzes.filter(quiz => quiz.ID === quizID);
    }
    if (query.includes('SELECT QuestionID FROM Quizzes WHERE ID=')) {
      const quizID = params[0];
      return this.tables.Quizzes.filter(quiz => quiz.ID === quizID).map(quiz => ({ QuestionID: quiz.QuestionID }));
    }
    if (query.includes('SELECT * FROM Questions WHERE ID IN')) {
      const questionIDs = params;
      return this.tables.Questions.filter(question => questionIDs.includes(question.ID));
    }

    return [];
  }

  async run(query, params) {
    if (query.includes("INSERT INTO Users (Role, Username, Passhash, Email)")) {
      const user = {
        ID: this.nextID.Users++,
        Role: params[0],
        Username: params[1],
        Passhash: params[2],
        Email: params[3],
      };
      this.tables.Users.push(user);
      return { lastID: user.ID };
    }
    if (
      query.includes(
        "INSERT INTO Questions (ClassroomId, Title, Prompt, TimeLimit, Difficulty, Topic)"
      )
    ) {
      const question = {
        ID: this.nextID.Questions++,
        ClassroomId: params[0],
        Title: params[1],
        Prompt: params[2],
        TimeLimit: params[3],
        Difficulty: params[4],
        Topic: params[5],
      };
      this.tables.Questions.push(question);
      return { lastID: question.ID };
    }
    if (
      query.includes(
        "UPDATE Users SET Username=?, Passhash=?, Email=? WHERE ID=?"
      )
    ) {
      const user = this.tables.Users.find((user) => user.ID === params[3]);
      if (user) {
        if (params[0] !== undefined) user.Username = params[0];
        if (params[1] !== undefined) user.Passhash = params[1];
        if (params[2] !== undefined) user.Email = params[2];
        return { changes: 1 };
      }
      return { changes: 0 };
    }
    if (
      query.includes(
        "UPDATE Questions SET Title=?, Prompt=?, TimeLimit=? WHERE ID=?"
      )
    ) {
      const question = this.tables.Questions.find(
        (question) => question.ID === params[3]
      );
      if (question) {
        if (params[0] !== undefined) question.Title = params[0];
        if (params[1] !== undefined) question.Prompt = params[1];
        if (params[2] !== undefined) question.TimeLimit = params[2];
        return { changes: 1 };
      }
      return { changes: 0 };
    }
    if (query.includes("DELETE FROM Questions WHERE ID=?")) {
      const initialLength = this.tables.Questions.length;
      this.tables.Questions = this.tables.Questions.filter(
        (question) => question.ID !== params[0]
      );
      return { changes: initialLength - this.tables.Questions.length };
    }
    if (query.includes("INSERT INTO Classrooms (EducatorId) VALUES (?)")) {
      const classroom = {
        ID: this.nextID.Classrooms++,
        EducatorId: params[0],
        JoinCode: null,
      };
      this.tables.Classrooms.push(classroom);
      return { lastID: classroom.ID };
    }
    if (query.includes("DELETE FROM Classrooms WHERE ID=?")) {
      const initialLength = this.tables.Classrooms.length;
      this.tables.Classrooms = this.tables.Classrooms.filter(
        (classroom) => classroom.ID !== params[0]
      );
      return { changes: initialLength - this.tables.Classrooms.length };
    }
    if (query.includes("UPDATE Classrooms SET JoinCode=? WHERE ID=?")) {
      const classroom = this.tables.Classrooms.filter(
        (classroom) => (classroom.ID === params[1] || classroom.JoinCode == params[0])
      );
      if (classroom.length == 1) {
        classroom[0].JoinCode = params[0];
        return { changes: 1 };
      }
      return { changes: 0 };
    }
    if (query.includes("UPDATE USERS SET ClassroomID=? WHERE ID=?")) {
      const user = this.tables.Users.find((user) => user.ID === params[1]);
      const classroom = this.tables.Classrooms.find((classroom) => classroom.ID === params[0]);
      if (user && classroom) {
        user.ClassroomID = params[0];
        return { changes: 1 };
      }
      return { changes: 0 };
    }
    if (
      query.includes(
        "INSERT INTO TestCases (QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (?, ?, ?, ?, ?)"
      )
    ) {
      const testcase = this.tables.TestCases.find((test_case) => 
        test_case.QuestionID === params[0] && testCase.Input === params[1]);
      if (testcase)
         {throw new Error("Error inserting Test Case");}
      const testCase = {
        ID: this.nextID.TestCases++,
        QuestionID: params[0],
        Input: params[1],
        Output: params[2],
        Hint: params[3],
        Type: params[4],
      };
      this.tables.TestCases.push(testCase);
      return { lastID: testCase.ID };
    }
    if (
      query.includes(
        "INSERT INTO Answers (StudentID, QuestionID, AttemptNumber, ResponseTime, Response, LLMCode, outcome, AnswerTimestamp) VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)"
      )
    ) {
      const answer = {
        ID: this.nextID.Answers++,
        QuestionID: params[0],
        StudentID: params[1],
        Response: params[2],
        outcome: params[3],
        AnswerTimestamp: params[4],
        CURRENT_TIMESTAMP: params[5],
        LLMCode: params[6],
      };
      this.tables.Answers.push(answer);
      return { lastID: answer.ID };
    }

    //Quizzes
    if (query.includes("INSERT INTO Quizzes (ID, ClassroomID, Title, questionID)")) {
      const quiz = {
        ID: this.nextID.Quizzes++,
        ClassroomID: params[1],
        Title: params[2],
        questionID: params[3],
      };
      this.tables.Quizzes.push(quiz);
      return { lastID: quiz.ID };
    }
    if (query.includes('INSERT INTO Quizzes (ID, QuestionID, Title, ClassroomID)')) {
      const [quizID, questionID, title, classroomID] = params;
      const quiz = { ID: quizID, QuestionID: questionID, Title: title, ClassroomID: classroomID };
      this.tables.Quizzes.push(quiz);
      return { lastID: quizID, changes: 1 };
    }
    if (query.includes('DELETE FROM Quizzes WHERE ID=')) {
      const quizID = params[0];
      const originalLength = this.tables.Quizzes.length;
      this.tables.Quizzes = this.tables.Quizzes.filter(quiz => quiz.ID !== quizID);
      return { changes: originalLength - this.tables.Quizzes.length };
    }

    return {};
  }

  reset() {
    this.tables = {
      Users: [],
      Questions: [],
      Answers: [],
      Classrooms: [],
      TestCases: [],
      Quizzes: [],
    };
    this.nextID = {
      Users: 1,
      Questions: 1,
      Answers: 1,
      Classrooms: 1,
      TestCases: 1,
      Quizzes: 1,
    };
  }
}

async function openConnection() {
  return new InMemoryDB();
}

async function closeConnection(db) {
  await db.close();
  console.log("closed");
}

class Data {
  constructor(db = "none") {
    if (db === "none") {
      this.dbPromise = openConnection();
    } else {
      this.dbPromise = Promise.resolve(db);
    }
  }

  async getDb() {
    if (!this.db) {
      this.db = await this.dbPromise;
    }
    return this.db;
  }

  //API #1: Check if credentials exist. If it does, return user ID. Otherwise, return false
  async doCredentialsExist(username, passhash) {
    try {
      const db = await this.getDb();
      const checkExistenceQuery = `
          SELECT * FROM Users WHERE Username=? AND Passhash=?;
        `;
      const rows = await db.all(checkExistenceQuery, [username, passhash]);
      return rows.length > 0 ? rows[0].ID : null;
    } catch (err) {
      console.log(err);
      throw err;
    }
  }

  //API #2: Get user
  async getUser(Id) {
    try {
      const db = await this.getDb();
      const getHeadersQuery = `
              SELECT * FROM Users WHERE ID=?;
          `;
      const rows = await db.all(getHeadersQuery, [Id]);
      return rows;
    } catch (err) {
      console.log(err);
      throw err;
    }
  }

  //API #3: Insert user
  async insertUser(Role, Username, Passhash, email) {
    try {
      const db = await this.getDb();
      const insertUserQuery = `
              INSERT INTO Users (Role, Username, Passhash, Email)
              VALUES (?, ?, ?, ?)
              RETURNING *;
          `;
      const stmnt = await db.run(insertUserQuery, [
        Role,
        Username,
        Passhash,
        email,
      ]);
      return stmnt.lastID > 0;
    } catch (err) {
      console.log(err);
      return false;
    }
  }

  //API #4: Update user
  //Optional parameters are -1
  async updateUser(Id, Username, Passhash, Email) {
    try {
      const db = await this.getDb();
      const checkExistenceQuery = `
              SELECT * FROM Users WHERE ID=?;
          `;
      const rows = await db.all(checkExistenceQuery, [Id]);
      if (rows.length === 0) return false;
      if ((Username == -1) & (Passhash == -1) & (Email == -1)) {
        return false;
      }

      let conditions = [];
      if (Username !== -1) {
        conditions.push("Username=?");
      }
      if (Passhash !== -1) {
        conditions.push("Passhash=?");
      }
      if (Email !== -1) {
        conditions.push("Email=?");
      }
      const setClause =
        conditions.length > 0 ? "SET " + conditions.join(", ") : "";
      const updateUserQuery = `UPDATE Users ${setClause} WHERE ID=?;`;
      const values = [Username, Passhash, Email, Id].filter(
        (val) => val !== -1
      );
      const stmnt = await db.run(updateUserQuery, values);
      return stmnt.changes > 0;
    } catch (err) {
      console.log(err);
      return false;
    }
  }

  //API #5: Get question headers
  async getQuestionHeaders() {
    try {
      const db = await this.getDb();
      const getHeadersQuery = `
              SELECT Title, Difficulty FROM Questions;
          `;
      const rows = await db.all(getHeadersQuery);
      return rows;
    } catch (err) {
      console.log(err);
      throw err;
    }
  }

  //API #6: Get question by ID
  async getQuestionByID(Id) {
    try {
      const db = await this.getDb();
      const getHeadersQuery = `
              SELECT * FROM Questions WHERE ID=?;
          `;
      const rows = await db.all(getHeadersQuery, [Id]);
      return rows;
    } catch (err) {
      console.log(err);
      throw err;
    }
  }

  //API #7: Insert question
  async insertQuestion(
    ClassroomId,
    Title,
    Prompt,
    TimeLimit,
    Difficulty,
    Topic
  ) {
    try {
      const db = await this.getDb();
      const checkExistenceQuery = `
              SELECT * FROM Classrooms WHERE ID=?;
          `;
      const rows = await db.all(checkExistenceQuery, [ClassroomId]);
      if (rows.length === 0) return false;

      const insertQuestionQuery = `
              INSERT INTO Questions (ClassroomId, Title, Prompt, TimeLimit, Difficulty, Topic)
              VALUES (?, ?, ?, ?, ?, ?)
              RETURNING *;
          `;
      const stmnt = await db.run(insertQuestionQuery, [
        ClassroomId,
        Title,
        Prompt,
        TimeLimit,
        Difficulty,
        Topic,
      ]);
      return stmnt.lastID > 0;
    } catch (err) {
      console.log(err);
      throw err;
    }
  }

  //API #8: Update question
  async updateQuestion(Id, Title, Prompt, TimeLimit) {
    try {
      const db = await this.getDb();
      const checkExistenceQuery = `
              SELECT * FROM Questions WHERE ID=?;
          `;
      const rows = await db.all(checkExistenceQuery, [Id]);
      if (rows.length === 0) return false;
      if ((Title == -1) & (Prompt == -1) & (TimeLimit == -1)) {
        console.log("no parameters");
        return false;
      }
      let conditions = [];
      if (Title !== -1) {
        conditions.push("Title=?");
      }
      if (Prompt !== -1) {
        conditions.push("Prompt=?");
      }
      if (TimeLimit !== -1) {
        conditions.push("TimeLimit=?");
      }
      const setClause =
        conditions.length > 0 ? "SET " + conditions.join(", ") : "";
      const updateQuestionQuery = `UPDATE Questions ${setClause} WHERE ID=?;`;
      const values = [Title, Prompt, TimeLimit, Id].filter((val) => val !== -1);
      const stmnt = await db.run(updateQuestionQuery, values);
      return stmnt.changes > 0;
    } catch (err) {
      console.log(err);
      throw err;
    }
  }

  //API #9: Delete question
  async deleteQuestion(Id) {
    try {
      const db = await this.getDb();
      const checkExistenceQuery = `
            SELECT * FROM Questions WHERE ID=?;
        `;
      const rows = await db.all(checkExistenceQuery, [Id]);
      if (rows.length === 0) return false;

      const deleteQuestionQuery = `
            DELETE FROM Questions WHERE ID=?;
        `;
      const stmnt = await db.run(deleteQuestionQuery, [Id]);
      return stmnt.changes > 0;
    } catch (err) {
      console.log(err);
      throw err;
    }
  }

  //API #10: Get answers
  async getAnswers(questionId, studentId, attempt_number) {
    try {
      const db = await this.getDb();
      let conditions = [];
      if (questionId !== -1) {
        conditions.push("QuestionID=?");
      }
      if (studentId !== -1) {
        conditions.push("StudentID=?");
      }
      if (attempt_number !== -1) {
        conditions.push("AttemptNumber=?");
      }
      const whereClause =
        conditions.length > 0 ? "WHERE " + conditions.join(" AND ") : "";
      const getAnswersQuery = `SELECT * FROM Answers ${whereClause};`;
      const values = [questionId, studentId, attempt_number].filter(
        (val) => val !== -1
      );
      const rows = await db.all(getAnswersQuery, values);
      return rows;
    } catch (err) {
      console.log(err);
      throw err;
    }
  }

  //API #13: Get classroom by ID
  async getClassroomByID(Id) {
    try {
      const db = await this.getDb();
      const getHeadersQuery = `
              SELECT * FROM Classrooms WHERE ID=?;
          `;
      const rows = await db.all(getHeadersQuery, [Id]);
      return rows;
    } catch (err) {
      console.log(err);
      throw err;
    }
  }
  
  //API #14: Insert classroom
  async insertClassroom(teacherId) {
      try {
          const db = await this.getDb();
          const checkExistenceQuery = `
              SELECT * FROM Users WHERE ID=? AND Role="Educator";
          `;
          const rows = await db.all(checkExistenceQuery, [teacherId]);
          if (rows.length === 0) return false;

          const insertClassroomQuery = `
              INSERT INTO Classrooms (EducatorId) VALUES (?) RETURNING *;
          `;
          const stmnt = await db.run(insertClassroomQuery, [teacherId]);
          return stmnt.lastID > 0;
      } catch (err) {
          console.log(err);
          throw err;
      }
  }

  //API #15: Delete classroom
  async deleteClassroom(Id) {
      try {
          const db = await this.getDb();
          const checkExistenceQuery = `
              SELECT * FROM Classrooms WHERE ID=?;
          `;
          const rows = await db.all(checkExistenceQuery, [Id]);
          if (rows.length === 0) return false;

          const deleteClassroomQuery = `
              DELETE FROM Classrooms WHERE ID=?;
          `;
          const stmnt = await db.run(deleteClassroomQuery, [Id]);
          return stmnt.changes > 0;
      } catch (err) {
          console.log(err);
          throw err;
      }
  }

  //API #16: Add join code
  async addJoinCode(classroomCode, classroomId) {
      try {
          const db = await this.getDb();
          const checkExistenceQuery = `
              SELECT * FROM Classrooms WHERE ID=?;
          `;
          const rows = await db.all(checkExistenceQuery, [classroomId]);
          if (rows.length === 0) return false;

          const updateClassroomQuery = `
              UPDATE Classrooms SET JoinCode=? WHERE ID=?;
          `;
          const stmnt = await db.run(updateClassroomQuery, [classroomCode, classroomId]);
          return stmnt.changes > 0;
      } catch (err) {
          console.log(err);
          throw err;
      }
  }

  //API #17: Join classroom
  async joinClassroom(userId, classroomCode) {
      try {
          const db = await this.getDb();
          const getClassroomQuery = `
              SELECT * FROM Classrooms WHERE JoinCode=?;
          `;
          const rows = await db.all(getClassroomQuery, [classroomCode]);
          if (rows.length === 0) return false;

          const insertClassroomQuery = `
              UPDATE USERS SET ClassroomID=? WHERE ID=?;
          `;
          const stmnt = await db.run(insertClassroomQuery, [rows[0].ID, userId]);
          return stmnt.changes > 0;
      } catch (err) {
          console.log(err);
          throw err;
      }
  }

  //API #18: Get test cases by question ID
  async getTestCaseByQuestionID(questionID) {
      try {
          const db = await this.getDb();
          const getCasesQuery = `
              SELECT * FROM TestCases WHERE QuestionID=?;
          `;
          const rows = await db.all(getCasesQuery, [questionID]);
          return rows;
      } catch (err) {
          console.log(err);
          throw err;
      }
  }

  //API #19: Insert test case
  async insertTestCase(questionId, input, expectedOutput, hint, inputType) {
      try {
          const db = await this.getDb();
          const checkExistenceQuery = `
              SELECT * FROM Questions WHERE ID=?;
          `;
          const rows = await db.all(checkExistenceQuery, [questionId]);
          if (rows.length === 0) return false;

          const insertTestCaseQuery = `
              INSERT INTO TestCases (QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (?, ?, ?, ?, ?) RETURNING *;
          `;
          const stmnt = await db.run(insertTestCaseQuery, [questionId, input, expectedOutput, hint, inputType]);
          return stmnt.lastID > 0;
      } catch (err) {
          throw new Error("Error inserting Test Case");
      }
  }

  //API #20: Add attempt

  async addAttempt(questionId, userId, response, outcome, timeStarted, currTime, LLMCode) {
      try {
          const db = await this.getDb();
          const checkExistenceQuery = `
              SELECT * FROM Questions WHERE ID=?;
          `;
          const rows = await db.all(checkExistenceQuery, [questionId]);
          if (rows.length === 0) return false;

          const attemptQuery = `SELECT * FROM Answers WHERE questionId=? AND StudentID=?`;
          const attemptRows = await db.all(attemptQuery, [questionId, userId]);
          const attemptNumber = attemptRows.length + 1;
          
          const responseTime = (currTime - timeStarted)/1000;
          

          const insertAttemptQuery = `
              INSERT INTO Answers (StudentID, QuestionID, AttemptNumber, ResponseTime, Response, LLMCode, outcome, AnswerTimestamp) VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP) RETURNING *;
          `;
          const stmnt = await db.run(insertAttemptQuery, [userId, questionId, attemptNumber, responseTime, response,LLMCode , outcome]);
          return stmnt.lastID > 0;
      } catch (err) {
          console.log(err);
          throw err;
      }
  }

  async doesClassroomExist(classroomID) {
    try {
        const db = await this.getDb();
        const checkExistenceQuery = `
            SELECT * FROM Classrooms WHERE ID=?;
        `;
        const rows = await db.all(checkExistenceQuery, [classroomID]);
        return(rows.length > 0);
    } catch (err) {
        console.log(err);
        throw err;
    }
  }
  
  async getQuizzes() {
      try {
          const db = await this.getDb();
          const getQuizzes = `
              SELECT DISTINCT ID, Title FROM Quizzes;
          `;
          const rows = await db.all(getQuizzes);
          return rows;
      } catch (err) {
          console.log(err);
          throw err;
      }
  }

  async getQuiz(quizID) {
      try {
          const db = await this.getDb();
          const getQuiz = `
              SELECT * FROM Quizzes WHERE ID=?;
          `;
          const rows = await db.all(getQuiz, [quizID]);
          return rows;
      } catch (err) {
          console.log(err);
          throw err;
      }
  }

  async createQuiz(classroomID, title, questionID) {
      try {
          const db = await this.getDb();
          const checkExistenceQuery = `
              SELECT * FROM Classrooms WHERE ID=?;
          `;
          const rows = await db.all(checkExistenceQuery, [classroomID]);
          if (rows.length === 0) return false;
          const calculateQuizID = `
              SELECT MAX(ID) FROM Quizzes;
          `;
          var quizID = await db.all(calculateQuizID);
          quizID = quizID[0]["MAX(ID)"] + 1;
          const insertQuizQuery = `
              INSERT INTO Quizzes (ID, ClassroomID, Title, questionID)
              VALUES (?, ?, ?, ?)
              RETURNING *;
          `;
          const stmnt = await db.run(insertQuizQuery, [quizID, classroomID, title, questionID]);
          return quizID;
      } catch (err) {
          console.log(err);
          throw err;
      }  
  }
  
  async addQuestionToQuiz(quizID, questionID, title , classroomID) {
    try {
        const db = await this.getDb();
        const checkExistenceQuery = `
            SELECT * FROM Quizzes WHERE ID=?;
        `;
        const rows = await db.all(checkExistenceQuery, [quizID]);
        if (rows.length === 0) return false;

        const insertQuestionQuery = `
            INSERT INTO Quizzes (ID, QuestionID, Title, ClassroomID)
            VALUES (?, ?, ?, ?)
            RETURNING *;
        `;
        const stmnt = await db.run(insertQuestionQuery, [quizID, questionID, title, classroomID]);
        return stmnt.lastID;
    } catch (err) {
        console.log(err);
        throw err;
    }
  }

  async deleteQuiz(quizID) {
      try {
          const db = await this.getDb();
          const checkExistenceQuery = `
              SELECT * FROM Quizzes WHERE ID=?;
          `;
          const rows = await db.all(checkExistenceQuery, [quizID]);
          if (rows.length === 0) return false;

          const deleteQuizQuery = `
              DELETE FROM Quizzes WHERE ID=?;
          `;
          const stmnt = await db.run(deleteQuizQuery, [quizID]);
          return stmnt.changes > 0;
      } catch (err) {
          console.log(err);
          throw err;
      }
  }

  async getQuizQuestions(quizID) {
      try {
          const db = await this.getDb();
          // Fetch the question IDs for the given quiz
          const getQuestionIDs = `
              SELECT QuestionID FROM Quizzes WHERE ID=?;
          `;
          const questionIDs = await db.all(getQuestionIDs, [quizID]);

          if (questionIDs.length === 0) {
              return []; // Return an empty array if no questions found
          }

          // Fetch the question data for each question ID
          const getQuestionData = `
              SELECT * FROM Questions WHERE ID IN (${questionIDs.map(() => '?').join(', ')});
          `;
          const questionData = await db.all(getQuestionData, questionIDs.map(q => q.QuestionID));
          return questionData;
      } catch (err) {
          console.error(err);
          throw err;
      }
    }

}

// Export for testing
export { Data, InMemoryDB };
