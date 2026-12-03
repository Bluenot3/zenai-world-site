import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import test from 'node:test';
import ts from 'typescript';
const source = await readFile(new URL('../app/zen-weekly/publication.ts', import.meta.url), 'utf8');
const context = vm.createContext({ exports: {}, URL });
vm.runInContext(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, context);
const api = context.exports;
const issue = api.normalizeZenPublicationIssue({ id:'11111111-1111-4111-8111-111111111111',tab_slug:'weekly',issue_date:'2026-01-01',title:'The public edition',status:'published',cover_url:'https://media.example/cover.png?t=1',masthead:{} },'weekly');
const block = (kind, body, data={}, id='body') => api.normalizeZenPublicationBlock({id,issue_id:issue.id,kind,body,data,is_published:true,position:1});

test('article Markdown and reference images enter the archive and code examples do not',()=>{
 const visuals=api.extractZenPublicationVisuals(issue,[block('markdown','![System diagram](https://media.example/diagram.png)\n\n![Archive artwork][art]\n\n[art]: https://media.example/art.png\n\n```md\n![Example](https://media.example/not-an-image.png)\n```')]);
 assert.equal(visuals.length,3);
 assert.equal(visuals.find(v=>v.url.endsWith('diagram.png')).role,'infographic');
 assert.ok(visuals.some(v=>v.url.endsWith('art.png')));
 assert.ok(!visuals.some(v=>v.url.includes('not-an-image')));
});
test('HTML figures preserve captions, decode entities, support lazy images and reject scripts, trackers and unsafe schemes',()=>{
 const body='<script><img src="https://media.example/script.png"></script><figure><img data-src="https://media.example/chart.png?a=1&amp;b=2" alt="Statistics chart"><figcaption>Infographic: adoption &amp; usage</figcaption></figure><img src="https://media.example/pixel.gif" width="1" height="1"><img src="javascript:alert(1)"><img src="data:image/png;base64,AA">';
 const visuals=api.extractZenPublicationVisuals(issue,[block('html',body)]);
 assert.equal(visuals.length,2);
 const image=visuals[1]; assert.equal(image.url,'https://media.example/chart.png?a=1&b=2');assert.equal(image.caption,'Infographic: adoption & usage');assert.equal(image.role,'infographic');
});
test('media aliases are recovered and duplicate images retain cover and infographic membership',()=>{
 const visuals=api.extractZenPublicationVisuals(issue,[block('image','',{src:'https://media.example/cover.png?t=2',role:'infographic'}),block('gallery','',{images:[{image_url:'https://media.example/gallery.png',role:'artwork'}]},'gallery')]);
 assert.equal(visuals.length,2);assert.equal(visuals[0].role,'cover');assert.ok(visuals[0].roles.includes('cover'));assert.ok(visuals[0].roles.includes('infographic'));assert.ok(visuals[1].url.endsWith('gallery.png'));
});
test('only the requested issue contributes images and explicit artwork classification wins over incidental words',()=>{
 const other={...block('image','',{url:'https://media.example/private.png'}),issueId:'not-this-issue'};
 const artwork=block('image','',{url:'https://media.example/art.png',alt:'Conceptual diagram painting',role:'artwork'},'art');
 const visuals=api.extractZenPublicationVisuals(issue,[other,artwork]);
 assert.equal(visuals.length,2);assert.equal(visuals[1].role,'artwork');assert.equal(api.normalizeZenPublicationBlock({id:'private',issue_id:issue.id,kind:'image',data:{url:'https://media.example/private.png'},is_published:false}),null);
});
test('a root-relative publication image is resolved and non-public URL schemes are excluded',()=>{
 assert.equal(api.publicationImageUrl('/media/cover.webp'),'https://www.zenai.world/media/cover.webp');
 for(const url of ['javascript:alert(1)','data:image/png;base64,AA','https://user:pass@example.com/x.png','http://127.0.0.1/secret','blob:https://example.com/1']) assert.equal(api.publicationImageUrl(url),null);
});
