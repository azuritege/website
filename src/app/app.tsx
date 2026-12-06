import { ViewTransition } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router';

import Home from './routes/home.tsx';
import Editor from './routes/editor.tsx';
import NotFound from './routes/404.tsx';

function Pages() {
    const location = useLocation();

    return (
        <ViewTransition key={location.pathname} default={"page"}>
            <Routes location={location}>
                <Route path="/" element={<Home />} />
                <Route path="/editor" element={<Editor />} />
                <Route path="*" element={<NotFound />} />
            </Routes>
        </ViewTransition>
    );
}

function App() {
    return (
        <BrowserRouter basename={import.meta.env.BASE_URL}>
            <nav>
                <span className={"icon icon-logo"}></span>
                |
                <Link to="/" aria-label="Home"><span className={"icon icon-home"}></span></Link>
                <Link to="/editor" aria-label="Editor"><span className={"icon icon-editor"}></span></Link>
            </nav>

            <main>
                <Pages />
            </main>
        </BrowserRouter>
    );
}

export default App;
