import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import lodash from 'lodash';

sqlite3.verbose();
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export async function openConnection() {
    const db = await open({
        filename: path.resolve(__dirname, '../files/app_data.db'),
        driver: sqlite3.Database
    });
    console.log("opened");
    return db;
}

export async function closeConnection(db) {
    await db.close();
    console.log("closed");
}

export class data {
    constructor(db = "none") {
        if (db == "none") {
            this.dbPromise = openConnection();
            console.log("here");
        }
        else {
            this.dbPromise = db;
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
            console.log(rows);
            console.log(checkExistenceQuery);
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
            const stmnt = await db.run(insertUserQuery, [Role, Username, Passhash, email]);
            console.log(stmnt);
            return stmnt.lastID > 0;
        } catch (err) {
            console.log(err);
            return false;
        }
    }

    //API #4: Get question headers
    async getQuestionHeaders() {
        try {
            const db = await this.getDb();
            const getHeadersQuery = `
                SELECT ID, Title, Difficulty FROM Questions;
            `;
            const rows = await db.all(getHeadersQuery);
            return rows;
        } catch (err) {
            console.log(err);
            throw err;
        }
    }

    //API #5: Get question by ID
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

    //API #6: Insert question
    async insertQuestion(ClassroomId, Title, Prompt, TimeLimit, Difficulty, Topic) {
        try {
            const db = await this.getDb();
    
            // Insert the new question
            const insertQuestionQuery = `
                INSERT INTO Questions (ClassroomId, Title, Prompt, TimeLimit, Difficulty, Topic)
                VALUES (?, ?, ?, ?, ?, ?);
            `;
            const result = await db.run(insertQuestionQuery, [ClassroomId, Title, Prompt, TimeLimit, Difficulty, Topic]);
    
            // Fetch the last inserted question's ID
            if (result.lastID) {
                return result.lastID;
            } else {
                throw new Error('Failed to insert the question.');
            }
        } catch (err) {
            console.error('Error in insertQuestion:', err);
            throw err; // Re-throw the error to ensure it's handled further up the call stack
        }
    }
    

    //API #7: Get answers
    async getAnswers(questionId, studentId, attempt_number) {
        try {
            const db = await this.getDb();
            let conditions = [];
            if (questionId !== -1) {
                conditions.push("QuestionID = ?");
            }
            if (studentId !== -1) {
                conditions.push("StudentID = ?");
            }
            if (attempt_number !== -1) {
                conditions.push("AttemptNumber = ?");
            }
            const whereClause = conditions.length > 0 ? "WHERE " + conditions.join(" AND ") : "";
            const getAnswersQuery = `SELECT * FROM Answers ${whereClause};`;
            const values = [questionId, studentId, attempt_number].filter(val => val !== -1);
            const rows = await db.all(getAnswersQuery, values);
            return rows;
        } catch (err) {
            console.log(err);
            throw err;
        }
    }

    //API #8: Get classroom by ID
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

    //API #9: Insert classroom
    async insertClassroom(teacherId) {
        try {
            const db = await this.getDb();
            const checkExistenceQuery = `
                SELECT * FROM Users WHERE ID=? AND Role="Educator";
            `;
            const rows = await db.all(checkExistenceQuery, [teacherId]);
            if (rows.length === 0) return false;

            const insertClassroomQuery = `
                INSERT INTO Classrooms (EducatorId)
                VALUES (?)
                RETURNING *;
            `;
            const stmnt = await db.run(insertClassroomQuery, [teacherId]);
            return stmnt.lastID > 0;
        } catch (err) {
            console.log(err);
            throw err;
        }
    }

    //API #10: Add join code
    async addJoinCode(classroomCode, classroomId) {
        try {
            const db = await this.getDb();
            const checkExistenceQuery = `
                SELECT * FROM Classrooms WHERE ID=?;
            `;
            const rows = await db.all(checkExistenceQuery, [classroomId]);
            if (rows.length === 0) return false;

            const updateClassroomQuery = `
                UPDATE Classrooms
                SET JoinCode = ?
                WHERE ID=?;
            `;
            const stmnt = await db.run(updateClassroomQuery, [classroomCode, classroomId]);
            return stmnt.changes > 0;
        } catch (err) {
            console.log(err);
            throw err;
        }
    }

