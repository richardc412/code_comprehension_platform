DROP TABLE IF EXISTS Users;
DROP TABLE IF EXISTS Classrooms;
DROP TABLE IF EXISTS Answers;
DROP TABLE IF EXISTS Questions;
DROP TABLE IF EXISTS TestCases;
DROP TABLE IF EXISTS Quizzes;
DROP VIEW IF EXISTS v_studentPerformanceByQuestion;
DROP VIEW IF EXISTS v_studentPerformanceByAttempt;
DROP VIEW IF EXISTS v_studentAvgResponseTime;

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

CREATE TABLE Quizzes (
    ID INTEGER AUTO_INCREMENT,
    ClassroomID INTEGER,
    Title TEXT,
    QuestionID INTEGER,
    PRIMARY KEY (ID, ClassroomID, QuestionID),
    FOREIGN KEY (ClassroomID) REFERENCES Classroom(ID),
    FOREIGN KEY (QuestionID) REFERENCES Question(ID)
);


INSERT INTO Users(Role, ID, Email, ClassroomID, Username, Passhash, Experience) VALUES ("Educator",1,"test@gmail.com", -1, "test", "123456", 1);
INSERT INTO Users(Role, ID, Email, ClassroomID, Username, Passhash, Experience) VALUES ("Educator",11,"vivaan@gmail.com", 5, "vivaan", "loda", 1);
INSERT INTO Users(Role, ID, Email, ClassroomID, Username, Passhash, Experience) VALUES ("Educator",2,"chris.kerslake@ubc.ca",-1,"ckerslake","abc123",5);
INSERT INTO Users(Role, ID, Email, ClassroomID, Username, Passhash, Experience) VALUES ("Student",3,"mid.student@student.ubc.ca",2,"mstudent","IKnowCode",3);
INSERT INTO Users(Role, ID, Email, ClassroomID, Username, Passhash, Experience) VALUES ("Student",4, "noob.student@student.ubc.ca",2,"nstudent","SendHelp",1);
INSERT INTO Users(Role, ID, Email, ClassroomID, Username, Passhash, Experience) VALUES ("Educator",5,"poverty.gradstudent@ubc.ca",-1,"pgradstudent","PleasePayMe",4);
INSERT INTO Users(Role, ID, Email, ClassroomID, Username, Passhash, Experience) VALUES ("Student",6,"premed.student@ubc.ca",3,"pstudent","ILoveHelpingPeople",1);
INSERT INTO Users(Role, ID, Email, ClassroomID, Username, Passhash, Experience) VALUES ("Student",7,"7.student@ubc.ca",2,"sdinjsd","ufdbufd",1);
INSERT INTO Users(Role, ID, Email, ClassroomID, Username, Passhash, Experience) VALUES ("Student",8,"8.student@ubc.ca",2,"dfbjdfj","ufdbufd",1);
INSERT INTO Users(Role, ID, Email, ClassroomID, Username, Passhash, Experience) VALUES ("Student",9,"9.student@ubc.ca",2,"udfujnb","ufdbufd",1);
INSERT INTO Users(Role, ID, Email, ClassroomID, Username, Passhash, Experience) VALUES ("Student",10,"10.student@ubc.ca",2,"sfhbdfhdf","ufdbufd",1);

INSERT INTO Classrooms(ID, EducatorID, ClassName, JoinCode) VALUES (1, 1, "test", "123456");
INSERT INTO Classrooms(ID, EducatorID, ClassName, JoinCode) VALUES (2, 2, "CPSC310 S2024", "HRXfg");
INSERT INTO Classrooms(ID, EducatorID, ClassName, JoinCode) VALUES (3, 5, "CPSC110 S2024", "mXGzl");

