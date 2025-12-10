import {expect} from 'chai';
import * as fs from 'fs';
import {dirname, resolve} from 'path';
import { fileURLToPath } from 'url';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import { data } from '../src/appService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

var db = await open({
    filename: ':memory:',
    driver: sqlite3.Database
    });
const sql = fs.readFileSync(resolve(__dirname, '../files/initialize_test_data.sql'), 'utf8'); 
var data_obj;

const db_answers = [
    {StudentID: 3,
        QuestionID: 2,
        AttemptNumber: 1,
        ResponseTime: 300,
        Response: "print the string",
        LLMCode: "def foo(s):\\n\\treturn s",
        Outcome: 0,
        AnswerTimestamp: "2024-07-05 12:34:56"},
    {StudentID: 3,
        QuestionID: 2,
        AttemptNumber: 2,
        ResponseTime: 500,
        Response: "reverse a given string",
        LLMCode: "def foo(s):\\n\\treturn s[::-1]",
        Outcome: 1,
        AnswerTimestamp: "2024-07-05 12:50:56"},
    {StudentID: 4,
        QuestionID: 1,
        AttemptNumber: 5,
        ResponseTime: 600,
        Response: "finds the length of a string",
        LLMCode: "def foo(s):\\n\\treturn len(s)",
        Outcome: 1,
        AnswerTimestamp: "2024-08-05 01:00:00"},
    {StudentID: 6,
        QuestionID: 1,
        AttemptNumber: 30,
        ResponseTime: 14400,
        Response: "how big a thing is",
        LLMCode: "def foo(obj):\\n\\treturn sys.getsizeof(obj)",
        Outcome: 0,
        AnswerTimestamp:"2024-01-01 01:00:00"},
    {StudentID: 6,
        QuestionID: 1,
        AttemptNumber: 40,
        ResponseTime: 15000,
        Response: "please i need to go to medical school",
        LLMCode: "def foo():\\n\\tprint('Sorry, but this is a programming language, not a medical school application portal!')",
        Outcome: 0,
        AnswerTimestamp: "2024-01-01 01:00:00"}];

const db_classrooms = [
    {ID:1,
    EducatorID:1,
    ClassName:"test",
    JoinCode:"123456"},
    {ID:2,
    EducatorID:2,
    ClassName:"CPSC310 S2024",
    JoinCode:"HRXfg"},
    {ID:3,
    EducatorID:5,
    ClassName:"CPSC110 S2024",
    JoinCode:"mXGzl"}
];

const db_test_cases_question_1 = [
    {
      QuestionID: 1,
      Input: '-10 -23',
      ExpectedOutput: '-33',
      Hint: 'should return non-zero, typical 3',
      InputType: 'Integer'
    },
    {
      QuestionID: 1,
      Input: '-5 10',
      ExpectedOutput: '5',
      Hint: 'should return z, typical 4',
      InputType: 'Integer'
    },
    {
      QuestionID: 1,
      Input: '-5 5',
      ExpectedOutput: '0',
      Hint: 'should return zero',
      InputType: 'Integer'
    },
    {
      QuestionID: 1,
      Input: '0 0',
      ExpectedOutput: '0',
      Hint: 'should return zero',
      InputType: 'Integer'
    },
    {
      QuestionID: 1,
      Input: '3 5',
      ExpectedOutput: '8',
      Hint: 'should return non-zero',
      InputType: 'Integer'
    }
  ];

beforeEach(function(done) {
    db.exec(sql);
    data_obj = new data(db);
    done(); 
});

//#1
describe('DoCredentialsExists', function () {
    it('check for (username, password) = ("test", 123456)', async function() {
        const result = await data_obj.doCredentialsExist("test", 123456);
        expect(result).to.equal(1);
    });
    it('check for (username, password) = ("tes", 12346)', async function () {
        const result = await data_obj.doCredentialsExist("tes", 12346);
        expect(result).to.equal(null);
      });
});