    //API #11: Join classroom
    async joinClassroom(userId, classroomCode) {
        try {
            const db = await this.getDb();
            const getClassroomQuery = `
                SELECT * FROM Classrooms WHERE JoinCode=?;
            `;
            const rows = await db.all(getClassroomQuery, [classroomCode]);
            if (rows.length === 0) return false;

            const insertClassroomQuery = `
                UPDATE USERS 
                SET ClassroomID = ?
                WHERE ID = ?;
            `;
            const stmnt = await db.run(insertClassroomQuery, [rows[0].ID, userId]);
            return stmnt.changes > 0;
        } catch (err) {
            console.log(err);
            throw err;
        }
    }

    //API #12: Get questions by classroom ID
    async getClassroomsForEducator(userId){
        try {
            const db = await this.getDb();
            const getClassroomQuery = `
                SELECT * FROM Classrooms WHERE EducatorID=?;
            `;
            const rows = await db.all(getClassroomQuery, [userId]);
            return rows.length > 0 ? rows : null;
        } catch (err) {
            console.log(err);
            throw err;
        }
    }

    //API #13: Get test cases by question ID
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

    //API #14: Insert test case
    async insertTestCase(questionId, input, expectedOutput, hint, inputType) {
        try {
            const db = await this.getDb();
            const checkExistenceQuery = `
                SELECT * FROM Questions WHERE ID=?;
            `;
            const rows = await db.all(checkExistenceQuery, [questionId]);
            if (rows.length === 0) return false;

            const insertTestCaseQuery = `
                INSERT INTO TestCases (QuestionID, Input, ExpectedOutput, Hint, InputType)
                VALUES (?, ?, ?, ?, ?)
                RETURNING *;
            `;
            const stmnt = await db.run(insertTestCaseQuery, [questionId, input, expectedOutput, hint, inputType]);
            return stmnt.lastID > 0;
        } catch (err) {
            throw new Error("Error inserting Test Case");
        }
    }

