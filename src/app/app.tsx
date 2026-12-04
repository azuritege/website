import { BrowserRouter, Routes, Route, Link } from 'react-router';

import Home from './routes/home.tsx';

function App() {
    return (
        <BrowserRouter>
            <nav>
                <img src={"/icons/logo.svg"}></img>
                |
                <Link to="/">Home</Link>
            </nav>

            <Routes>
                <Route path="/" element={<Home />} />
            </Routes>

            <footer>
                <span>Copyright &copy; 2026</span>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                    <path d="M8 0C12.4183 0 16 3.58172 16 8C16 12.4183 12.4183 16 8 16C3.58172 16 0 12.4183 0 8C0 3.58172 3.58172 0 8 0ZM3.46667 11.4667H12.8L8.13333 3.46667L3.46667 11.4667Z" fillRule="evenodd" clipRule="evenodd" fill="currentColor" />
                </svg>
                <span>Azurite</span>
            </footer>
        </BrowserRouter>
    );
}

export default App;
