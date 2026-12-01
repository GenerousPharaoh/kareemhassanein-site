import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';

const {chromium}=createRequire('C:/Work/Portfolio/captures-2026-10/_tools/package.json')('playwright-core');
const arg=name=>process.argv.find(value=>value.startsWith('--'+name+'='))?.split('=').slice(1).join('=');
const base=arg('base')||'http://127.0.0.1:4323';
const out=path.resolve(arg('out')||'output/process-review-v3');
const names=['Assess','Plan','Build','Run'];
const captions=['Original services page','Services grouped by discipline','Redesigned site on desktop and phone','Booking connected to Jane'];
await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const access=async options=>{
  const context=await browser.newContext(options);
  if(process.env.VERCEL_OIDC_TOKEN&&new URL(base).hostname.endsWith('.vercel.app')){
    await context.route('**/*',route=>route.continue(new URL(route.request().url()).origin===new URL(base).origin
      ? {headers:{...route.request().headers(),'x-vercel-trusted-oidc-idp-token':process.env.VERCEL_OIDC_TOKEN}} : {}));
  }
  return context;
};
const start=async page=>{
  await page.goto(base+'/about',{waitUntil:'domcontentloaded'});
  await page.evaluate(()=>document.fonts.ready);
  const drawing=page.locator('[data-process-drawing]');
  await drawing.scrollIntoViewIfNeeded();
  return page.getByRole('navigation',{name:'How I work'});
};
const waitForShot=(page,i)=>page.waitForFunction(index=>{
  const drawing=document.querySelector('[data-process-drawing]');
  return drawing.dataset.active===String(index)
    && Number(drawing.style.getPropertyValue('--process-position'))===index;
},i);

try{
  for(const [width,height] of [[390,844],[1280,680],[1440,900],[320,568],[844,390]].filter(([width])=>!process.argv.includes('--desktop-only')||width>=1280)){
    const phone=width<900;
    const context=await access({viewport:{width,height},isMobile:phone,hasTouch:phone});
    const page=await context.newPage();
    const issues=[];
    page.on('pageerror',error=>issues.push(error.message));
    const nav=await start(page);
    const drawing=page.locator('[data-process-drawing]');
    const shots=drawing.locator('[data-process-shot]');
    await page.waitForFunction(()=>document.querySelectorAll('[data-process-shot][data-decoded]').length===4);
    for(const [i,name] of names.entries()){
      if(i===2) await drawing.evaluate(el=>{
        const start=performance.now();
        const trace=window.processTrace=[];
        const update=now=>{
          trace.push(Number(el.style.getPropertyValue('--process-position')));
          if(now-start<1600) requestAnimationFrame(update);
        };
        requestAnimationFrame(update);
      });
      await nav.getByRole('link',{name,exact:true}).click();
      if(i===2) {
        await page.waitForFunction(()=>{
          const p=Number(document.querySelector('[data-process-drawing]').style.getPropertyValue('--process-position'));
          return p>1.14&&p<1.95;
        });
        if(width>=1280||width===390) await page.screenshot({path:path.join(out,'handoff-'+width+'.png')});
      }
      await waitForShot(page,i);
      assert.equal(await nav.getByRole('link',{name,exact:true}).getAttribute('aria-current'),'step');
      assert.equal(await drawing.locator('[data-process-caption]').textContent(),captions[i]);
      const clip=await shots.nth(i).evaluate(el=>getComputedStyle(el).clipPath);
      assert.match(clip,/^inset\(0(?:px|%)(?: 0(?:px|%)){0,3}\)$/, 'The chosen capture should fill the aperture');
      const step=await page.getByRole('heading',{name,exact:true}).boundingBox();
      assert.ok(step.y>=60&&step.y<height-60,'Heading sits outside the readable viewport');
      if(phone&&height>630) {
        const box=await drawing.boundingBox();
        assert.ok(box.y+box.height<=step.y,'The sticky preview covers the current step');
      }
      if(i===2){
        const trace=await page.evaluate(()=>window.processTrace);
        assert.ok(new Set(trace.filter(p=>p>1&&p<2)).size>5,'The wipe moves through intermediate positions');
      }
      if([390,1280,1440].includes(width)) await page.screenshot({path:path.join(out,'step-'+i+'-'+width+'.png')});
    }
    await nav.getByRole('link',{name:'Plan',exact:true}).click();
    await page.waitForFunction(()=>{
      const p=Number(document.querySelector('[data-process-drawing]').style.getPropertyValue('--process-position'));
      return p>1.08&&p<2.8;
    });
    await nav.getByRole('link',{name:'Build',exact:true}).click();
    await waitForShot(page,2);
    await page.emulateMedia({reducedMotion:'reduce'});
    await nav.getByRole('link',{name:'Run',exact:true}).click();
    await waitForShot(page,3);
    await page.waitForTimeout(220);
    assert.equal(await drawing.evaluate(el=>Number(el.style.getPropertyValue('--process-position'))),3);
    assert.deepEqual(issues,[]);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    console.log(width+'×'+height+' all four captures and anchors, reversible wipe and reduced motion passed.');
    await context.close();
  }

  const slow=await access({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  let release;
  const wait=new Promise(resolve=>{release=resolve;});
  await slow.route('**/work-media/endorphins/menu--phone-*',async route=>{await wait; await route.continue();});
  const slowPage=await slow.newPage();
  const nav=await start(slowPage);
  await nav.getByRole('link',{name:'Plan',exact:true}).click();
  await slowPage.waitForFunction(()=>document.querySelector('[data-process-drawing]').dataset.active==='1');
  assert.equal(await slowPage.locator('[data-process-shot]').nth(1).evaluate(el=>getComputedStyle(el).visibility),'hidden');
  assert.equal(await slowPage.locator('[data-process-drawing]').evaluate(el=>Number(el.style.getPropertyValue('--process-position'))),0);
  assert.equal(await slowPage.locator('[data-process-caption]').textContent(),captions[0]);
  release();
  await waitForShot(slowPage,1);
  await slow.close();
  console.log('Slow capture: the previous screen stays visible until the next screen has decoded.');

  const native=await access({viewport:{width:390,height:844},javaScriptEnabled:false});
  const nativePage=await native.newPage();
  await nativePage.goto(base+'/about');
  assert.equal(await nativePage.locator('[data-process-step]').count(),4);
  assert.ok(await nativePage.getByRole('link',{name:/Endorphins case study/}).isVisible());
  await nativePage.getByRole('navigation',{name:'How I work'}).getByRole('link',{name:'Run',exact:true}).click();
  await nativePage.waitForURL('**/about#process-4');
  assert.ok(await nativePage.getByRole('heading',{name:'Run',exact:true}).isVisible());
  await native.close();
  console.log('Static capture, all four text steps, and native links work without JavaScript.');
}finally{
  await browser.close();
}
