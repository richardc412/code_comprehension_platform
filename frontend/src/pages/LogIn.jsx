import './LogIn.css';
import { VscAccount } from "react-icons/vsc";
import { resolvePath, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { BACKEND_URL } from '../config.env';

function LogIn({ refresh }) {
    const navigate = useNavigate();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const handleLogin = async (e) => {
      e.preventDefault();

      const req_body = {
        username: username,
        password: password,
      };

      const response = await fetch(`${BACKEND_URL}/login`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(req_body),
      });
      
      // Clear the input boxes no matter success or reject
      setUsername('');
      setPassword('');
      navigate('/');
      refresh();
    };

    const handleCreateAccount = (e) => {
      navigate('/create-account');

    };

    return (
        <div className='flex justify-center items-center h-full'>
        <h1>Login</h1>
            <div className="lg:w-[450px] bg-white py-2 px-10 rounded-b1-[40px]">
                <VscAccount size={250}/>
                <div>
                    <div className="bg-gray-200">
                        <input type="text" className='text-box' placeholder='Username'
                        value={username} onChange={(e) => setUsername(e.target.value)}/>
                    </div>
                    <div>
                        <input type="text" className='text-box' placeholder='Password'
                        value={password} onChange={(e) => setPassword(e.target.value)}/>
                    </div>
                    <div>
                    <button className='login-button' onClick={handleLogin}>
                        Login
                    </button>
                    </div>
                    <div>
                    <button className='login-button' onClick={handleCreateAccount}>
                        Create Account
                    </button>
                      </div>    
                    
                </div>
            </div>
        </div>
    );
  }

export default LogIn;