const assert = require("node:assert/strict");
const {spawn} = require("node:child_process");
const {existsSync, mkdtempSync, readFileSync} = require("node:fs");
const {tmpdir} = require("node:os");
const {join} = require("node:path");
const {pathToFileURL} = require("node:url");
const {setTimeout: esperar} = require("node:timers/promises");

const chrome = process.env.CHROME_PATH || [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
].find(existsSync);
assert.ok(chrome, "Defina CHROME_PATH para o executável do Chrome ou Edge.");
const perfil = mkdtempSync(join(tmpdir(),"clima-teste-"));
const pagina = pathToFileURL(join(__dirname,"..","prototipo","index.html")).href;
const processo = spawn(chrome, [
  "--headless", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
  "--remote-debugging-port=0", "--user-data-dir="+perfil, "about:blank"
], {windowsHide:true, stdio:"ignore"});

async function ate(fn) {
  for (let i=0; i<100; i++) {
    const v = await fn();
    if (v) return v;
    await esperar(100);
  }
  throw new Error("Tempo esgotado durante o teste no navegador.");
}
async function verificar() {
  const porta = await ate(() => {
    const arquivo = join(perfil,"DevToolsActivePort");
    return existsSync(arquivo) && readFileSync(arquivo,"utf8").split(/\r?\n/)[0];
  });
  const alvos = await (await fetch("http://127.0.0.1:"+porta+"/json/list")).json();
  const ws = new WebSocket(alvos.find(a => a.type === "page").webSocketDebuggerUrl);
  try {
    await new Promise((resolve, reject) => {
      ws.addEventListener("open",resolve,{once:true});
      ws.addEventListener("error",reject,{once:true});
    });
    let id = 0;
    const respostas = new Map();
    ws.addEventListener("message", ({data}) => {
      const mensagem = JSON.parse(data);
      const retorno = respostas.get(mensagem.id);
      if (retorno) { respostas.delete(mensagem.id); retorno(mensagem); }
    });
    const cmd = (method,params={}) => new Promise((resolve,reject) => {
      const n = ++id;
      const timer = setTimeout(() => reject(new Error(method+" expirou")),10000);
      respostas.set(n,resposta => {
        clearTimeout(timer);
        if (resposta.error) reject(new Error(resposta.error.message));
        else resolve(resposta.result);
      });
      ws.send(JSON.stringify({id:n,method,params}));
    });
    const js = async expression => {
      const {result,exceptionDetails} = await cmd("Runtime.evaluate",{expression,returnByValue:true});
      assert.ok(!exceptionDetails,result.description);
      return result.value;
    };
    const cards = () => js("document.querySelectorAll('article').length");
    const valor = (seletor,valor) => js(`(() => {
      const el = document.querySelector(${JSON.stringify(seletor)});
      el.value = ${JSON.stringify(valor)};
      el.dispatchEvent(new Event(el.type === 'search' ? 'input' : 'change',{bubbles:true}));
    })()`);
    await cmd("Emulation.setDeviceMetricsOverride",{width:1280,height:800,deviceScaleFactor:1,mobile:false});
    await cmd("Page.navigate",{url:pagina});
    await ate(async () => (await cards()) === 4);
    assert.equal(await js("document.querySelector('#salvar').disabled"),true);
    await valor("#busca","comunicacao");
    assert.equal(await cards(),2);
    await valor("#filtro","Atrasada");
    assert.equal(await cards(),1);
    await valor("#filtro","*");
    await valor("#busca","");
    await valor("article:nth-child(1) select","Realizada");
    await valor("article:nth-child(2) select","Atrasada");
    assert.match(await js("document.querySelector('#pendencias').textContent"),/2 alterações/);
    await js("document.querySelector('#atualizar').click()");
    assert.equal(await js("document.querySelector('dialog').open"),true);
    await js("document.querySelector('[value=cancelar]').click()");
    await ate(async () => !(await js("document.querySelector('dialog').open")));
    await js("document.querySelector('#salvar').click()");
    await ate(async () => /2 status salvos/.test(await js("document.querySelector('#feedback').textContent")));
    await valor("#perfil","carla");
    await ate(async () => (await cards()) === 2);
    assert.equal(await js("document.querySelector('article select').value"),"Realizada");
    await valor("#perfil","bruno");
    await ate(async () => /PA-000005/.test(await js("document.querySelector('#acoes').textContent")));
    await valor("#perfil","diego");
    await ate(async () => /não tem ações/.test(await js("document.querySelector('#acoes').textContent")));
    await valor("#perfil","sem-vinculo");
    await ate(async () => /sem vínculo/.test(await js("document.querySelector('#feedback').textContent")));
    for (const width of [360,390,1280]) {
      await cmd("Emulation.setDeviceMetricsOverride",{width,height:800,deviceScaleFactor:1,mobile:false});
      await valor("#perfil","ana");
      await ate(async () => (await cards()) === 4);
      assert.equal(await js("document.documentElement.scrollWidth <= innerWidth"),true);
      assert.equal(await js("document.querySelector('article select').value"),"Realizada");
    }
    await valor("article select","Cancelada");
    await valor("#perfil","bruno");
    assert.equal(await js("document.querySelector('dialog').open"),true);
    await js("document.querySelector('[value=descartar]').click()");
    await ate(async () => /PA-000005/.test(await js("document.querySelector('#acoes').textContent")));
    await valor("#perfil","ana");
    await ate(async () => (await cards()) === 4);
    assert.equal(await js("document.querySelector('article select').value"),"Realizada");
    await cmd("Page.reload");
    await ate(async () => (await cards()) === 4);
    assert.equal(await js("document.querySelector('article select').value"),"Realizada");
    console.log("Chrome/Edge: perfis, busca, filtro, lote, descarte, recarga e layout (360, 390 e 1280 px) aprovados.");
  } finally {
    ws.close();
  }
}
verificar().catch(erro => { console.error(erro); process.exitCode=1; }).finally(() => processo.kill());
