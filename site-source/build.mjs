import { build, transform } from "esbuild";
import { mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root=path.resolve(process.argv[2] ?? "..");
const temp=path.resolve(".build");
await mkdir(temp,{recursive:true});
await mkdir(path.join(root,"assets"),{recursive:true});
await mkdir(path.join(root,"privacy"),{recursive:true});
const common={jsx:"automatic",bundle:true,define:{"process.env.NODE_ENV":'"production"'}};
await build({...common,entryPoints:["src/render.tsx"],platform:"node",format:"cjs",outfile:path.join(temp,"render.cjs")});
const browser=await build({...common,entryPoints:["src/entry.tsx"],platform:"browser",target:["es2021"],minify:true,write:false,format:"iife",legalComments:"eof"});
const css=await transform(await readFile("src/styles.css","utf8"),{loader:"css",minify:true,legalComments:"none"});
const insert=async (key,contents,ext)=>{
  const hash=createHash("sha256").update(contents).digest("hex").slice(0,12);
  const name=`assets/${key}.${hash}.${ext}`;
  await writeFile(path.join(root,name),contents);
  return "/"+name;
};
const js=await insert("arkax",browser.outputFiles[0].contents,"js");
const stylesheet=await insert("arkax",css.code,"css");
const {default: server}=await import(pathToFileURL(path.join(temp,"render.cjs")));
const title="Structural Engineering Services in Miami, FL | ARKAX Engineering";
const description="Structural analysis, stair and guardrail engineering, steel connections, shoring, shop drawing review and project support in South Florida.";
const prod="https://arkaxeng.com";
const html=(privacy)=>`<!doctype html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${privacy?"Privacy Policy | ARKAX Engineering":title}</title>
<meta name="description" content="${description}"><link rel="canonical" href="${prod}${privacy?"/privacy/":"/"}">
<meta property="og:title" content="ARKAX Engineering"><meta property="og:description" content="Structured Protection through Precise Engineering."><meta property="og:type" content="website"><meta property="og:url" content="${prod}${privacy?"/privacy/":"/"}"><meta property="og:image" content="${prod}/og-arkax.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/x-icon" sizes="16x16 32x32 48x48 64x64" href="/favicon.ico?v=arkax-wordmark3"><link rel="icon" type="image/png" sizes="64x64" href="/arkax-wordmark-tab.png?v=3"><link rel="icon" type="image/svg+xml" sizes="any" href="/favicon.svg?v=3"><link rel="stylesheet" href="${stylesheet}"><script defer src="${js}"></script></head>
<body><div id="arkax-root">${server.render(privacy)}</div></body></html>
`;
await writeFile(path.join(root,"index.html"),html(false));
await writeFile(path.join(root,"privacy","index.html"),html(true));
await rm(temp,{recursive:true,force:true});
for(const [route,target] of Object.entries({about:"about",services:"services",contact:"contact",projects:"experience"})){
  await mkdir(path.join(root,route),{recursive:true});
  await writeFile(path.join(root,route,"index.html"),`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="0;url=/#${target}"><title>ARKAX Engineering</title></head><body><a href="/#${target}">Continue to ARKAX Engineering</a></body></html>\n`);
}
await writeFile(path.join(root,"404.html"),'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found | ARKAX Engineering</title></head><body><main><h1>Page not found</h1><p><a href="/">Visit ARKAX Engineering</a> · <a href="/#contact">Contact</a></p></main></body></html>\n');
