DROP TABLE IF EXISTS Users;
DROP TABLE IF EXISTS Classrooms;
DROP TABLE IF EXISTS Answers;
DROP TABLE IF EXISTS Questions;
DROP TABLE IF EXISTS TestCases;

CREATE TABLE Classrooms(
    ID INTEGER,
    EducatorID INTEGER,
    ClassName TEXT DEFAULT "DEFAULT CLASS",
    JoinCode TEXT NOT NULL UNIQUE DEFAULT "EMPTY",
    PRIMARY KEY (ID),
    FOREIGN KEY (EducatorID) REFERENCES User(ID)
    );

CREATE TABLE Users(
    Role TEXT NOT NULL,
    ID INTEGER,
    Email TEXT, 
    ClassroomID INTEGER DEFAULT -1,
    Username TEXT NOT NULL UNIQUE,
    Passhash TEXT NOT NULL,
    Experience INTEGER DEFAULT 1,
    PRIMARY KEY (ID),
    FOREIGN KEY (ClassroomID) REFERENCES Classroom(ID) ON DELETE CASCADE
    );

CREATE TABLE Questions(
    ID INTEGER,
    ClassroomID INTEGER DEFAULT -1,
    Title TEXT,
    Prompt TEXT,
    TimeLimit INTEGER,
    Difficulty INTEGER,
    Topic TEXT,
    PRIMARY KEY (ID),
    FOREIGN KEY (ClassroomID) REFERENCES Classroom(ID)
    );

CREATE TABLE TestCases(
    QuestionID INTEGER,
    Input TEXT,
    ExpectedOutput TEXT,
    Hint TEXT,
    InputType TEXT,
    PRIMARY KEY(QuestionID, Input),
    FOREIGN KEY (QuestionID) REFERENCES Question(ID)
    );

CREATE TABLE Answers(
    StudentID INTEGER,
    QuestionID INTEGER,
    AttemptNumber INTEGER,
    ResponseTime INTEGER,
    Response TEXT,
    LLMCode TEXT,
    Outcome INTEGER,
    AnswerTimestamp TEXT,
    PRIMARY KEY (StudentID, QuestionID, AttemptNumber),
    FOREIGN KEY (StudentID) REFERENCES User(ID),
    FOREIGN KEY (QuestionID) REFERENCES Question(ID)
    );

INSERT INTO Users(Role, ID, Email, ClassroomID, Username, Passhash, Experience) VALUES ("Educator",1,"test@gmail.com", -1, "test", "123456", 1);
INSERT INTO Users(Role, ID, Email, ClassroomID, Username, Passhash, Experience) VALUES ("Educator",2,"chris.kerslake@ubc.ca",-1,"ckerslake","abc123",5);
INSERT INTO Users(Role, ID, Email, ClassroomID, Username, Passhash, Experience) VALUES ("Student",3,"mid.student@student.ubc.ca",2,"mstudent","IKnowCode",3);
INSERT INTO Users(Role, ID, Email, ClassroomID, Username, Passhash, Experience) VALUES ("Student",4, "noob.student@student.ubc.ca",2,"nstudent","SendHelp",1);
INSERT INTO Users(Role, ID, Email, ClassroomID, Username, Passhash, Experience) VALUES ("Educator",5,"poverty.gradstudent@ubc.ca",-1,"pgradstudent","PleasePayMe",4);
INSERT INTO Users(Role, ID, Email, ClassroomID, Username, Passhash, Experience) VALUES ("Student",6,"premed.student@ubc.ca",3,"pstudent","ILoveHelpingPeople",1);

INSERT INTO Classrooms(ID, EducatorID, ClassName, JoinCode) VALUES (1, 1, "test", "123456");
INSERT INTO Classrooms(ID, EducatorID, ClassName, JoinCode) VALUES (2, 2, "CPSC310 S2024", "HRXfg");
INSERT INTO Classrooms(ID, EducatorID, ClassName, JoinCode) VALUES (3, 5, "CPSC110 S2024", "mXGzl");

