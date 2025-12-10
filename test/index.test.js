import { expect } from "chai";
import sinon from "sinon";
import supertest from "supertest";
import jwt from "jsonwebtoken";
import express, { json } from "express";
import cookieParser from "cookie-parser";
// import { auth } from "../backend/src/tokenCheck.js";

const app = express();
app.use(json());
app.use(cookieParser());

// Re-declare the dataHandler here so that Sinon can stub it without importing the real one
const dataHandler = {
  doCredentialsExist: () => {},
  getUser: () => {},
};

// Since we are not seperating endpoints and endpoint functions, copy-paste them here
// So please re-copy-paste them whenever they change

app.post("/login", (req, res) => {
  const { username, password } = req.body;

  dataHandler
    .doCredentialsExist(username, password)
    .then((UserID) => {
      if (UserID) {
        const token = jwt.sign({ userId: UserID }, "your-secret-key", {
          expiresIn: "8h",
        });
        res.cookie("token", token, {
          expires: new Date(Date.now() + 900000),
          httpOnly: true,
        });
        res.send();
      } else {
        res.status(401).json({ message: "Invalid credentials", passed: false });
      }
    })
    .catch((error) => {
      console.error(error);
      res.status(500).json({ message: error.toString(), passed: false });
    });
});

app.get("/logout", async (req, res) => {
  res.cookie('token', "", {expires: new Date(Date.now() + 900000), httpOnly: true});
  res.send('HttpOnly cookie deleted');
});

// Tests start from here

describe("Login Endpoint", () => {
  let request;

  before(() => {
    request = supertest(app);
  });

  afterEach(() => {
    sinon.restore();
  });

  it("should login successfully with valid credentials", async () => {
    const stub = sinon
      .stub(dataHandler, "doCredentialsExist")
      .resolves("user123");
    const jwtSignStub = sinon.stub(jwt, "sign").returns("fake-token");

    const response = await request
      .post("/login")
      .send({ username: "validuser", password: "validpass" });

    expect(response.status).to.equal(200);
    expect(response.headers["set-cookie"][0]).to.include("token=fake-token");
    expect(stub.calledOnce).to.be.true;
    expect(jwtSignStub.calledOnce).to.be.true;
  });

  it("should return 401 for invalid credentials", async () => {
    const stub = sinon.stub(dataHandler, "doCredentialsExist").resolves(null);

    const response = await request
      .post("/login")
      .send({ username: "invaliduser", password: "invalidpass" });

    expect(response.status).to.equal(401);
    expect(response.body).to.deep.equal({
      message: "Invalid credentials",
      passed: false,
    });
    expect(stub.calledOnce).to.be.true;
  });

  it("should return 500 for database errors", async () => {
    const stub = sinon
      .stub(dataHandler, "doCredentialsExist")
      .rejects(new Error("Database error"));

    const response = await request
      .post("/login")
      .send({ username: "someuser", password: "somepass" });

    expect(response.status).to.equal(500);
    expect(response.body.message).to.include("Database error");
    expect(response.body.passed).to.be.false;
    expect(stub.calledOnce).to.be.true;
  });
});

describe('Logout Endpoint', () => {
  let request;

  before(() => {
    request = supertest(app);
  });

  it('should set a token cookie with expiration', async () => {
    const response = await request
      .get("/logout")
      .expect(200);

    const cookies = response.headers['set-cookie'];
    expect(cookies).to.be.an('array').that.is.not.empty;

    const tokenCookie = cookies.find(cookie => cookie.startsWith('token='));
    expect(tokenCookie).to.exist;

    expect(tokenCookie).to.include('token=');
    expect(tokenCookie).to.include('HttpOnly');
    expect(tokenCookie).to.include('Expires=');

    const expiresMatch = tokenCookie.match(/Expires=([^;]+)/);
    expect(expiresMatch).to.exist;

    const expiresDate = new Date(expiresMatch[1]);
    const now = new Date();
    expect(expiresDate.getTime()).to.be.closeTo(now.getTime() + 900000, 1000);
  });

  it('should return 200 if successfully logged out', async () => {
    const response = await request
      .get("/logout")
      .expect(200);

    expect(response.text).to.equal('HttpOnly cookie deleted');
  });
});