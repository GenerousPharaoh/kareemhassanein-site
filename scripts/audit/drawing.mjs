import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire('C:/Work/Portfolio/captures-2026-10/_tools/package.json');
const {chromium}=require('playwright-core');
const base=process.argv.find(a=>a.startsWith('--base='))?.slice(7)||'http://127.0.0.1:4323';
const out=path.resolve(process.argv.find(a=>a.startsWith('--out='))?.slice(6)||'output/flow/drawing');
fs.mkdirSync(out,{recursive:true});
const checks=[];
const browser=await chromium.launch({channel:'chrome',headless:true});
async function context(options={}) {
  const ctx=await browser.newContext(options);
  if(process.env.VERCEL_OIDC_TOKEN && new URL(base).hostname.endsWith('.vercel.app')) await ctx.route('**/*',route=>route.continue(new URL(route.request().url()).origin===new URL(base).origin?{headers:{...route.request().headers(),'x-vercel-trusted-oidc-idp-token':process.env.VERCEL_OIDC_TOKEN}}:{}));
  return ctx;
}
try {
  for(const [width,height] of [[390,844],[1280,680],[1440,900]].filter(([width])=>!process.argv.includes('--desktop-only')||width>=1280)) {
    const ctx=await context({viewport:{width,height},isMobile:width===390,hasTouch:width===390});
    const page=await ctx.newPage();
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(base+'/about',{waitUntil:'networkidle'});
    const drawing=page.locator('[data-process-drawing]');
    const nav=page.getByRole('navigation',{name:'How I work'});
    const progress=()=>drawing.evaluate(el=>Number(el.style.getPropertyValue('--process-position')));
    const waitForStep=i=>page.waitForFunction(i=>{
      const el=document.querySelector('[data-process-drawing]');
      return Number(el.style.getPropertyValue('--process-position'))===i&&el.dataset.active===String(i);
    },i);
    await drawing.scrollIntoViewIfNeeded();
    for(const [i,name] of ['Assess','Plan','Build','Run'].entries()) {
      if(i===2) await drawing.evaluate(el=>{
        const start=performance.now();
        const panels=[...el.querySelectorAll('[data-process-panel]')];
        window.processFrames=[];
        const sample=now=>{
          window.processFrames.push({
            progress:Number(el.style.getPropertyValue('--process-position')),
            details:panels.map(panel=>[...panel.querySelectorAll('[data-process-detail]')]
              .reduce((sum,scene)=>sum+Number(getComputedStyle(scene).opacity),0)),
            turns:panels.map(panel=>Number(panel.getAttribute('transform')?.match(/rotate\(([-\d.]+)/)?.[1] ?? 0)),
          });
          if(now-start<1800) requestAnimationFrame(sample);
        };
        requestAnimationFrame(sample);
      });
      await nav.getByRole('link',{name,exact:true}).click();
      if(i===2) {
        await page.waitForFunction(()=>{
          const progress=Number(document.querySelector('[data-process-drawing]').style.getPropertyValue('--process-position'));
          return progress>1.1&&progress<1.94;
        });
        await page.screenshot({path:path.join(out,`morph-${width}-middle.png`)});
      }
      await waitForStep(i);
      assert.equal(await nav.getByRole('link',{name,exact:true}).getAttribute('aria-current'),'step');
      assert.ok(await drawing.locator(`[data-scene="${i}"]`).evaluateAll(elements=>elements.every(el=>getComputedStyle(el).opacity==='1')));
      assert.ok(await drawing.locator('[data-process-panel]').evaluateAll(elements=>elements.every(el=>el.transform.baseVal.getItem(0).angle===0)));
      if(i!==2) await page.screenshot({path:path.join(out,`morph-${width}-${name.toLowerCase()}.png`)});
      if(i===2) {
        const frames=await page.evaluate(()=>window.processFrames);
        assert.ok(new Set(frames.filter(f=>f.progress>1&&f.progress<2).map(f=>f.progress)).size>5,'The illustration must move through intermediate positions');
        assert.ok(frames.every(f=>f.details.every(opacity=>Math.abs(opacity-1)<0.01)),'A panel lost its linework during the change');
        assert.ok(frames.some(f=>f.turns[0]<-2&&f.turns[2]>2),'Panels should travel along distinct arcs');
        await page.screenshot({path:path.join(out,`morph-${width}-finished.png`)});
      }
    }
    // Reverse before the first movement ends, then let Build settle.
    await nav.getByRole('link',{name:'Plan',exact:true}).click();
    await page.waitForFunction(()=>{
      const progress=Number(document.querySelector('[data-process-drawing]').style.getPropertyValue('--process-position'));
      return progress<2.8&&progress>1.1;
    });
    await nav.getByRole('link',{name:'Build',exact:true}).click();
    await waitForStep(2);
    assert.equal(await drawing.locator('[data-process-surface]').first().getAttribute('width'),'318.00');
    await nav.getByRole('link',{name:'Run',exact:true}).click();
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForFunction(()=>document.documentElement.dataset.motion==='off');
    await nav.getByRole('link',{name:'Assess',exact:true}).click();
    await waitForStep(0);
    await nav.getByRole('link',{name:'Run',exact:true}).click();
    await waitForStep(3);
    await page.waitForTimeout(240);
    assert.equal(await progress(),3,'The reduced-motion drawing should remain still');
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    assert.deepEqual(errors,[]);
    checks.push(`${width}: four complete drawings, continuous detail, rapid reversal and reduced motion`);
    console.log('PASS '+checks.at(-1));
    await page.goto(base+'/ai',{waitUntil:'networkidle'});
    assert.ok(!(await page.locator('main').innerText()).includes('stay in your name'));
    assert.ok((await page.locator('main').innerText()).includes('until you have approved it'));
    await page.screenshot({path:path.join(out,`ai-${width}.png`),fullPage:true});
    await ctx.close();
  }
  const ctx=await context({viewport:{width:390,height:844},javaScriptEnabled:false});
  const page=await ctx.newPage();await page.goto(base+'/about',{waitUntil:'networkidle'});
  assert.equal(await page.locator('[data-process-step]').count(),4);
  assert.ok(await page.locator('[data-scene="0"]').evaluateAll(elements=>elements.every(el=>getComputedStyle(el).opacity==='1')));
  assert.equal(await page.locator('h1').count(),1);
  checks.push('No JavaScript: complete process text and a finished illustration');console.log('PASS '+checks.at(-1));
  await ctx.close();
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({base,checks},null,2));
} finally {await browser.close();}
