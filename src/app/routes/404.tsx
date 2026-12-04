import { Link } from "react-router";

import "../../style/404.css";

function NotFound() {
    return (
        <div className={"not-found"}>
            <h1>404</h1>
            <p>This page doesn't exist.</p>
            <Link to="/">Back to home</Link>
        </div>
    );
}

export default NotFound;
