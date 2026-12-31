import { mkdirSync, copyFileSync } from "node:fs";

const routes = ["create", "map", "profile", "about"];

for (const route of routes) {
  mkdirSync(`dist/${route}`, { recursive: true });
  copyFileSync("dist/index.html", `dist/${route}/index.html`);
}

copyFileSync("dist/index.html", "dist/404.html");