INSERT INTO Answers(StudentID, QuestionID, AttemptNumber, ResponseTime, Response, LLMCode, Outcome, AnswerTimestamp) VALUES (3,2,1,300,"print the string","def foo(s):\n\treturn s",0,"2024-07-05 12:34:56");
INSERT INTO Answers(StudentID, QuestionID, AttemptNumber, ResponseTime, Response, LLMCode, Outcome, AnswerTimestamp) VALUES (3,2,2,500,"reverse a given string","def foo(s):\n\treturn s[::-1]",1,"2024-07-05 12:50:56");
INSERT INTO Answers(StudentID, QuestionID, AttemptNumber, ResponseTime, Response, LLMCode, Outcome, AnswerTimestamp) VALUES (4,1,5,600,"finds the length of a string","def foo(s):\n\treturn len(s)",1, "2024-08-05 01:00:00");
INSERT INTO Answers(StudentID, QuestionID, AttemptNumber, ResponseTime, Response, LLMCode, Outcome, AnswerTimestamp) VALUES (6,1,30,14400,"how big a thing is","def foo(obj):\n\treturn sys.getsizeof(obj)",0, "2024-01-01 01:00:00");
INSERT INTO Answers(StudentID, QuestionID, AttemptNumber, ResponseTime, Response, LLMCode, Outcome, AnswerTimestamp) VALUES (6,1,40,15000,"please i need to go to medical school","def foo():\n\tprint('Sorry, but this is a programming language, not a medical school application portal!')",0,"2024-01-01 01:00:00");

-- NOTE: Do not include the description of the function in the title, leave it as a comment.
-- Test cases must be space seperated
-- Type of testcase input String, Integer, must be declared in InputType

-- Sums two numbers
INSERT INTO Questions(ID, ClassroomID, Title, Prompt, Difficulty, Topic, TimeLimit)
    VALUES (1, -1, "Warmup", "def foo(x: int,y: int): \n\treturn(x + y)", "Easy", "Numbers", 5);

-- Checks a string for a palindrome
INSERT INTO Questions(ID, ClassroomID, Title, Prompt, Difficulty, Topic, TimeLimit) 
    VALUES (2, -1, "A Stringy Problem","def foo(s: str):\n\treturn s == s[::-1]","Easy","String", 5);

-- 
INSERT INTO Questions(ID, ClassroomID, Title, Prompt, Difficulty, Topic, TimeLimit) 
    VALUES (3, -1, "String Theory","def foo(str1: str, str2: str):\n\tbar = min(len(str1), len(str2))\n\n\tfor i in range(bar):\n\t\tif str1[i] != str2[i]:\n\t\t\treturn str1[:i]\n\n\treturn str1[:bar]","Medium","Numbers", 10);

-- INSERT INTO Questions(ID, ClassroomID, Title, Prompt, Difficulty, Topic, TimeLimit) VALUES (4, -1, "First letter of string","def foo(x: str):\n\treturn(x[0])","Easy","Strings",5);
-- INSERT INTO Questions(ID, ClassroomID, Title, Prompt, Difficulty, Topic, TimeLimit) VALUES (5, -1, "Length of string", "def foo(x: str):\n\treturn(len(x))", "Easy", "Strings", 5);
-- INSERT INTO Questions(ID, ClassroomID, Title, Prompt, Difficulty, Topic, TimeLimit) VALUES (6, -1, "Shortest string", "def foo(x: str, y: str):\n\tif (len(x) < len(y)):\n\t\treturn(x)\n\telse:\n\t\treturn(y)", "Easy", "Strings", 5);
-- INSERT INTO Questions(ID, ClassroomID, Title, Prompt, Difficulty, Topic, TimeLimit) VALUES (7, -1, "Length of list", "def foo(x: list):\n\treturn(len(x))", "Easy", "Lists", 5);
-- INSERT INTO Questions(ID, ClassroomID, Title, Prompt, Difficulty, Topic, TimeLimit) VALUES (8, -1, "First element of list", "def foo(x: list):\n\treturn(x[0])", "Easy", "Lists", 5);
-- INSERT INTO Questions(ID, ClassroomID, Title, Prompt, Difficulty, Topic, TimeLimit) VALUES (9, -1, "List elements less than number", "def foo(x: list,y: int):\n\tz = []\n\tfor i in range(len(x)):\n\t\tif x[i] <= y:\n\t\t\tz.append(x[i])\n\treturn(z)", "Easy", "Lists", 10);
-- INSERT INTO Questions(ID, ClassroomID, Title, Prompt, Difficulty, Topic, TimeLimit) VALUES (10, -1, "Comparing string lengths", "def foo(x: str, y: str):\n\tif (len(x) >= len(y)): return x else: return y", "Easy", "Strings", 5);
-- INSERT INTO Questions(ID, ClassroomID, Title, Prompt, Difficulty, Topic, TimeLimit) VALUES (14,-1,"Fibbonacci w/o Memoization","def foo(x: float): if (x <= 1): return x else: return foo(x - 1) + foo(x - 2)","Hard","Numbers",20);

INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (1, "0 0", "0", "should return zero", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (1, "3 5", "8", "should return non-zero", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (1, "-5 5", "0","should return zero", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (1, "-10 -23", "-33", "should return non-zero, typical 3", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (1, "-5 10", "5", "should return z, typical 4", "Integer");

INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (2, "a", "True", "should return true", "String");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (2, "ab", "False", "should return false even", "String");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (2, "abcba", "True","should return true, odd", "String");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (2, "abba", "True", "should return true, even", "String");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (2, "abbbb", "False", "should return false, even", "String");

INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (3, "a a", "a", "TODO: Hint", "String");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (3, "a b", "", "TODO: Hint", "String");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (3, "foobar foo", "foo","TODO: Hint", "String");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (3, "foobar bar", "", "TODO: Hint", "String");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (3, "foobar foobarbuzz", "foobar", "TODO: Hint", "String");


CREATE VIEW v_studentPerformanceByQuestion
AS
WITH TotalAttempts(sid,num) AS (
    SELECT A.StudentID, COUNT(DISTINCT A.QuestionID)
    FROM Answers A
    GROUP BY A.StudentID),

    SuccessfulAttempts(sid,num) AS (
    SELECT A.StudentID, COUNT(DISTINCT A.QuestionID)
    FROM Answers A
    WHERE A.Outcome = 1
    GROUP BY A.StudentID),

    TotalAttemptsAllStudents(sid, user, num) AS (
    SELECT Users.ID, Users.Username, CASE WHEN num IS NULL THEN 0 ELSE num END
    FROM Users
    LEFT JOIN TotalAttempts TA ON Users.ID = TA.sid)
    
    SELECT TA.sid, TA.num AS Total, CAST(SA.num AS FLOAT) / TA.num * 100.0 AS pcntPassed
    FROM TotalAttemptsAllStudents TA
    LEFT JOIN SuccessfulAttempts SA ON TA.sid = SA.sid;

CREATE VIEW v_studentPerformanceByAttempt
AS
WITH TotalAttempts(sid,num) AS (
    SELECT A.StudentID, COUNT(A.QuestionID)
    FROM Answers A
    GROUP BY A.StudentID),

    SuccessfulAttempts(sid,num) AS (
    SELECT A.StudentID, COUNT(A.QuestionID)
    FROM Answers A
    WHERE A.Outcome = 1
    GROUP BY A.StudentID),

    TotalAttemptsAllStudents(sid, user, num) AS (
    SELECT Users.ID, Users.Username, CASE WHEN num IS NULL THEN 0 ELSE num END
    FROM Users
    LEFT JOIN TotalAttempts TA ON Users.ID = TA.sid)
    
    SELECT TA.sid, TA.num AS Total, CAST(SA.num AS FLOAT) / TA.num * 100.0 AS pcntPassed
    FROM TotalAttemptsAllStudents TA
    LEFT JOIN SuccessfulAttempts SA ON TA.sid = SA.sid;

CREATE VIEW v_studentAvgResponseTime
AS
WITH ResponseTimes(sid, avgResponseTime) AS (
    SELECT A.StudentID, AVG(A.ResponseTime)
    FROM Answers A
    GROUP BY A.StudentID)

    SELECT U.ID AS sid, U.Username as user, RT.avgResponseTime AS avgResponseTime
    FROM Users U
    LEFT JOIN ResponseTimes RT ON U.ID = RT.sid;