//#2:
describe('Get User', function () {
    it('GetUser ID=1', async function() {
        const result = await data_obj.getUser(1);
        const expected = [
            {
              Role: 'Educator',
              ID: 1,
              Email: 'test@gmail.com',
              ClassroomID: -1,
              Username: 'test',
              Passhash: '123456',
              Experience: 1
            }
          ];
        expect(result).to.deep.equal(expected);
    });
    it('GetUser ID Does not Exist ID=100', async function () {
        const result = await data_obj.getUser(100);
        const expected = [];
        expect(result).to.deep.equal(expected);
      });
});

//#3
describe('Add User', function () {
    it('Insert valid user', async function() {
        const result = await data_obj.insertUser("Student", "TestUser23", "1234595", "email@gmail.com");
        expect(result).to.equal(true);
    });
    it('Insert invalid user with duplicate username', async function () {
        const result = await data_obj.insertUser("Student", "test", "1234595", "email@gmail.com");
        expect(result).to.equal(false);
      });
});

//#4:
describe('Update User', function () {
    it('Update user #1', async function() {
        var result = await data_obj.updateUser(1, "updatedusername", "updatedpass", "updatedemail");
        expect(result).to.equal(true);
        result = await data_obj.getUser(1);
        const expected = [
            {
              Role: 'Educator',
              ID: 1,
              Email: 'updatedemail',
              ClassroomID: -1,
              Username: 'updatedusername',
              Passhash: 'updatedpass',
              Experience: 1
            }
          ];
        expect(result).to.deep.equal(expected);
    });
    it('Update user #1 - username only', async function() {
        var result = await data_obj.updateUser(1, "updatedusername", -1, -1);
        expect(result).to.equal(true);
        result = await data_obj.getUser(1);
        const expected = [
            {
              Role: 'Educator',
              ID: 1,
              Email: 'test@gmail.com',
              ClassroomID: -1,
              Username: 'updatedusername',
              Passhash: '123456',
              Experience: 1
            }
          ];
        expect(result).to.deep.equal(expected);
    });
    it('Update user #1 - password only', async function() {
        var result = await data_obj.updateUser(1, -1, "updatedpass", -1);
        expect(result).to.equal(true);
        result = await data_obj.getUser(1);
        const expected = [
            {
              Role: 'Educator',
              ID: 1,
              Email: 'test@gmail.com',
              ClassroomID: -1,
              Username: 'test',
              Passhash: 'updatedpass',
              Experience: 1
            }
          ];
        expect(result).to.deep.equal(expected);
    });
    it('Update user #1 - email only', async function() {
        var result = await data_obj.updateUser(1, -1, -1, "updatedemail");
        expect(result).to.equal(true);
        result = await data_obj.getUser(1);
        const expected = [
            {
              Role: 'Educator',
              ID: 1,
              Email: 'updatedemail',
              ClassroomID: -1,
              Username: 'test',
              Passhash: '123456',
              Experience: 1
            }
          ];
        expect(result).to.deep.equal(expected);
    });
    it('Update user #1 - email + password', async function() {
        var result = await data_obj.updateUser(1, -1, "updatedpass", "updatedemail");
        expect(result).to.equal(true);
        result = await data_obj.getUser(1);
        const expected = [
            {
              Role: 'Educator',
              ID: 1,
              Email: 'updatedemail',
              ClassroomID: -1,
              Username: 'test',
              Passhash: 'updatedpass',
              Experience: 1
            }
          ];
        expect(result).to.deep.equal(expected);
    });
    it('Update nonexistent user', async function () {
        var result = await data_obj.updateUser(100, "updatedusername", "updatedpass", "updatedemail");
        expect(result).to.equal(false);
      });
});

//Delete user?

//#5 + #6
describe('Get Questions', function () {
    it('GetAll', async function() {
        const result = await data_obj.getQuestionHeaders();
        const expected = [
            {ID: 1, Title: 'Warmup', Difficulty: 'Easy' },
            {ID: 2, Title: 'A Stringy Problem', Difficulty: 'Easy' },
            {ID: 3, Title: 'String Theory', Difficulty: 'Medium' },
          ]
          expect(result).to.deep.equal(expected);
    });
    it('Get Question #1', async function () {
        const result = await data_obj.getQuestionByID(1)
        const expected = [
            {ID: 1,
            ClassroomID: -1,
            Title: "Warmup",
            Prompt: "def foo(x: int,y: int): \\n\\treturn(x + y)",
            TimeLimit: 5,
            Difficulty: "Easy",
            Topic: "Numbers"}];
        expect(result).to.deep.equal(expected);
      });
      it('Get Invalid Question', async function () {
        const result = await data_obj.getQuestionByID(100)
        expect(result).to.deep.equal([]);
      });
});