    //API #15: Add attempt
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
                INSERT INTO Answers (StudentID, QuestionID, AttemptNumber, ResponseTime, Response, LLMCode, outcome,  AnswerTimestamp)
                VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
                RETURNING *;
            `;
            const stmnt = await db.run(insertAttemptQuery, [userId, questionId, attemptNumber, responseTime, response,LLMCode , outcome]);
            return stmnt.lastID > 0;
        } catch (err) {
            console.log(err);
            throw err;
        }
    }


    //--------------------------------------Aggregation----------------------------------------
    //API #16: Clasroom Existence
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

    //API #17: Get student statistics
    async getStudentStatistics(studentID) {
        var res_student = lodash.merge(
            await this.getStudentPassRate(studentID, false),
            await this.getStudentPassRate(studentID, true),
            await this.getStudentAverageResponseTime(studentID));

        var res_question = lodash.merge(
            await this.getQuestionPassRateByStudent(studentID, false),
            await this.getQuestionPassRateByStudent(studentID, true),
            await this.getQuestionsAverageResponseTimeByStudent(studentID));

        return [{"student":res_student, "question":res_question}];
    }

    //API #18: Get classroom statistics
    async getClassroomStatistics(classroomID) {
        if (!await this.doesClassroomExist(classroomID)) {return false};
        var res_student = lodash.merge(
            await this.getStudentPassRateByClass(classroomID, true),
            await this.getStudentPassRateByClass(classroomID, false),
            await this.getStudentAverageResponseTimeByClass(classroomID));
        var res_question = lodash.merge(
            await this.getQuestionPassRateByClass(classroomID, false),
            await this.getQuestionPassRateByClass(classroomID, true),
            await this.getQuestionsAverageResponseTimeByClass(classroomID));
        return [{"student":res_student, "question":res_question}];
    }

    //API #19: Get student pass rate by classroom
    //What percentage of answers by a student are correct?
    //If byTotalAnswers is true, the percentage pass rate will be calculated relative to the total answers submitted.
    //If false, pass rate will be calculated relative to the number of questions answered
    async getStudentPassRateByClass(classroomID, byTotalAnswers) {
        try {
            const db = await this.getDb();
            
            var sourceView = byTotalAnswers ? "v_studentPerformanceByAttempt":"v_studentPerformanceByQuestion";
            var keyword = byTotalAnswers ? "Attempt":"Question";

            const getPassRate = `
                SELECT U.ID, U.Username AS Name, Total AS Total${keyword}, pcntPassed AS pcntPassed${keyword}
                FROM Users U, ${sourceView} V
                WHERE U.ID = V.sid AND U.classroomID = ?;
            `;
            const rows = await db.all(getPassRate, [classroomID]);
            return rows;
        } catch (err) {
            console.log(err);
            throw err;
        }
    }

    //API #19: Get student response time by classroom
    async getStudentAverageResponseTimeByClass(classroomID) {
        try {
            const db = await this.getDb();
            const getResponseTime = ` 
                SELECT U.ID, U.Username AS Name, avgResponseTime
                FROM Users U, v_studentAvgResponseTime V
                WHERE U.ID = V.sid AND U.ClassroomID = ?;
            `;
            const rows = await db.all(getResponseTime, [classroomID]);
            return rows;
        } catch (err) {
            console.log(err);
            throw err;
        }
    }

    //API #20: Get question pass rate by student
    //What percentage of answers by a single student are correct?
    //If byTotalAnswers is true, the percentage pass rate will be calculated relative to the total answers submitted.
    //If false, pass rate will be calculated relative to the number of questions answered
    async getStudentPassRate(studentID, byTotalAnswers) {
        try {
            const db = await this.getDb();
            
            var sourceView = byTotalAnswers ? "v_studentPerformanceByAttempt":"v_studentPerformanceByQuestion";
            var keyword = byTotalAnswers ? "Attempt":"Question";

            const getPassRate = `
                SELECT U.ID, U.Username AS Name, Total AS Total${keyword}, pcntPassed AS pcntPassed${keyword}
                FROM Users U, ${sourceView} V
                WHERE U.ID = V.sid AND U.ID = ?;
            `;
            const rows = await db.all(getPassRate, [studentID]);
            return rows;
        } catch (err) {
            console.log(err);
            throw err;
        }
    }

    //API #21: Get student response time by student
    async getStudentAverageResponseTime(studentID) {
        try {
            const db = await this.getDb();
            const getResponseTime = ` 
                SELECT U.ID, U.Username AS Name, avgResponseTime
                FROM Users U, v_studentAvgResponseTime V
                WHERE U.ID = V.sid AND U.ID = ?;
            `;
            const rows = await db.all(getResponseTime, [studentID]);
            return rows;
        } catch (err) {
            console.log(err);
            throw err;
        }
    }


    //API #22: Get question pass rate by classroom
    //What percentage of answers to a question by students in a given classroom are correct? 
    //If byTotalAnswers is true, the percentage pass rate will be calculated relative to the total answers submitted.
    //If false, pass rate will be calculated relative to the number of distinct students that have responded
    async getQuestionPassRateByClass(classroomID, byTotalAnswers) {
        try {
            const db = await this.getDb();

            var optionalDistinct = byTotalAnswers ? "":"DISTINCT";
            var totalKeyword = byTotalAnswers ? "Attempt":"Question";

            const getPassRate = ` 
                WITH TotalAttempts(qid, num) AS (
                SELECT A.QuestionID, COUNT(${optionalDistinct} A.StudentID)
                FROM Answers A, Users U
                WHERE A.StudentID = U.ID AND U.ClassroomID = ?
                GROUP BY A.QuestionID),

                SuccessfulAttempts(qid, num) AS (
                SELECT A.QuestionID, COUNT(${optionalDistinct} A.StudentID)
                FROM Answers A, Users U
                WHERE A.StudentID = U.ID AND A.Outcome = 1 AND U.ClassroomID = ? 
                GROUP BY A.QuestionID),

                TotalAttemptsAllClassrooms(qid, title, num) AS (
                SELECT Questions.ID, Questions.Title, CASE WHEN num IS NULL THEN 0 ELSE num END
                FROM Questions
                LEFT JOIN TotalAttempts TA ON Questions.ID = TA.qid)
                
                SELECT TA.qid AS ID, TA.title AS Name, CAST(SA.num AS FLOAT) / TA.num * 100.0 AS pcntPassed${totalKeyword}, TA.num AS Total${totalKeyword}
                FROM TotalAttemptsAllClassrooms TA
                LEFT JOIN SuccessfulAttempts SA ON TA.qid = SA.qid

