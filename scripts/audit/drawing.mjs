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
    const names=['Planning','Design','Revisions','After launch'];
    const jump=i=>nav.getByRole('link',{name:names[i],exact:true}).click();
    await drawing.scrollIntoViewIfNeeded();
    await drawing.evaluate(el=>{
      const part=name=>el.querySelector(`[data-part="${name}"]`);
      const mark=el.querySelector('[data-mark]');
      const length=mark.getTotalLength();
      window.processFrames=[];
      new MutationObserver(()=>{
        const progress=Number(el.style.getPropertyValue('--process-position'));
        const offset=Number(mark.getAttribute('stroke-dashoffset'));
        const tip=part('pencil').transform.baseVal[0].matrix;
        const point=mark.getPointAtLength((1-offset)*length);
        window.processFrames.push({
          progress,
          miss:offset>0 && offset<1 && progress<1 ? Math.hypot(point.x-tip.e,point.y-tip.f) : null,
          times:part('times').getBoundingClientRect().top,
          print:part('print').getBoundingClientRect().top,
          phone:part('phone').getBoundingClientRect().left,
        });
      }).observe(el,{attributes:true,attributeFilter:['style']});
    });
    for(const [i,name] of names.entries()) {
      await jump(i);
      if(i===2) {
        await page.waitForFunction(()=>window.processFrames.some(f=>f.progress>1.1&&f.progress<1.94));
        await page.screenshot({path:path.join(out,`morph-${width}-middle.png`)});
      }
      await waitForStep(i);
      assert.equal(await nav.getByRole('link',{name,exact:true}).getAttribute('aria-current'),'location');
      const state=await drawing.evaluate(el=>{
        const art=el.querySelector('svg').getBoundingClientRect();
        const inFrame=selector=>{
          const r=el.querySelector(selector).getBoundingClientRect();
          return r.width>0 && r.height>0 && r.left>=art.left && r.top>=art.top && r.right<=art.right && r.bottom<=art.bottom;
        };
        return [
          inFrame('[data-part="lens"] > circle[r="110"]'),
          inFrame('[data-part="pencil"]'),
          inFrame('[data-part="phone"] > rect[width="216"]'),
          inFrame('[data-part="calendar"]'),
        ];
      });
      assert.deepEqual(state,[[true,false,false,false],[false,true,false,false],[false,false,true,false],[true,false,false,true]][i],name);
      await page.screenshot({path:path.join(out,`drawing-${width}-${i}.png`)});
    }
    const frames=await page.evaluate(()=>window.processFrames);
    const marks=frames.filter(f=>f.miss!==null);
    assert.ok(marks.length>1 && marks.every(f=>f.miss<.1),'The pencil must follow its line');
    const revision=frames.filter(f=>f.progress>=1&&f.progress<=2);
    assert.ok(new Set(revision.map(f=>f.progress)).size>5,'Missing intermediate illustrations');
    assert.ok(revision[0].times>revision[0].print && revision.at(-1).times<revision.at(-1).print,'Openings must move above the illustration');
    assert.ok(revision.at(-1).phone<revision[0].phone,'The phone should move into view');

    // Change direction during the return trip.
    await jump(1);
    await page.waitForFunction(()=>{
      const progress=Number(document.querySelector('[data-process-drawing]').style.getPropertyValue('--process-position'));
      return progress<2.8&&progress>1.1;
    });
    await jump(2);
    await waitForStep(2);
    await jump(3);
    await waitForStep(3);
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForFunction(()=>document.documentElement.dataset.motion==='off');
    await jump(0);
    await waitForStep(0);
    await jump(3);
    await waitForStep(3);
    await page.waitForTimeout(240);
    assert.equal(await progress(),3,'The reduced-motion drawing should remain still');
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));

    // A topic jump must retain the router state needed to return from the AI page.
    await jump(1);
    await waitForStep(1);
    await page.locator('[data-process]').getByRole('link',{name:'How I use AI',exact:true}).click();
    await page.waitForURL(base+'/ai');
    assert.ok(!(await page.locator('main').innerText()).includes('stay in your name'));
    assert.ok((await page.locator('main').innerText()).includes('You approve the design and wording before publication.'));
    await page.screenshot({path:path.join(out,`ai-${width}.png`),fullPage:true});
    await page.goBack();
    await page.waitForSelector('[data-process-drawing]');
    await waitForStep(1);
    assert.deepEqual(errors,[]);
    checks.push(`${width}: pencil alignment, booking revision, reversal, reduced motion and Back`);
    console.log('PASS '+checks.at(-1));
    await ctx.close();
  }
  const ctx=await context({viewport:{width:390,height:844},javaScriptEnabled:false});
  const page=await ctx.newPage();await page.goto(base+'/about',{waitUntil:'networkidle'});
  assert.equal(await page.locator('[data-process-step]').count(),4);
  await page.locator('[data-process-drawing]').scrollIntoViewIfNeeded();
  assert.ok(await page.locator('[data-part="desktop"]').isVisible());
  assert.ok(await page.locator('[data-part="lens"] > circle[r="110"]').isVisible());
  assert.equal(await page.locator('h1').count(),1);
  checks.push('No JavaScript: complete process text and a finished illustration');console.log('PASS '+checks.at(-1));
  await ctx.close();
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({base,checks},null,2));
} finally {await browser.close();}