//#7
describe('Add Questions', function () {
    it('Insert valid question', async function() {
        const result = await data_obj.insertQuestion(1, "testQuestion", "testPrompt", 100, "Hard", "testTopic");
        expect(result).to.equal(4);
    });
});

//#8
describe('Update Question', function () {
    it('Update Question #1', async function() {
        var result = await data_obj.updateQuestion(1,"updatedTitle", "updatedPrompt", 100);
        expect(result).to.equal(true);
        result = await data_obj.getQuestionByID(1);
        const expected = [
            {ID: 1,
            ClassroomID: -1,
            Title: "updatedTitle",
            Prompt: "updatedPrompt",
            TimeLimit: 100,
            Difficulty: "Easy",
            Topic: "Numbers"}];
        expect(result).to.deep.equal(expected);
    });
    it('Update Question #1 - Title Only', async function() {
        var result = await data_obj.updateQuestion(1,"updatedTitle", -1 , -1);
        expect(result).to.equal(true);
        result = await data_obj.getQuestionByID(1);
        const expected = [
            {ID: 1,
            ClassroomID: -1,
            Title: "updatedTitle",
            Prompt: "def foo(x: int,y: int): \\n\\treturn(x + y)",
            TimeLimit: 5,
            Difficulty: "Easy",
            Topic: "Numbers"}];
        expect(result).to.deep.equal(expected);
    });
    it('Update Question #1 - Prompt Only', async function() {
        var result = await data_obj.updateQuestion(1,-1, "updatedPrompt", -1);
        expect(result).to.equal(true);
        result = await data_obj.getQuestionByID(1);
        const expected = [
            {ID: 1,
            ClassroomID: -1,
            Title: "Warmup",
            Prompt: "updatedPrompt",
            TimeLimit: 5,
            Difficulty: "Easy",
            Topic: "Numbers"}];
        expect(result).to.deep.equal(expected);
    });
    it('Update Question #1 - Time Limit Only', async function() {
        var result = await data_obj.updateQuestion(1,-1, -1, 100);
        expect(result).to.equal(true);
        result = await data_obj.getQuestionByID(1);
        const expected = [
            {ID: 1,
            ClassroomID: -1,
            Title: "Warmup",
            Prompt: "def foo(x: int,y: int): \\n\\treturn(x + y)",
            TimeLimit: 100,
            Difficulty: "Easy",
            Topic: "Numbers"}];
        expect(result).to.deep.equal(expected);
    });
});

//#9
describe('Delete Questions', function () {
    it('Delete question #1', async function() {
        var result = await data_obj.deleteQuestion(1);
        expect(result).to.equal(true);
        result = await data_obj.getQuestionByID(1);
        expect(result).to.deep.equal([]);
    });
    it('Delete invalid question', async function() {
        const result = await data_obj.deleteQuestion(100);
        expect(result).to.equal(false);
    });
});

//#10
describe('Get Answers', function() {
    it('Get all answers', async function() {
        var result = await data_obj.getAnswers(-1,-1,-1);
        expect(result).to.deep.equal(db_answers);
    });
    it('Get answers by attempt number', async function() {
        var result = await data_obj.getAnswers(-1,-1,1);
        expect(result).to.deep.equal(db_answers.slice(0,1));
    });
    it('Get answers by student ID - #3', async function() {
        var result = await data_obj.getAnswers(-1,3,-1);
        expect(result).to.deep.equal(db_answers.slice(0,2));
    });
    it('Get answers by question ID only - #2', async function() {
        var result = await data_obj.getAnswers(2,-1,-1);
        expect(result).to.deep.equal(db_answers.slice(0,2));
    });
    it('Combined query - by question ID and student ID - #1/#6', async function() {
        var result = await data_obj.getAnswers(1,6,-1);
        expect(result).to.deep.equal(db_answers.slice(3,5));
    });
});