INSERT INTO Answers(StudentID, QuestionID, AttemptNumber, ResponseTime, Response, LLMCode, Outcome, AnswerTimestamp) VALUES (3,2,1,300,"print the string","def foo(s):\n\treturn s",0,"2024-07-05 12:34:56");
INSERT INTO Answers(StudentID, QuestionID, AttemptNumber, ResponseTime, Response, LLMCode, Outcome, AnswerTimestamp) VALUES (3,2,2,500,"reverse a given string","def foo(s):\n\treturn s[::-1]",1,"2024-07-05 12:50:56");
INSERT INTO Answers(StudentID, QuestionID, AttemptNumber, ResponseTime, Response, LLMCode, Outcome, AnswerTimestamp) VALUES (7,2,1,500,"reverse an input string","def foo(s):\n\treturn s[::-1]",1,"2024-07-05 12:00:00");
INSERT INTO Answers(StudentID, QuestionID, AttemptNumber, ResponseTime, Response, LLMCode, Outcome, AnswerTimestamp) VALUES (8,2,1,500,"print a string backwards","def foo(s):\n\tprint(s[::-1])",0,"2024-07-05 12:00:00");
INSERT INTO Answers(StudentID, QuestionID, AttemptNumber, ResponseTime, Response, LLMCode, Outcome, AnswerTimestamp) VALUES (9,2,1,500,"reverse the given string","def foo(s):\n\treturn s[::-1]",1,"2024-07-05 12:00:00");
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

-- Returns the nth fibonacci number
INSERT INTO Questions(ID, ClassroomID, Title, Prompt, Difficulty, Topic, TimeLimit) 
    VALUES (3, -1, "Sequence","def foo(n: int):\n\ta, b = 0, 1\n\tfor i in range(0, n):\n\t\ttmp = a\n\t\ta = b\n\t\tb = tmp + b\n\treturn a","Medium","Numbers", 10);

-- Returns true if the number is prime
INSERT INTO Questions(ID, ClassroomID, Title, Prompt, Difficulty, Topic, TimeLimit) 
    VALUES (4, -1, "Sieve","def foo(n: int):\n\tif n <= 1:\n\t\treturn False\n\n\tfor i in range(2, int(n**0.5) + 1):\n\t\tif n % i == 0:\n\t\t\treturn False\n\n\treturn True","Medium","Numbers", 10);

-- Returns the longest shard prefix of two strings
INSERT INTO Questions(ID, ClassroomID, Title, Prompt, Difficulty, Topic, TimeLimit) 
    VALUES (5, -1, "String Theory","def foo(str1: str, str2: str):\n\tbar = min(len(str1), len(str2))\n\n\tfor i in range(bar):\n\t\tif str1[i] != str2[i]:\n\t\t\treturn str1[:i]\n\n\treturn str1[:bar]","Hard","Numbers", 10);

INSERT INTO Questions(ID, ClassroomID, Title, Prompt, Difficulty, Topic, TimeLimit)
    VALUES (6, -1, "I Can Math", "def foo(x: int,y: int): \n\treturn(x - y) \nHere are some failing tests: \nInput: 10, 7 \nExpected: 17 \nActual: 3 \nInput: 5, -3 \nExpected: 2 \nActual: 8 \nInput: -3, 20 \nExpected: 17  \nActual: -23", "Easy", "Numbers", 5);

INSERT INTO Questions(ID, ClassroomID, Title, Prompt, Difficulty, Topic, TimeLimit)
    VALUES (7, -1, "I Can Math II", "def foo(x: int,y: int): \n\treturn(y - x) \nHere are some failing tests: \nInput: 14, 2 \nExpected: 12 \nActual: -12 \nInput: 6, -2 \nExpected: 4 \nActual: -8 \nInput: -2, 0 \nExpected: -2 \nActual: 2", "Easy", "Numbers", 5);
    
INSERT INTO Questions(ID, ClassroomID, Title, Prompt, Difficulty, Topic, TimeLimit)
    VALUES (8, -1, "I Can Count", "def foo(s: str): \n\treturn s[1] \nHere are some failing tests: \nInput: 'Hello' \nExpected: 'H' \nActual: 'e' \nInput: 'World' \nExpected: 'W' \nActual: 'o'", "Easy", "String", 5);

