import {BrowserRouter as Router, Route, Routes} from 'react-router-dom';
import {InterviewProvider} from './context/InterviewContext';
import SetupPage from './pages/SetupPage';
import InterviewPage from './pages/InterviewPage';
import ResultPage from './pages/ResultPage';

function App() {
    return (
        <InterviewProvider>
            <Router>
                <Routes>
                    <Route path="/" element={<SetupPage/>}/>
                    <Route path="/interview" element={<InterviewPage/>}/>
                    <Route path="/results" element={<ResultPage/>}/>
                </Routes>
            </Router>
        </InterviewProvider>
    );
}

export default App;