            `;

            const rows = await db.all(getPassRate, [classroomID, classroomID]);
            return rows;
        } catch (err) {
            console.log(err);
            throw err;
        }
    }

    //API #23: Get question pass rate by student
    //What percentage of answers to a question by students in a given classroom are correct? 
    //If byTotalAnswers is true, the percentage pass rate will be calculated relative to the total answers submitted.
    //If false, pass rate will be calculated relative to the number of distinct students that have responded
    async getQuestionPassRateByStudent(studentID, byTotalAnswers) {
        try {
            const db = await this.getDb();

            var optionalDistinct = byTotalAnswers ? "":"DISTINCT";
            var totalKeyword = byTotalAnswers ? "Attempt":"Question";

            const getPassRate = ` 
                WITH TotalAttempts(qid, num) AS (
                SELECT A.QuestionID, COUNT(${optionalDistinct} A.QuestionID)
                FROM Answers A
                WHERE A.StudentID = ?
                GROUP BY A.QuestionID),

                SuccessfulAttempts(qid, num) AS (
                SELECT A.QuestionID, COUNT(${optionalDistinct} A.QuestionID)
                FROM Answers A
                WHERE A.Outcome = 1 AND A.StudentID = ? 
                GROUP BY A.QuestionID),

                TotalAttemptsAllQuestions(qid, title, num) AS (
                SELECT Questions.ID, Questions.Title, CASE WHEN num IS NULL THEN 0 ELSE num END
                FROM Questions
                LEFT JOIN TotalAttempts TA ON Questions.ID = TA.qid)
                
                SELECT TA.qid AS ID, TA.title AS Name, CAST(SA.num AS FLOAT) / TA.num * 100.0 AS pcntPassed${totalKeyword}, TA.num AS Total${totalKeyword}
                FROM TotalAttemptsAllQuestions TA
                LEFT JOIN SuccessfulAttempts SA ON TA.qid = SA.qid

            `;

            const rows = await db.all(getPassRate, [studentID, studentID]);
            return rows;
        } catch (err) {
            console.log(err);
            throw err;
        }
    }

    //API #24: Get question average response time by student
    async getQuestionsAverageResponseTimeByStudent(studentID) {
        try {
            const db = await this.getDb();
            const getResponseTime = ` 
                WITH ResponseTimes(sid, avgResponseTime) AS (
                SELECT A.QuestionID, AVG(A.ResponseTime)
                FROM Answers A
                WHERE A.StudentID = ?
                GROUP BY A.QuestionID)

                SELECT Q.ID AS ID, Q.Title AS Name, RT.avgResponseTime AS avgResponseTime
                FROM Questions Q
                LEFT JOIN ResponseTimes RT ON Q.ID = RT.sid
            `;
            const rows = await db.all(getResponseTime, [studentID]);
            return rows;
        } catch (err) {
            console.log(err);
            throw err;
        }
    }

    //API #25: Get question average response time by classroom
    async getQuestionsAverageResponseTimeByClass(classroomID) {
        try {
            const db = await this.getDb();
            const getResponseTime = ` 
                WITH ResponseTimes(sid, avgResponseTime) AS (
                SELECT A.QuestionID, AVG(A.ResponseTime)
                FROM Answers A, Users U
                WHERE A.StudentID = U.ID AND U.ClassroomID = ?
                GROUP BY A.QuestionID)

                SELECT Q.ID AS ID, Q.Title AS Name, RT.avgResponseTime AS avgResponseTime
                FROM Questions Q
                LEFT JOIN ResponseTimes RT ON Q.ID = RT.sid
            `;
            const rows = await db.all(getResponseTime, [classroomID]);
            return rows;
        } catch (err) {
            console.log(err);
            throw err;
        }
    }

    //API #26: Get all quizzes
    async getQuizzes() {
        try {
            const db = await this.getDb();
            const getQuizzes = `
                SELECT DISTINCT ID, Title 
                FROM Quizzes;
            `;
            const rows = await db.all(getQuizzes);
            return rows;
        } catch (err) {
            console.log(err);
            throw err;
        }
    }
    

    //API #27: Get quiz by ID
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

    //API #28: Get quiz questions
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

    //API #29: Add question to quiz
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

    //API #30: Get quiz questions
    async getQuizQuestions(quizID) {
        try {
            const db = await this.getDb();
            // Fetch the question IDs for the given quiz
            const getQuestionIDs = `
                SELECT QuestionID FROM Quizzes WHERE ID = ?;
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