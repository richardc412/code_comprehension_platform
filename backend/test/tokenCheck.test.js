import { expect } from 'chai';
import sinon from 'sinon';
import jwt from 'jsonwebtoken';
import { verifyToken } from '../src/tokenCheck.js';

describe('verifyToken', () => {
    let req, res, next, stub_secret;
  
    beforeEach(() => {
      req = {
        cookies: {}
      };
      res = {
        status: sinon.stub().returnsThis(),
        json: sinon.stub()
      };
      next = sinon.stub();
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
      
      sinon.stub(jwt, 'verify').returns(decodedToken);
  
      verifyToken(req, res, next, stub_secret);
  
      expect(jwt.verify.calledWith(token, stub_secret)).to.be.true;
      expect(req.userId).to.equal(decodedToken.userId);
      expect(next.called).to.be.true;
      expect(res.status.called).to.be.false;
      expect(res.json.called).to.be.false;
    });
  
    it('should return 401 if token is invalid', () => {
      const token = 'invalid-token';
      req.cookies.token = token;
      
      sinon.stub(jwt, 'verify').throws(new Error('Invalid token'));
  
      verifyToken(req, res, next, stub_secret);
  
      expect(jwt.verify.calledWith(token, stub_secret)).to.be.true;
      expect(res.status.calledWith(401)).to.be.true;
      expect(next.called).to.be.false;
    });
  });