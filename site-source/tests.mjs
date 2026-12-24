import assert from "node:assert/strict";
import test from "node:test";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { JSDOM } from "jsdom";

const dir=path.resolve(process.env.ARKAX_WEB_ROOT || "..");
const index=await readFile(path.join(dir,"index.html"),"utf8");
const privacy=await readFile(path.join(dir,"privacy/index.html"),"utf8");
const js=index.match(/<script defer src="([^"]+)"/)[1];
const css=index.match(/<link rel="stylesheet" href="([^"]+)"/)[1];
const script=await readFile(path.join(dir,js),"utf8");
const pause=()=>new Promise(resolve=>setTimeout(resolve,60));
async function page(doc, url, fetchFn){
  const dom=new JSDOM(doc,{url,runScripts:"outside-only",pretendToBeVisual:true});
  const w=dom.window;
  w.IntersectionObserver=class{observe(){} disconnect(){}};
  w.Request=globalThis.Request; w.Response=globalThis.Response;
  w.fetch=fetchFn??(()=>{throw new Error("Unexpected network request")});
  const errors=[];
  w.addEventListener("error",e=>errors.push(e.error));
  const prev=w.console.error;
  w.console.error=(...args)=>{errors.push(...args);prev(...args)};
  w.eval(script); await pause();
  assert.deepEqual(errors,[]);
  return {dom,w,d:w.document,errors};
}
test("renders public HTML and all local images resolve",async()=>{
  assert.match(index,/Structured protection/);
  assert.match(index,/Request a Quote/);
  assert.match(privacy,/Privacy Policy/);
  assert.doesNotMatch(index,/chatgpt\.site|codex-preview/);
  const styles=await readFile(path.join(dir,css),"utf8");
  for(const part of [index,privacy,styles]){
    for(const [,url] of part.matchAll(/(\/[a-z0-9/-]+\.(?:png|svg|webp|jpg))/gi)){
      if(!url.startsWith("//")) assert.ok((await stat(path.join(dir,url))).isFile(),url);
    }
  }
});
test("switches languages, opens the index and closes it on navigation",async()=>{
  const {dom,d,errors}=await page(index,"https://arkaxeng.com/");
  const indexButton=d.querySelector(".hamburger");
  indexButton.click(); await pause();
  assert.equal(indexButton.getAttribute("aria-expanded"),"true");
  const es=[...d.querySelectorAll(".language button")].find(x=>x.textContent==="ES");
  es.click(); await pause();
  assert.match(d.querySelector("h1").textContent,/Protección estructural/);
  assert.equal(d.documentElement.lang,"es");
  d.querySelector('nav a[href="#services"]').click(); await pause();
  assert.equal(indexButton.getAttribute("aria-expanded"),"false");
  assert.match(d.querySelector("form .consent a").href,/\/privacy\/\?lang=es$/);
  assert.deepEqual(errors,[]);
  dom.window.close();
});
test("loads Spanish privacy page via the public pathname",async()=>{
  const {dom,d,errors}=await page(privacy,"https://arkaxeng.com/privacy/?lang=es");
  assert.equal(d.querySelector("h1").textContent,"Política de Privacidad");
  assert.deepEqual(errors,[]);
  dom.window.close();
});
test("contact form keeps current provider, shows errors and resets only on success",async()=>{
  const calls=[];
  const {dom,w,d}=await page(index,"https://arkaxeng.com/",async (url,req)=>{
    calls.push([url,JSON.parse(req.body)]);
    return {ok:calls.length===2,json:async()=>({success:calls.length===2})};
  });
  const form=d.querySelector(".inquiry-form");
  form.elements.name.value="Test (mock)";
  form.elements.email.value="mock@example.com";
  form.elements.phone.value="(555) 000-0000";
  form.elements.city.value="Miami";
  form.elements.type.selectedIndex=1;
  form.elements.message.value="Simulated test only.";
  form.elements.consent.checked=true;
  assert.equal(form.checkValidity(),true);
  form.dispatchEvent(new w.Event("submit",{bubbles:true,cancelable:true})); await pause();
  assert.match(form.querySelector("[role=status]").textContent,/couldn’t send/);
  assert.equal(form.elements.message.value,"Simulated test only.");
  form.dispatchEvent(new w.Event("submit",{bubbles:true,cancelable:true})); await pause();
  assert.match(form.querySelector("[role=status]").textContent,/was sent/);
  assert.equal(form.elements.message.value,"");
  assert.equal(calls.length,2);
  assert.equal(calls[0][0],"https://api.web3forms.com/submit");
  assert.equal(calls[0][1].email,"mock@example.com");
  assert.equal(calls[0][1].consent,"Yes");
  dom.window.close();
});

