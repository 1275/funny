#!/usr/bin/env node
/* Bundles the game into ONE self-contained HTML file.
   Usage: node tools/build.js
   Output:
     dist/rizz-quest.html  full page. Open it on any phone or host it anywhere.
     dist/embed.html       same game without <html>/<head>/<body> wrappers,
                           for hosts that wrap pages themselves. */
"use strict";
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
let html = read("index.html");

// Inline the stylesheet.
html = html.replace(/<link rel="stylesheet" href="([^"]+)">/, (m, href) => "<style>\n" + read(href) + "\n</style>");
// Inline the icon as a data URI and drop links that need extra files.
const icon = "data:image/svg+xml;base64," + Buffer.from(read("icon.svg")).toString("base64");
html = html
  .replace(/<link rel="manifest"[^>]*>\n?/, "")
  .replace(/<link rel="apple-touch-icon"[^>]*>\n?/, "")
  .replace(/<link rel="icon" href="icon.svg"[^>]*>/, '<link rel="icon" href="' + icon + '">');
// Inline every script, in order.
html = html.replace(/<script src="([^"]+)"><\/script>/g, (m, src) => {
  const code = read(src);
  if (/<\/script/i.test(code)) throw new Error(src + " contains </script>");
  return "<script>\n" + code + "\n</script>";
});

const dist = path.join(root, "dist");
fs.mkdirSync(dist, { recursive: true });
fs.writeFileSync(path.join(dist, "rizz-quest.html"), html);

// Embed variant: head bits + body content only.
const head = html.match(/<head>([\s\S]*?)<\/head>/)[1]
  .replace(/<meta charset[^>]*>\n?/, "")
  .replace(/<meta name="viewport"[^>]*>\n?/, "");
const body = html.match(/<body>([\s\S]*?)<\/body>/)[1];
const embed = head.trim() + "\n<style>:root{padding:0!important}</style>\n" + body.trim() + "\n";
fs.writeFileSync(path.join(dist, "embed.html"), embed);

const kb = (s) => (Buffer.byteLength(s) / 1024).toFixed(0) + " KB";
console.log("dist/rizz-quest.html " + kb(html));
console.log("dist/embed.html      " + kb(embed));