INSERT INTO Questions(ID, ClassroomID, Title, Prompt, Difficulty, Topic, TimeLimit)
    VALUES (9, -1, "I Can Track", "def foo(s: str): \n\tfor i in range(len(s)): \n\t\tcount = 0 \n\t\tif s[i] == 'a': \n\t\t\tcount += 1 \n\treturn count > 2  \nHere are some failing tests: \nInput: 'aaa' \nExpected: True \nActual: False \nInput: 'aAaAa' \nExpected: True \nActual: False", "Medium", "String", 10);




-- INSERT INTO Questions(ID, ClassroomID, Title, Prompt, Difficulty, Topic, TimeLimit) VALUES (4, -1, "First letter of string","def foo(x: str):\n\treturn(x[0])","Easy","Strings",5);
-- INSERT INTO Questions(ID, ClassroomID, Title, Prompt, Difficulty, Topic, TimeLimit) VALUES (5, -1, "Length of string", "def foo(x: str):\n\treturn(len(x))", "Easy", "Strings", 5);
-- INSERT INTO Questions(ID, ClassroomID, Title, Prompt, Difficulty, Topic, TimeLimit) VALUES (6, -1, "Shortest string", "def foo(x: str, y: str):\n\tif (len(x) < len(y)):\n\t\treturn(x)\n\telse:\n\t\treturn(y)", "Easy", "Strings", 5);
-- INSERT INTO Questions(ID, ClassroomID, Title, Prompt, Difficulty, Topic, TimeLimit) VALUES (7, -1, "Length of list", "def foo(x: list):\n\treturn(len(x))", "Easy", "Lists", 5);
-- INSERT INTO Questions(ID, ClassroomID, Title, Prompt, Difficulty, Topic, TimeLimit)
--     VALUES (6, -1, "Next!", "def foo(x: list):\n\treturn(x[0])", "Easy", "Lists", 5);
-- INSERT INTO Questions(ID, ClassroomID, Title, Prompt, Difficulty, Topic, TimeLimit) VALUES (9, -1, "List elements less than number", "def foo(x: list,y: int):\n\tz = []\n\tfor i in range(len(x)):\n\t\tif x[i] <= y:\n\t\t\tz.append(x[i])\n\treturn(z)", "Easy", "Lists", 10);
-- INSERT INTO Questions(ID, ClassroomID, Title, Prompt, Difficulty, Topic, TimeLimit) VALUES (10, -1, "Comparing string lengths", "def foo(x: str, y: str):\n\tif (len(x) >= len(y)): return x else: return y", "Easy", "Strings", 5);
-- INSERT INTO Questions(ID, ClassroomID, Title, Prompt, Difficulty, Topic, TimeLimit) 
--     VALUES (7,-1,"A Secret Code","def foo(x: float): if (x <= 1): return x else: return foo(x - 1) + foo(x - 2)","Hard","Numbers",20);

INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (1, "3 5", "8", "Sum of two positive numbers", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (1, "-2 -4", "-6", "Sum of two negative numbers", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (1, "-3 7", "4", "Sum of a negative and a positive number", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (1, "0 0", "0", "Sum of two zeros", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (1, "10 0", "10", "Sum of a positive number and zero", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (1, "0 -10", "-10", "Sum of a negative number and zero", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (1, "1000000 2000000", "3000000", "Sum of two large positive numbers", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (1, "-1000000 -2000000", "-3000000", "Sum of two large negative numbers", "Integer");

INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (2, "a", "True", "Single character is always a palindrome", "String");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (2, "ab", "False", "Two different characters are not a palindrome", "String");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (2, "abcba", "True", "Palindrome with odd number of characters", "String");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (2, "abba", "True", "Palindrome with even number of characters", "String");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (2, "abbbb", "False", "Non-palindrome with even number of characters", "String");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (2, "racecar", "True", "Classic palindrome example", "String");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (2, "palindrome", "False", "Non-palindrome example", "String");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (2, "", "True", "Empty string is a palindrome", "String");

INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (3, "0", "0", "0th Fibonacci Number", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (3, "1", "1", "1st Fibonacci Number", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (3, "2", "1", "2nd Fibonacci Number", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (3, "3", "2", "3rd Fibonacci Number", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (3, "4", "3", "4th Fibonacci Number", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (3, "5", "5", "4th Fibonacci Number", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (3, "10", "55", "10th Fibonacci Number", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (3, "20", "6765", "20th Fibonacci Number", "Integer");

INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (4, "0", "False", "0 is not a prime number", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (4, "1", "False", "1 is not a prime number", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (4, "2", "True", "2 is the smallest prime number", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (4, "3", "True", "3 is a prime number", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (4, "4", "False", "4 is not a prime number", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (4, "17", "True", "17 is a prime number", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (4, "18", "False", "18 is not a prime number", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (4, "19", "True", "19 is a prime number", "Integer");

INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (5, "flower flow", "flow", "Common prefix at the beginning", "String");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (5, "dog racecar", "", "No common prefix", "String");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (5, "car carpool", "car", "Common prefix is the entire first string", "String");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (5, "interview internet", "inter", "Common prefix in the middle", "String");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (5, "abcd abef", "ab", "Common prefix with some differences", "String");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (5, "prefix suffix", "", "Common prefix is empty", "String");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (5, "same same", "same", "Both strings are identical", "String");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (5, "length lengthy", "length", "Common prefix with length difference", "String");

INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (6, "3 5", "8", "Sum of two positive numbers", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (6, "-2 -4", "-6", "Sum of two negative numbers", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (6, "-3 7", "4", "Sum of a negative and a positive number", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (6, "0 0", "0", "Sum of two zeros", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (6, "10 0", "10", "Sum of a positive number and zero", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (6, "0 -10", "-10", "Sum of a negative number and zero", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (6, "1000000 2000000", "3000000", "Sum of two large positive numbers", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (6, "-1000000 -2000000", "-3000000", "Sum of two large negative numbers", "Integer");

INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (7, "3 5", "-2", "Difference of two positive numbers", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (7, "-2 -4", "2", "Difference of two negative numbers", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (7, "-3 7", "-10", "Difference of a negative and a positive number", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (7, "0 0", "0", "Difference of two zeros", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (7, "10 0", "10", "Difference of a positive number and zero", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (7, "0 -10", "10", "Difference of a negative number and zero", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (7, "1000000 2000000", "-1000000", "Difference of two large positive numbers", "Integer");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (7, "-1000000 -2000000", "1000000", "Difference of two large negative numbers", "Integer");

INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (8, "Hello", "H", "Index 0", "String");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (8, "World", "W", "Index 0", "String");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (8, "hi", "h", "Index 0", "String");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (8, "testing", "t", "Index 0", "String");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (8, "one", "o", "Index 0", "String");

INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (9, "Hello", "False", "No a", "String");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (9, "a", "False", "Single a", "String");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (9, "aaa", "True", "Multiple a", "String");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (9, "A", "False", "Capital A", "String");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (9, "AaAaA", "False", "Mix of capital and lowercase", "String");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (9, "AaAaAa", "True", "Capital A's", "String");
INSERT INTO TestCases(QuestionID, Input, ExpectedOutput, Hint, InputType) VALUES (9, "aa", "False", "Edge case a", "String");


INSERT INTO Quizzes(ID, ClassroomID, Title, QuestionID) VALUES (1, 2, "Sample Quiz", 1);
INSERT INTO Quizzes(ID, ClassroomID, Title, QuestionID) VALUES (1, 2, "Sample Quiz", 2);
INSERT INTO Quizzes(ID, ClassroomID, Title, QuestionID) VALUES (1, 2, "Sample Quiz", 3);
INSERT INTO Quizzes(ID, ClassroomID, Title, QuestionID) VALUES (2, 2, "Sample Quiz 2", 3);
INSERT INTO Quizzes(ID, ClassroomID, Title, QuestionID) VALUES (2, 2, "Sample Quiz 2", 4);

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