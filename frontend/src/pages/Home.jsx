import './Home.css';
import { resolvePath, useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';
import { BACKEND_URL} from '../config.env';

function Home( { refresh } ) {

  const navigate = useNavigate();


  const handleRefresh = () => {
    refresh();
  }


  return (
    <div className='button-div'>
      <h1>Coding? Explain Yourself!</h1>
      <button className='home-button' onClick={() => navigate('/question-list')}>
        Question List
      </button>
      <button className='home-button' onClick={() => navigate('/profile')}>
        Profile
      </button>
      <button className='home-button' onClick={() => navigate('/class-dashboard')}>
        Class Dashboard
      </button>
    </div>
  );
}

export default Home;