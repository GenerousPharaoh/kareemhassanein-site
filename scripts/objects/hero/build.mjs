// From the repository root, run node scripts/objects/hero/build.mjs <scratch folder>
// Set CXX to a C++20 compiler. Source OBJs and intermediates stay out of public/.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { resolve, join } from 'node:path';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';

const out = 'public/objects/hero';
const scratch = resolve(process.argv[2] || 'output/objects/hero');
await Promise.all([scratch, out].map(d => mkdir(d, {recursive:true})));
const base = 'https://media.githubusercontent.com/media/olivercase/body_parts_3d_api/main/meshes/';
const files = [
  [
    "FJ3159_BP23671_FMA13073_Second lumbar vertebra.obj",
    "f754ca81497dbf3d52a96d4243c74c692c6d3b4a5027db4d950bf6934e5a728a",
    "L2"
  ],
  [
    "FJ3162_BP23454_FMA13074_Third lumbar vertebra.obj",
    "eefd71864836c9138d817d757932c987f94b0aff72fd825d92153052d4bf25b4",
    "L3"
  ],
  [
    "FJ3165_BP23680_FMA13075_Fourth lumbar vertebra.obj",
    "819bc08eef893a233a1292d76e9ba3c8d12151097526bca0624935dd10a95808",
    "L4"
  ],
  [
    "FJ3214_BP23406_FMA16034_Intervertebral disk of second lumbar vertebra.obj",
    "4f282d710c20d9e5df48897ce4eb4959f85f039053bbb4b61f440f2d508c58eb",
    "D2"
  ],
  [
    "FJ3215_BP23492_FMA16035_Intervertebral disk of third lumbar vertebra.obj",
    "acb6cc9e42c21395d01ffada9b7b76564818fefdf4787bd728ca216749793a37",
    "D3"
  ]
];
for (const [name, hash, key] of files) {
  const path = join(scratch, key + '.obj');
  let data;
  try {
    data = await readFile(path);
  } catch {
    const file = await fetch(base + encodeURIComponent(name));
    if (!file.ok) throw new Error('Unable to retrieve '+name);
    data = Buffer.from(await file.arrayBuffer());
    await writeFile(path,data);
  }
  if (createHash('sha256').update(data).digest('hex') !== hash) throw new Error('Source changed '+name);
}
const exe = join(scratch, process.platform==='win32' ? 'studies.exe' : 'studies');
const run = (bin, args) => execFileSync(bin, args, {stdio:'inherit', windowsHide:true});
run(process.env.CXX || 'clang++', ['-std=c++20','-O3','-Wall','-Wextra','-Wpedantic','-Werror','-pthread',
  'scripts/objects/hero/studies.cpp','-o',exe]);
const names = ['kinetikare', 'folio', 'endorphins', 'treatment-room', 'travel-journal'];
const one = process.argv[3];
if (one && !names.includes(one)) throw new Error(one);
run(exe,one ? [scratch,one] : [scratch]);
for(const name of one ? [one] : names){
  const body = await readFile(join(scratch,name+'.bin'));
  const output = gzipSync(body, { level:9 });
  await writeFile(join(out,name+'.mesh'),output);
  console.log(name,output.length,'bytes');
}