test("optional inquiry details toggle without clearing checked fields",async()=>{
  const {dom,d,errors}=await page(index,"https://arkaxeng.com/");
  const form=d.querySelector(".inquiry-form"), btn=form.querySelector(".mobile-info-toggle"), info=form.querySelector("#available-project-info");
  assert.equal(btn.type,"button");
  assert.equal(btn.getAttribute("aria-expanded"),"false");
  btn.click(); await pause();
  assert.equal(btn.getAttribute("aria-expanded"),"true");
  assert.ok(info.classList.contains("mobile-info-open"));
  const opt=info.querySelector('input[type="checkbox"]');
  opt.click(); btn.click(); await pause();
  assert.equal(btn.getAttribute("aria-expanded"),"false");
  assert.ok(!info.classList.contains("mobile-info-open"));
  assert.equal(opt.checked,true);
  assert.ok(new dom.window.FormData(form).getAll("available").includes(opt.value));
  assert.deepEqual(errors,[]); dom.window.close();
});
test("both pages include the official social profiles and bilingual sitemap",async()=>{
  const urls=["https://www.linkedin.com/company/arkaxengineering/","https://www.facebook.com/ArkaxEngineering/","https://www.instagram.com/arkaxeng/"];
  for(const [doc,url] of [[index,"https://arkaxeng.com/?lang=es"],[privacy,"https://arkaxeng.com/privacy/?lang=es"]]){
    const {dom,d,errors}=await page(doc,url); const footer=d.querySelector(".arkax-footer");
    assert.ok(footer);
    assert.deepEqual([...footer.querySelectorAll(".arkax-social a")].map(a=>a.getAttribute("href")),urls);
    assert.ok(footer.querySelector(".arkax-footer-nav ul").textContent.includes("Servicios"));
    assert.ok(footer.querySelector('a[href="/privacy/?lang=es"]'));
    assert.deepEqual(errors,[]); dom.window.close();
  }
});

test("public contact routes use the inquiry form and do not expose the owner phone",async()=>{
  for(const [doc,url,home] of [[index,"https://arkaxeng.com/",true],[index,"https://arkaxeng.com/?lang=es",true],[privacy,"https://arkaxeng.com/privacy/",false],[privacy,"https://arkaxeng.com/privacy/?lang=es",false]]){
    const {dom,d}=await page(doc,url);
    assert.equal(d.querySelector('a[href^="tel:"]'),null);
    assert.doesNotMatch(d.body.textContent,/823-4172/);
    const link=d.querySelector(".arkax-footer-contact > a");
    const expected=home?"#contact":"/?lang="+(url.includes("lang=es")?"es":"en")+"#contact";
    assert.equal(link.getAttribute("href"),expected);
    if(home){
      assert.ok(d.querySelector("#contact form.inquiry-form input[name=phone]"));
      assert.equal(d.querySelector('a[href^="mailto:"]'),null);
    }
    dom.window.close();
  }
});

test("section titles, menu and service cards are free of decorative numbers",async()=>{
  for(const lang of ["en","es"]){
    const {dom,d}=await page(index,"https://arkaxeng.com/?lang="+lang);
    assert.equal(d.querySelectorAll(".chapter-label,.service-chapter-number,.service-side-label,.hero .eyebrow").length,0);
    assert.equal(d.querySelectorAll("header nav a span,.flip-face>span,.exp-list article>span,.values article>span,.process-grid article>span").length,0);
    assert.equal(d.querySelectorAll("#services .flip-card").length,8);
    assert.equal(d.querySelectorAll(".process-grid article").length,4);
    for(const id of ["services","experience","about","process","contact"]){
      assert.ok(d.querySelector("#"+id+" h2").textContent.trim());
      assert.ok(d.querySelector('header nav a[href="#'+id+'"]'));
    }
    dom.window.close();
  }
});

