import { expect } from "https://unpkg.com/chai/chai.js";
import { verifyToken } from './mock_token_check.js';

describe('tokenCheck', () => {
  describe("verifyToken", () => {
    let req, res, next, stub_secret;
    let stubJwtVerify;
  
    beforeEach(() => {
      req = {
        cookies: {}
      };
      res = {
        status: sinon.stub().returnsThis(),
        json: sinon.stub()
      };
      next = sinon.stub();
      stubJwtVerify = sinon.stub();
      stub_secret = 'stub-secret';
    });
  
    afterEach(() => {
      sinon.restore();
    });
    it('should return 401 if token is missing', () => {
      verifyToken(req, res, next, stub_secret);
  
      expect(res.status.calledWith(401)).to.be.true;
      expect(next.called).to.be.false;
    });
  
    it('should call next() with valid token', () => {
      const token = 'valid-token';
      const decodedToken = { userId: '123' };
      req.cookies.token = token;

      stubJwtVerify.returns(decodedToken);
        
      verifyToken(req, res, next, stubJwtVerify, stub_secret);
  
      expect(stubJwtVerify.calledWith(token, stub_secret)).to.be.true;
      expect(req.userId).to.equal(decodedToken.userId);
      expect(next.called).to.be.true;
      expect(res.status.called).to.be.false;
      expect(res.json.called).to.be.false;
    });
  
  
    it('should return 401 if token is invalid', () => {
      const token = 'invalid-token';
      req.cookies.token = token;

      stubJwtVerify.throws(new Error('Invalid token'));
  
      verifyToken(req, res, next, stubJwtVerify, stub_secret);
  
      expect(stubJwtVerify.calledWith(token, stub_secret)).to.be.true;
      expect(res.status.calledWith(401)).to.be.true;
      expect(next.called).to.be.false;
    });
  });
});