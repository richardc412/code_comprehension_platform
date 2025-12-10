import { expect } from "https://unpkg.com/chai/chai.js";
import { Data, InMemoryDB } from "./mock_app_service.js";

const db_answers = [
  {StudentID:3, QuestionID:2, AttemptNumber:1, ResponseTime:300, Outcome:0},
{StudentID:3, QuestionID:2, AttemptNumber:2, ResponseTime:500, Outcome:1},
{StudentID:4, QuestionID:1, AttemptNumber:5, ResponseTime:600, Outcome:1},
{StudentID:6, QuestionID:1, AttemptNumber:30, ResponseTime:14400, Outcome:0},
{StudentID:6, QuestionID:1, AttemptNumber:40, ResponseTime:15000, Outcome:0}]

describe("appService", function () {
  let data;
  let db;

  beforeEach(async function () {
    db = new InMemoryDB();
    db.tables.Users.push(
      {ID: 1,Username: "testuser",Passhash: "testhash"},
      {ID: 3,Username: "mstudent",Passhash: "IKnowCode"},
      {ID: 4,Username: "nstudent",Passhash: "SendHelp"}
    );
    db.tables.Questions.push(
      {ID: 1,
      Title: "Warmup",
      Difficulty: "Easy",
      ClassroomId: 1,
      Prompt: "Prompt1",
      TimeLimit: 30,
      Topic: "Topic1",
    },
    {ID: 2,
      Title: "A Stringy Problem",
      Difficulty: "Easy",
      ClassroomId: 1,
      Prompt: "Prompt1",
      TimeLimit: 30,
      Topic: "Topic1",
    },
    {ID: 3,
      Title: "String Theory",
      Difficulty: "Easy",
      ClassroomId: 1,
      Prompt: "Prompt1",
      TimeLimit: 30,
      Topic: "Topic1",
    });
    db.tables.Classrooms.push(
      {ID: 1, JoinCode: "ABC123"},
      {ID: 2, JoinCode: "HRXfg"},
      {ID: 3, JoinCode: "mXGzl"});
    for (const ans in db_answers) {db.tables.Answers.push(ans);}
    db.tables.TestCases.push(
      {
        ID: 1,
        QuestionID:2,
        Input:"input",
        Output:"output",
        Hint:"hint",
        Type:"type"}
    )
    db.tables.Quizzes.push(
      { ID: 1, ClassroomID: 1, Title: "Quiz 1", QuestionID: 1 },
      { ID: 2, ClassroomID: 2, Title: "Quiz 2", QuestionID: 2 }
    );
    data = new Data(db);
  });



  describe("doCredentialsExist", () => {
    it("should return user ID when credentials exist", async function () {
      const result = await data.doCredentialsExist("testuser", "testhash");
      expect(result).to.equal(1);
    });

    it("should return null when credentials do not exist", async function () {
      const result = await data.doCredentialsExist("wronguser", "wronghash");
      expect(result).to.be.null;
    });
  });

  describe("getUser", () => {
    it("should return user data when user ID exists", async function () {
      const result = await data.getUser(1);
      expect(result).to.deep.equal([
        { ID: 1, Username: "testuser", Passhash: "testhash" },
      ]);
    });
  });

  describe("insertUser", () => {
    it("should insert a new user", async function () {
      const result = await data.insertUser(
        "user",
        "newuser",
        "newhash",
        "newuser@example.com"
      );
      expect(result).to.be.true;
      expect(db.tables.Users).to.have.lengthOf(4);
      expect(db.tables.Users.slice(-1)[0]).to.include({
        Username: "newuser",
        Passhash: "newhash",
        Email: "newuser@example.com",
      });
    });
  });

  describe("updateUser", () => {
    it("should update an existing user", async function () {
      const result = await data.updateUser(
        1,
        "updateduser",
        "updatedhash",
        "updated@example.com"
      );
      expect(result).to.be.true;
      expect(db.tables.Users[0]).to.include({
        Username: "updateduser",
        Passhash: "updatedhash",
        Email: "updated@example.com",
      });
    });
  });

  describe("getQuestionHeaders", () => {
    it("should return question headers", async function () {
      const result = await data.getQuestionHeaders();
      expect(result).to.deep.equal([
        { Title: "Warmup", Difficulty: "Easy" },
        { Title: "A Stringy Problem", Difficulty: "Easy" },
        { Title: "String Theory", Difficulty: "Easy" }
      ]);
    });
  });

  describe("getQuestionByID", () => {
    it("should return question data when question ID exists", async function () {
      const result = await data.getQuestionByID(1);
      expect(result).to.deep.equal([
        {
          ID: 1,
          Title: "Warmup",
          Difficulty: "Easy",
          ClassroomId: 1,
          Prompt: "Prompt1",
          TimeLimit: 30,
          Topic: "Topic1",
        },
      ]);
    });
    it('Get Invalid Question', async function () {
      const result = await data.getQuestionByID(100)
      expect(result).to.deep.equal([]);
    });
  });

  describe("insertQuestion", () => {
    it("should insert a new question", async function () {
      const result = await data.insertQuestion(
        1,
        "Question2",
        "Prompt2",
        60,
        "Medium",
        "Topic2"
      );
      expect(result).to.be.true;
      expect(db.tables.Questions).to.have.lengthOf(4);
      expect(db.tables.Questions.slice(-1)[0]).to.include({
        Title: "Question2",
        Prompt: "Prompt2",
        TimeLimit: 60,
        Difficulty: "Medium",
        Topic: "Topic2",
      });
    });
  });

  describe("updateQuestion", () => {
    it("should update an existing question", async function () {
      const result = await data.updateQuestion(
        1,
        "UpdatedQuestion",
        "UpdatedPrompt",
        90
      );
      expect(result).to.be.true;
      expect(db.tables.Questions[0]).to.include({
        Title: "UpdatedQuestion",
        Prompt: "UpdatedPrompt",
        TimeLimit: 90,
      });
    });
  });

  describe('Delete Questions', function () {
    it('Delete question #1', async function() {
        var result = await data.deleteQuestion(1);
        expect(result).to.equal(true);
        result = await data.getQuestionByID(1);
        expect(result).to.deep.equal([]);
    });
    it('Delete invalid question', async function() {
        const result = await data.deleteQuestion(100);
        expect(result).to.equal(false);
    });
});

  describe("getAnswers", () => {
    it("get answers based on parameters", async () => {
      db.tables.Answers.push({
        QuestionID: 1,
        StudentID: 1,
        AttemptNumber: 1
      });
      const result = await data.getAnswers(1, 1, 1);
      console.log(result);
      expect(result).to.have.lengthOf(1);
    });
    it('Get invalid answer', async () => {
      console.log(db_answers[0]);
      db.tables.Answers.push(db_answers[0]);
      const result = await data.getAnswers(5, 3, 0);
      console.log(result);
      expect(result).to.deep.equal([]);
  });
  });

  describe("getClassroomByID", () => {
    it("should get classroom by ID", async () => {
      const result = await data.getClassroomByID(1);
      expect(result).to.have.lengthOf(1);
    });
    it('Get Invalid Classroom', async function () {
      const result = await data.getClassroomByID(100);
      expect(result).to.deep.equal([]);
    });
  });

  describe("insertClassroom", () => {
    it("should insert a classroom", async () => {
      const result = await data.insertClassroom(1);
      expect(result).to.be.true;
      expect(db.tables.Classrooms).to.have.lengthOf(4);
    });

    it("should return false if educator does not exist", async () => {
      const result = await data.insertClassroom(2);
      expect(result).to.be.false;
    });
  });

  describe("deleteClassroom", () => {
    it("should delete a classroom by ID", async () => {
      db.tables.Classrooms.push({ ID: 4, EducatorId: 1 });
      const result = await data.deleteClassroom(1);
      expect(result).to.be.true;
      expect(db.tables.Classrooms).to.have.lengthOf(3);
    });

    it("should return false if classroom does not exist", async () => {
      const result = await data.deleteClassroom(100);
      expect(result).to.be.false;
    });
  });

  describe("addJoinCode", () => {
    it("should add join code to classroom", async () => {
      const result = await data.addJoinCode("ABC123", 1);
      expect(result).to.be.true;
      expect(db.tables.Classrooms[0].JoinCode).to.equal("ABC123");
    });

    it("should return false if classroom does not exist", async () => {
      const result = await data.addJoinCode("ABC123", 100);
      expect(result).to.be.false;
    });

    it('should return false if classroom code is a duplicate', async function() {
      var result = await data.addJoinCode("HRXfg", 1)
      expect(result).to.be.false;
  });
  });

  describe("joinClassroom", () => {
    it("should join a classroom", async () => {
      const result = await data.joinClassroom(1, "ABC123");
      expect(result).to.be.true;
      expect(db.tables.Users[0].ClassroomID).to.equal(1);
    });

    it("should return false if classroom code does not exist", async () => {
      const result = await data.joinClassroom(1, "notexist");
      expect(result).to.be.false;
    });

    it('Invalid student #100 joins valid classroom #1', async function() {
      var result = await data.joinClassroom(100,"HRXfg");
      expect(result).to.be.false;
  });
  });

  describe("getTestCaseByQuestionID", () => {
    it("should get test cases by question ID", async () => {
      db.tables.TestCases.push({ QuestionID: 1 });
      const result = await data.getTestCaseByQuestionID(1);
      expect(result).to.have.lengthOf(1);
    });
    it('Get test cases by invalid question ID', async function () {
      const result = await data.getTestCaseByQuestionID(100);
      expect(result).to.deep.equal([]);
    });
  });

  describe("insertTestCase", () => {
    it("should insert a test case", async () => {
      db.tables.Questions.push({ ID: 1 });
      const result = await data.insertTestCase(
        1,
        "input",
        "output",
        "hint",
        "type"
      );
      expect(result).to.be.true;
      expect(db.tables.TestCases).to.have.lengthOf(2);
    });

    it("should return false if question does not exist", async () => {
      const result = await data.insertTestCase(
        100,
        "input",
        "output",
        "hint",
        "type"
      );
      expect(result).to.be.false;
    });

    it('Add invalid test case for valid question ID ', async function() {
      try {
        const result = await data.insertTestCase(
          2,
          "input",
          "output",
          "hint",
          "type"
        );
      } catch (err) {
          expect(err).to.deep.equal(new Error("Error inserting Test Case"));
      }
  });
  });

  describe("addAttempt", () => {
    it("should add an attempt", async () => {
    //   db.tables.Questions.push({ ID: 1 });
    //   db.tables.Users.push({ ID: 1 });
      const result = await data.addAttempt(
        1,                  //questionId
        1,                  //userId
        "response",         //response
        1,                  //outcome
        Date.now(),         //timeStarted
        Date.now() + 1000,  //currTime
        "LLMCode"           //LLMCode
      );
      expect(result).to.be.true;
      expect(db.tables.Answers).to.have.lengthOf(6);
    });

    it("should return false if question does not exist", async () => {
      const result = await data.addAttempt(
        10,                  //questionId
        1,                  //userId
        "response",         //response
        1,                  //outcome
        Date.now(),         //timeStarted
        Date.now() + 1000,  //currTime
        "LLMCode"           //LLMCode
      );
      expect(result).to.be.false;
    });
  });

  describe('Does Classroom Exist', function () {
    it('check for classroom #2', async function() {
        const result = await data.doesClassroomExist(2);
        expect(result).to.be.true;
    });
    it('invalid classroom', async function () {
        const result = await data.doesClassroomExist(100)
        expect(result).to.be.false;
      });
  });
  
  describe('getQuizzes', function () {
    it('should get all quizzes', async () => {
      // Get all initilized quizzes
      const quizzes = await data.getQuizzes();
  
      expect(quizzes).to.have.length(2);
      expect(quizzes[0].Title).to.equal('Quiz 1');
      expect(quizzes[1].Title).to.equal('Quiz 2');
    });

    it('should return an empty array if no quizzes exist', async () => {
      db.tables.Quizzes = []; // Clear the Quizzes table
      const quizzes = await data.getQuizzes();
      expect(quizzes).to.be.an('array').that.is.empty;
    });
  });

  describe('getQuiz', function () {
    it('should get a specific quiz by ID', async () => {
      const result = await data.getQuiz(1);
  
      expect(result).to.have.length(1);
      expect(result[0].Title).to.equal('Quiz 1');
    });

    it('should return an empty array if the ID does not exist', async () => {
      const quiz = await data.getQuiz(999);
      expect(quiz).to.be.an('array').that.is.empty;
    });
  });

  describe('createQuiz', function () {
    it('should create a new quiz', async () => {
      const quizData = {
        classroomID: 1,
        title: 'New Quiz',
        questionID: 2,
      };
  
      const newQuizID = await data.createQuiz(quizData.classroomID, quizData.title, quizData.questionID);
  
      expect(newQuizID).to.equal(3);
      expect(db.tables.Quizzes).to.have.length(3);
      expect(db.tables.Quizzes[2].Title).to.equal('New Quiz');
    });

    it('should not create a quiz if the classroom does not exist', async () => {
      const quizData = {
        classroomID: 999, // Non-existent classroom
        title: 'New Quiz',
        questionID: 2,
      };

      const newQuizID = await data.createQuiz(quizData.classroomID, quizData.title, quizData.questionID);

      expect(newQuizID).to.be.false;
      expect(db.tables.Quizzes).to.have.length(2);
    });

    it('should handle multiple quiz creation and return correct IDs', async () => {
      await data.createQuiz(1, 'Quiz 3', 1);
      await data.createQuiz(1, 'Quiz 4', 2);
      const quizID = await data.createQuiz(1, 'Quiz 5', 3);
      expect(quizID).to.equal(3); // Should be 3 as the next ID
    });
  });


  describe('addQuestionToQuiz', () => {
    it('should add a new question to an existing quiz and return the quiz ID', async () => {
      const quizID = await data.addQuestionToQuiz(1, 2, 'Quiz 1', 1);
      expect(quizID).to.equal(1);
      const quiz = await data.getQuiz(1);
      expect(quiz[1]).to.deep.include({ ID: 1, Title: 'Quiz 1', ClassroomID: 1, QuestionID: 2 });
    });

    it('should return false if the quiz does not exist', async () => {
      const result = await data.addQuestionToQuiz(999, 103, 'Non-existent Quiz', 1);
      expect(result).to.be.false;
    });

    it('should update quiz title and classroom ID if provided', async () => {
      const quizID = await data.addQuestionToQuiz(1, 2, 'Updated Title', 2);
      expect(quizID).to.equal(1);
      const quiz = await data.getQuiz(1);
      expect(quiz[1]).to.deep.include({ ID: 1, Title: 'Updated Title', ClassroomID: 2, QuestionID: 2 });
    });
  });

  describe("deleteQuiz", () => {
    it("should return true and delete the quiz when it exists", async function () {
      const result = await data.deleteQuiz(1);
      expect(result).to.be.true;

      // Verify the quiz is actually deleted
      const quiz = await data.getQuizzes();
      // console.log("[DEBUG] quiz:", quiz);
      expect(quiz).to.have.lengthOf(1);
      expect(quiz[0]).to.deep.include({ ID: 2, Title: "Quiz 2" });
    });

    it("should return false when the quiz does not exist", async function () {
      const result = await data.deleteQuiz(999);
      expect(result).to.be.false;
    });
  });

  describe("getQuizQuestions", () => {
    it("should return the questions for a given quiz ID", async function () {
      const result = await data.getQuizQuestions(1);
      expect(result).to.have.lengthOf(1);

      const question = result[0];
      expect(question).to.include({
        ID: 1,
        Title: "Warmup",
        Difficulty: "Easy",
        ClassroomId: 1,
        Prompt: "Prompt1",
        TimeLimit: 30,
        Topic: "Topic1"
      });
    });

    it("should return an empty array if no questions are linked to the quiz", async function () {
      const result = await data.getQuizQuestions(999); // Assuming 999 is a non-existing ID
      expect(result).to.be.an('array').that.is.empty;
    });
  });

});