test("experience emphasizes content and uses a small original portrait",async()=>{
  const {dom,d}=await page(index,"https://arkaxeng.com/");
  const exp=d.querySelector("#experience .exp-layout");
  const portrait=exp.querySelector(".exp-portrait");
  assert.equal(exp.querySelector(".exp-editorial").firstElementChild.tagName,"H2");
  assert.ok(exp.querySelector(".exp-summary figure figcaption").textContent.includes("Dariel Fuentes"));
  assert.equal(portrait.getAttribute("src"),"/experience/founder-portrait.jpg");
  assert.equal(portrait.getAttribute("width"),"1365");
  assert.equal(portrait.getAttribute("height"),"2048");
  assert.ok((await stat(path.join(dir,portrait.getAttribute("src")))).isFile());
  assert.equal(exp.querySelector(".exp-composite"),null);
  assert.equal(exp.querySelectorAll(".exp-list article").length,3);
  dom.window.close();
});

test("portfolio is bilingual, accessible, and linked from navigation and footer",async()=>{
  for(const lang of ["en","es"]){
    const {dom,d}=await page(index,"https://arkaxeng.com/?lang="+lang);
    const section=d.querySelector("#projects");
    const cards=section.querySelectorAll(".portfolio-group:not([aria-hidden]) .portfolio-card");
    assert.equal(cards.length,4);
    assert.equal(section.querySelectorAll(".portfolio-group[aria-hidden=true] .portfolio-card").length,4);
    assert.ok(d.querySelector('header nav a[href="#projects"]'));
    assert.ok(d.querySelector('.arkax-footer nav a[href="#projects"]'));
    assert.equal(section.querySelector("h2").textContent,lang==="en"?"Selected projects.":"Proyectos seleccionados.");
    assert.ok(section.querySelector(".portfolio-pause"));
    const pause=section.querySelector(".portfolio-pause");
    assert.equal(pause.getAttribute("aria-pressed"),"false");
    pause.click();await pauseForPortfolio();
    assert.equal(pause.getAttribute("aria-pressed"),"true");
    dom.window.close();
  }
});
const pauseForPortfolio=()=>new Promise(resolve=>setTimeout(resolve,60));

test("page metadata and home links follow both languages, with current service descriptions",async()=>{
  for(const [doc,url,privacyPage] of [[index,"https://arkaxeng.com/",false],[privacy,"https://arkaxeng.com/privacy/",true]]){
    const {dom,d}=await page(doc,url);
    const titleEn=d.title;
    const desc=()=>d.querySelector('meta[name="description"]').content;
    const descEn=desc();
    assert.equal(d.documentElement.lang,"en");
    assert.equal(d.querySelector('meta[property="og:title"]').content,titleEn);
    if(!privacyPage){
      assert.match(descEn,/additions, fences, gates, pergolas, canopies and railings/);
      assert.doesNotMatch(descEn,/shoring|shop drawing/);
    }
    const toggle=privacyPage?d.querySelector(".legal-header button"):d.querySelector(".language button:last-child");
    toggle.click();await pause();
    assert.equal(d.documentElement.lang,"es");
    assert.match(d.title,privacyPage?/Política de privacidad/:/Servicios de ingeniería estructural/);
    assert.notEqual(desc(),descEn);
    assert.equal(d.querySelector('meta[property="og:description"]').content,desc());
    assert.match(d.querySelector(privacyPage?".legal-brand":".home-link").getAttribute("aria-label"),/Inicio/);
    assert.match(d.querySelector(".arkax-footer-brand a").getAttribute("aria-label"),/Inicio/);
    if(!privacyPage) assert.match(desc(),/ampliaciones, cercas, portones, pérgolas, cubiertas y barandas/);
    (privacyPage?toggle:d.querySelector(".language button:first-child")).click();await pause();
    assert.equal(d.title,titleEn);
    assert.equal(desc(),descEn);
    assert.equal(d.documentElement.lang,"en");
    dom.window.close();
  }
});

test("service cards expose one heading each and floating prompt is not a heading",async()=>{
  for(const lang of ["en","es"]){
    const {dom,d}=await page(index,"https://arkaxeng.com/?lang="+lang);
    const cards=[...d.querySelectorAll("#services .flip-card")];
    assert.equal(cards.length,8);
    assert.equal(d.querySelectorAll("#services h3").length,8);
    for(const card of cards){
      assert.equal(card.querySelectorAll("h3").length,1);
      assert.equal(card.querySelector("h3").textContent,card.querySelector(".flip-title").textContent);
      assert.equal(card.querySelector(".flip-title").getAttribute("aria-hidden"),"true");
    }
    assert.equal(d.querySelector(".floating h2"),null);
    assert.ok(d.querySelector(".floating .float-title"));
    assert.equal(d.querySelector(".header-quote").getAttribute("aria-label"),lang==="en"?"Request a Quote":"Solicitar cotización");
    dom.window.close();
  }
});
