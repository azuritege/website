import { copyFileSync, mkdirSync } from "node:fs";

const routes = ["editor"];

copyFileSync("dist/index.html", "dist/404.html");

for (const route of routes) {
    mkdirSync(`dist/${route}`, { recursive: true });
    copyFileSync("dist/index.html", `dist/${route}/index.html`);
}