//#11 -> Add Answers

//#12 -> Delete Answers

//#13
describe('Get Classrooms by ID', function () {
    it('Get classroom #1', async function() {
        const result = await data_obj.getClassroomByID(1);
        expect(result).to.deep.equal(db_classrooms.slice(0,1));
    });
      it('Get Invalid Classroom', async function () {
        const result = await data_obj.getClassroomByID(100);
        expect(result).to.deep.equal([]);
      });
});

//#14
describe('Add Classrooms', function () {
    it('Insert classroom with valid educator id', async function() {
        var result = await data_obj.insertClassroom(1)
        expect(result).to.equal(true);
        result = await data_obj.getClassroomByID(4);
        const expected = [
            {ID:4,
            EducatorID:1,
            ClassName:"DEFAULT CLASS",
            JoinCode:"EMPTY"}];
        expect(result).to.deep.equal(expected);
    });
    it('Insert classroom with invalid educator id', async function() {
        var result = await data_obj.insertClassroom(100)
        expect(result).to.equal(false);
    });
});

//#15
describe('Delete Classrooms', function () {
    it('Delete classroom #1', async function() {
        var result = await data_obj.deleteClassroom(1);
        expect(result).to.equal(true);
        result = await data_obj.getClassroomByID(1);
        expect(result).to.deep.equal([]);
    });
    it('Delete invalid classroom', async function() {
        const result = await data_obj.deleteClassroom(100);
        expect(result).to.equal(false);
    });
});

//#16
describe('Add Join Codes', function () {
    it('Add join code to classroom #1', async function() {
        var result = await data_obj.addJoinCode("testCode", 1)
        expect(result).to.equal(true);
        result = await data_obj.getClassroomByID(1);
        const expected = db_classrooms.slice(0,1);
        expected[0]['JoinCode'] = "testCode";
        expect(result).to.deep.equal(expected);
    });
    it('Add join code to invalid classroom', async function() {
        var result = await data_obj.insertClassroom("testCode", 100)
        expect(result).to.equal(false);
    });
    it('Add duplicate join code to classroom #1', async function() {
        var result = await data_obj.insertClassroom("HRXfg", 1)
        expect(result).to.equal(false);
    });
});


//#17
describe('Join Classroom', function () {
    it('Valid student #3 joins valid classroom #1', async function() {
        var result = await data_obj.joinClassroom(3,"123456");
        expect(result).to.equal(true);
        result = await data_obj.getUser(3);
        const expected = [
            {
              Role: 'Student',
              ID: 3,
              Email: "mid.student@student.ubc.ca",
              ClassroomID: 1,
              Username: "mstudent",
              Passhash: "IKnowCode",
              Experience: 3
            }
          ];
        expect(result).to.deep.equal(expected);
    });
    it('Valid student #3 joins invalid classroom', async function() {
        var result = await data_obj.joinClassroom(3,"invalidJoinCode");
        expect(result).to.equal(false);
    });
    it('Invalid student #100 joins valid classroom #1', async function() {
        var result = await data_obj.joinClassroom(100,"HRXfg");
        expect(result).to.equal(false);
    });
});

describe('Get Classrooms By Educator', function () {
    it('Get test cases for  educator #5', async function() {
        const result = await data_obj.getClassroomsForEducator(5);
        const expected = [
            {
              ID: 3,
              EducatorID: 5,
              ClassName: "CPSC110 S2024",
              JoinCode: "mXGzl",
            }
          ];
        expect(result).to.deep.equal(expected);
    });
      it('Get classrooms for invalid educator id', async function () {
        const result = await data_obj.getClassroomsForEducator(100);
        expect(result).to.equal(null);
      });
});

//#18
describe('Get Test cases by question ID', function () {
    it('Get test cases for  question #1', async function() {
        const result = await data_obj.getTestCaseByQuestionID(1);
        expect(result).to.deep.equal(db_test_cases_question_1);
    });
      it('Get test cases by invalid question ID', async function () {
        const result = await data_obj.getTestCaseByQuestionID(100);
        expect(result).to.deep.equal([]);
      });
});


