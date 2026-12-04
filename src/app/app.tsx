import { BrowserRouter, Routes, Route, Link } from 'react-router';

import Home from './routes/home.tsx';
import Editor from './routes/editor.tsx';

function App() {
    return (
        <BrowserRouter>
            <nav>
                <span className={"icon icon-logo"}></span>
                |
                <Link to="/" aria-label="Home" viewTransition><span className={"icon icon-home"}></span></Link>
                <Link to="/editor" aria-label="Editor" viewTransition><span className={"icon icon-editor"}></span></Link>
            </nav>

            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/editor" element={<Editor />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
