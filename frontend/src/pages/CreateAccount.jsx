import './CreateAccount.css';
import { resolvePath, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { BACKEND_URL } from '../config.env';

function CreateAccount({user}) {
    const navigate = useNavigate();
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirm, setPasswordConfirm] = useState('');
    const [email, setEmail] = useState('');
    const [checkbox, setCheckbox] = useState(false);
    const [userId, setUserId] = useState(0);
    const [privacyStatement, setPrivacyStatement] = useState(false);
    const [role, setRole] = useState('Student');

    const handleAccountCreation = async (event) => {
        event.preventDefault();

        if (!firstName) {
            alert('Need First Name');
            return;
        }

        if (!lastName) {
            alert('Need Last Name');
            return;
        }

        if (!username) {
            alert('Need Username');
            return;
        }

        if (!email) {
            alert('Email Required');
            return;
        }

        if (!password) {
            alert('Password Required');
            return;
        }

        if (password != passwordConfirm) {
            alert('Passwords Do Not Match');
            return;
        }

        if (!checkbox) {
            alert('You Must Agree to the Terms and Privacy Policy');
            return;
        }

        //API call with validaiton token
        //API Call change to create account

        const req_body = {
            email: email,
            role: role,
          };
    
        const response = await fetch(`${BACKEND_URL}/user/${username}/${password}`, {
            params: {username : username, password : password},
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(req_body),
        });
    
        const data_login = await response.json();
        alert(data_login.message);

        setFirstName('');
        setLastName('');
        setUsername('');
        setPassword('');
        setPasswordConfirm('');
        setEmail('');
        setCheckbox(false);
        navigate('/login');
    };

    const handleCheckbox = () => {
        if (checkbox) {
          setCheckbox(false);
        } else {
          setPrivacyStatement(true);
        }
        
    }

    const handleReading = () => {
        setCheckbox(true);
        setPrivacyStatement(false);
    }

    const handleDecline = () => {
        setCheckbox(false);
        setPrivacyStatement(false);
    }

    return (
        <div className='flex justify-center items-center h-full'>
            {privacyStatement === false && <div className='flex justify-center items-center h-full'>
        <h1>Create Account</h1>
            <div className="lg:w-[450px] bg-white py-2 px-10 rounded-b1-[40px]">
                <div>
                    <div className="bg-gray-200">
                        <input type="text" value={firstName} className='text-box' placeholder='First Name' onChange={(e) => setFirstName(e.target.value)}/>
                    </div>
                    <div className="bg-gray-200">
                        <input type="text" value={lastName} className='text-box' placeholder='Last Name' onChange={(e) => setLastName(e.target.value)}/>
                    </div>
                    <div className="bg-gray-200">
                        <input type="text" value={username} className='text-box' placeholder='Username' onChange={(e) => setUsername(e.target.value)}/>
                    </div>
                    <div className="bg-gray-200">
                        <input type="text" value={email} className='text-box' placeholder='Email' onChange={(e) => setEmail(e.target.value)}/>
                    </div>
                    <div className="bg-gray-200">
                        <input type="text" value={password} className='text-box' placeholder='Password' onChange={(e) => setPassword(e.target.value)}/>
                    </div>
                    <div className="bg-gray-200">
                        <input type="text" value={passwordConfirm} className='text-box' placeholder='Confirm Password' onChange={(e) => setPasswordConfirm(e.target.value)}/>
                    </div>
                    <div className='bg-gray-200'>
                    <select value={role} onChange={(e) => setRole(e.target.value)} className = "role-select">
                        <option value='Educator'>Educator</option>
                        <option value='Student'>Student</option>
                     </select>
                    </div>  
                    <div>
                        <label>
                            <input type='checkbox' checked = {checkbox} onChange= {handleCheckbox}/>
                            By clicking you agree to the terms and privacy policy
                        </label>
                    </div>
                        <button className='login-button' onClick= {handleAccountCreation}>
                        Sign-up
                    </button>
                </div>
            </div>
            </div>}
            {privacyStatement === true && 
            <div className='flex justify-center items-center h-full'>
            <h2>Privacy Policy</h2>
      
            <h3>Introduction</h3>
            <p>
              Welcome to Coding? Explain Yourself! (the "App"). We are committed to protecting
              your privacy and ensuring that your personal information is handled in a
              safe and responsible manner. This Privacy Policy explains how we
              collect, use, and share your personal information when you use our App.
            </p>
      
            <h3>Information We Collect</h3>
            <p>We collect the following types of information:</p>
            <h4>Personal Information</h4>
            <ul className='list'>
              <li>
                <strong>Preferred Name:</strong> To personalize your experience.
              </li>
              <li>
                <strong>Email Address:</strong> Used as a unique identifier for
                account creation and communication.
              </li>
              <li>
                <strong>Password:</strong> For basic security and account access.
              </li>
            </ul>
            <h4>User-Generated Content</h4>
            <ul className='list'>
              <li>
                <strong>Prompts and Responses:</strong> Content you input as answers
                to code comprehension exercises.
              </li>
              <li>
                <strong>Ratings and Feedback:</strong> Your ratings of question
                difficulty and any additional feedback you provide.
              </li>
            </ul>
      
            <h3>How We Use Your Information</h3>
            <p>We use your personal information for the following purposes:</p>
            <ul className='list'>
              <li>
                <strong>Account Creation and Management:</strong> To create and manage
                your account.
              </li>
              <li>
                <strong>Personalization:</strong> To tailor the App experience to your
                preferences.
              </li>
              <li>
                <strong>Exercise Evaluation:</strong> To evaluate your responses to
                code comprehension exercises.
              </li>
              <li>
                <strong>Communication:</strong> To send you updates, notifications,
                and other relevant information.
              </li>
              <li>
                <strong>Research and Improvement:</strong> To analyze user
                interactions and improve the App.
              </li>
            </ul>
      
            <h3>Sharing Your Information</h3>
            <p>
              We do not share your personal information with third parties, except in
              the following cases:
            </p>
            <ul className='list'>
              <li>
                <strong>Service Providers:</strong> We may share your information with
                trusted third-party service providers who assist us in operating the
                App, conducting our business, or providing services to you.
              </li>
              <li>
                <strong>Legal Requirements:</strong> We may disclose your information
                if required to do so by law or in response to a valid request from a
                law enforcement authority.
              </li>
            </ul>
      
            <h3>Your Rights</h3>
            <p>You have the following rights regarding your personal information:</p>
            <ul className='list'>
              <li>
                <strong>Access:</strong> You can request access to the personal
                information we hold about you.
              </li>
              <li>
                <strong>Correction:</strong> You can request that we correct any
                inaccurate or incomplete information.
              </li>
              <li>
                <strong>Deletion:</strong> You can request that we delete your
                personal information.
              </li>
              <li>
                <strong>Objection:</strong> You can object to the processing of your
                personal information under certain circumstances.
              </li>
            </ul>
            <p>
              To exercise any of these rights, please contact us at{" "}
              <a href="mailto:jduan06@students.cs.ubc.ca">jduan06@students.cs.ubc.ca</a>.
            </p>
      
            <h3>Data Security</h3>
            <p>
              We take reasonable measures to protect your personal information from
              unauthorized access, use, or disclosure. However, no internet-based
              service can be completely secure, and we cannot guarantee absolute
              security.
            </p>
      
            <h3>Changes to This Privacy Policy</h3>
            <p>
              We may update this Privacy Policy from time to time. We will notify you
              of any significant changes by posting the new Privacy Policy on our App
              and updating the effective date at the top of this page. Your continued
              use of the App after such changes will constitute your acceptance of the
              updated Privacy Policy.
            </p>
      
            <h3>Contact Us</h3>
            <p>
              If you have any questions or concerns about this Privacy Policy or our
              data practices, please contact us at: <a href="mailto:jduan06@students.cs.ubc.ca">jduan06@students.cs.ubc.ca</a>.
            </p>
            <button className='login-button' onClick= {handleReading}>
                I Agree
            </button>
            <button className='login-button' onClick= {handleDecline}>
                I Decline
            </button>
          </div>}
        </div>
        
    );
  }

export default CreateAccount;