//#19
describe('Add Test Cases', function () {
    it('Add valid test case for valid question #1', async function() {
        var result = await data_obj.insertTestCase(1, "0 1", "1", "should return a positive integer >= inputs", "Integer");
        expect(result).to.equal(true);
        result = await data_obj.getTestCaseByQuestionID(1);
        const expected = db_test_cases_question_1
        expected.splice(4,0, {
            QuestionID: 1,
            Input: '0 1',
            ExpectedOutput: '1',
            Hint: 'should return a positive integer >= inputs',
            InputType: 'Integer'});
        console.log(expected);
        expect(result).to.deep.equal(expected);
    });
    it('Add valid test case for invalid question ID', async function() {
        var result = await data_obj.insertTestCase(100, "0 1", "1", "should return a positive integer >= inputs", "Integer");
        expect(result).to.equal(false);
    });
    it('Add invalid test case for valid question ID ', async function() {
        try {
            await data_obj.insertTestCase(1, "0 0", "0", "should return a positive integer >= inputs", "Integer");
        } catch (err) {
            expect(err).to.deep.equal(new Error("Error inserting Test Case"));
        }
    });
});

describe('Does Classroom Exist', function () {
    it('check for classroom #2', async function() {
        const result = await data_obj.doesClassroomExist(2);
        expect(result).to.equal(true);
    });
    it('invalid classroom', async function () {
        const result = await data_obj.doesClassroomExist(100)
        expect(result).to.equal(false);
      });
});

describe('Get Student Statistics', function () {
    it('check statistics for student #1', async function() {
        const result = await data_obj.getStudentStatistics(3);
        const expected = [
            {
                student:[
                {ID:3,
                   Name: "mstudent",
                   TotalQuestion:1,
                   TotalAttempt:2,
                   pcntPassedQuestion:100,
                   pcntPassedAttempt:50,
                   avgResponseTime:400
                }],
                question:[
                    {ID:1,
                        Name: "Warmup",
                        TotalQuestion:0,
                        TotalAttempt:0,
                        pcntPassedQuestion:null,
                        pcntPassedAttempt:null,
                        avgResponseTime:null
                     },
                     {ID:2,
                        Name: "A Stringy Problem",
                        TotalQuestion:1,
                        TotalAttempt:2,
                        pcntPassedQuestion:100,
                        pcntPassedAttempt:50,
                        avgResponseTime:400
                     },
                     {ID:3,
                        Name: "String Theory",
                        TotalQuestion:0,
                        TotalAttempt:0,
                        pcntPassedQuestion:null,
                        pcntPassedAttempt:null,
                        avgResponseTime:null
                     }
                ]}
            ];
        expect(result).to.deep.equal(expected);
    });
});

describe('Get Classroom Statistics', function () {
    it('check statistics for classroo #2', async function() {
        const result = await data_obj.getClassroomStatistics(2);
        const expected = [
            {student:[
                {ID:3,
                   Name: "mstudent",
                   TotalQuestion:1,
                   TotalAttempt:2,
                   pcntPassedQuestion:100,
                   pcntPassedAttempt:50,
                   avgResponseTime:400
                },
                {ID:4,
                    Name: "nstudent",
                    TotalQuestion:1,
                    TotalAttempt:1,
                    pcntPassedQuestion:100,
                    pcntPassedAttempt:100,
                    avgResponseTime:600
                 },
            ],
            question:[
                {ID:1,
                    Name: "Warmup",
                    TotalQuestion:1,
                    TotalAttempt:1,
                    pcntPassedQuestion:100,
                    pcntPassedAttempt:100,
                    avgResponseTime:600
                 },
                 {ID:2,
                    Name: "A Stringy Problem",
                    TotalQuestion:1,
                    TotalAttempt:2,
                    pcntPassedQuestion:100,
                    pcntPassedAttempt:50,
                    avgResponseTime:400
                 },
                 {ID:3,
                    Name: "String Theory",
                    TotalQuestion:0,
                    TotalAttempt:0,
                    pcntPassedQuestion:null,
                    pcntPassedAttempt:null,
                    avgResponseTime:null
                 }
        
            ]}
        ];
        expect(result).to.deep.equal(expected);
    });
});