import "../../style/home.css";

function Home() {
    return (
        <>
            <div className={"section header"}>
                <div className={"bg"}>
                    <img src="/icons/logo.svg"></img>
                </div>
                <h1>Complexity, simplified.</h1>
                <p>Azurite is a game engine built around an ECS architecture, with a web editor you can open from anywhere. It's easy to start with, and it holds up as your project grows.</p>
            </div>
            <hr></hr>
            <div className={"section"}>
                <img className={"section-icon"} src={"/icons/home/accessibility.svg"} alt={""}></img>
                <div className={"section-text"}>
                    <h1>Ease of use</h1>
                    <p>Azurite is easy to get started with. Open the web editor, make a project, and you'll have something running in a few minutes. There's nothing to install and nothing to configure first. The simple parts stay simple, and the rest is there when you need it. You don't have to learn the whole engine on day one, and you won't have to switch tools later.</p>
                </div>
            </div>
            <hr></hr>
            <div className={"section right"}>
                <img className={"section-icon"} src={"/icons/home/speed.svg"} alt={""}></img>
                <div className={"section-text"}>
                    <h1>Performance</h1>
                    <p>Azurite is built to be fast where it counts. Its ECS stores data in a layout that is friendly to the CPU, so systems can run over many entities quickly. We kept the core small and focused, so there's very little between your game and the hardware.</p>
                </div>
            </div>
            <hr></hr>
            <div className={"section"}>
                <img className={"section-icon"} src={"/icons/home/ecs.svg"} alt={""}></img>
                <div className={"section-text"}>
                    <h1>ECS</h1>
                    <p>Azurite uses an ECS architecture. Entities are the things in your game, components hold their data, and systems hold the logic that acts on them. This keeps your code organized and easy to change. Adding a new behavior means adding a component and a system, not rewriting what you already have. It's a bit different from what you might be used to, but it pays off the larger your project gets.</p>
                </div>
            </div>
            <hr></hr>
            <div className={"section right"}>
                <img className={"section-icon"} src={"/icons/home/cost.svg"} alt={""}></img>
                <div className={"section-text"}>
                    <h1>Cost</h1>
                    <p>Azurite is free and open source under the MIT license. You can use it, modify it, and ship games with it, commercial ones included. There are no fees, no royalties, and no catch.</p>
                </div>
            </div>
        </>
    );
}

export default Home;
