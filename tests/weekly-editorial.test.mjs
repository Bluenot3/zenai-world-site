import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import test from 'node:test';
import ts from 'typescript';
const source=await readFile(new URL('../app/zen-weekly/editorial.ts',import.meta.url),'utf8');
const context=vm.createContext({exports:{}});
vm.runInContext(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,context);
const {tokenizePublicationMarkdown,publicationOutline,articleReadingProgress}=context.exports;
const plain=value=>JSON.parse(JSON.stringify(value));

test('editorial Markdown preserves headings without blank lines, code with blank lines, lists, quotes and tables',()=>{
 const input='# A real heading\nAn opening paragraph.\n## The next idea\nA second paragraph.\n\n```js\nconst value = 1;\n\n# This stays code\n```\n\n| Measure | Context |\n| --- | --- |\n| Artifact | Original file |\n\n3. Inspect\n4. Compare\n\n> Keep the source.\n> Keep its context.\n\n---';
 const tokens=plain(tokenizePublicationMarkdown(input));
 assert.deepEqual(tokens.filter(t=>t.kind==='heading').map(t=>t.text),['A real heading','The next idea']);
 assert.equal(tokens.find(t=>t.kind==='code').text,'const value = 1;\n\n# This stays code');
 assert.deepEqual(tokens.find(t=>t.kind==='table').rows,[['Artifact','Original file']]);
 assert.deepEqual(tokens.find(t=>t.kind==='list'),{kind:'list',ordered:true,start:3,items:['Inspect','Compare']});
 assert.equal(tokens.find(t=>t.kind==='quote').text,'Keep the source. Keep its context.');
 assert.equal(tokens.at(-1).kind,'rule');
});
test('contents anchors remain unique for repeated source IDs and ignore headings inside code or private document inserts',()=>{
 const base={id:'repeat',issueId:'issue',kind:'markdown',position:1,heading:'**A chapter**',media:{},body:'# A heading\nParagraph\n\n~~~md\n# A code example\n~~~'};
 const chapters=plain(publicationOutline([base,{...base},{...base,kind:'html',heading:'Document',body:'<h1>Isolated document</h1>'}]));
 assert.equal(new Set(chapters.map(c=>c.id)).size,chapters.length);
 assert.equal(chapters[0].title,'A chapter');
 assert.deepEqual(chapters.map(c=>c.id),['weekly-section-1','weekly-section-1-heading-1','weekly-section-2','weekly-section-2-heading-1','weekly-section-3']);
 assert.ok(!chapters.some(c=>/code example|Isolated/.test(c.title)));
});
test('reference-style images and citations render without rewriting fenced or inline code examples',()=>{
 const tokens=plain(tokenizePublicationMarkdown('![System map][art]\n\n[Original source][source]\n\n`![Example][art]`\n\n```md\n![Example][art]\n\n[private]: https://example.com/not-a-definition\n```\n\n[art]: https://media.example/map.webp\n[source]: <https://example.com/source>'));
 assert.equal(tokens[0].text,'![System map](https://media.example/map.webp)');
 assert.equal(tokens[1].text,'[Original source](https://example.com/source)');
 assert.equal(tokens[2].text,'`![Example][art]`');
 assert.match(tokens.find(t=>t.kind==='code').text,/!\[Example\]\[art\]/);
 assert.match(tokens.find(t=>t.kind==='code').text,/\[private\]:/);
});
test('article progress uses the reading body instead of masthead or footer and stays bounded for short or invalid measurements',()=>{
 assert.equal(articleReadingProgress(0,500,3500,800),0);
 assert.equal(articleReadingProgress(500,500,3500,800),0);
 assert.equal(articleReadingProgress(1600,500,3500,800),50);
 assert.equal(articleReadingProgress(2700,500,3500,800),100);
 assert.equal(articleReadingProgress(9000,500,3500,800),100);
 assert.equal(articleReadingProgress(99,100,500,800),0);
 assert.equal(articleReadingProgress(100,100,500,800),100);
 assert.equal(articleReadingProgress(NaN,0,10,800),0);
});
test('overlapping image viewers restore the original scrolling state once and cleanup is idempotent',async()=>{
 const src=await readFile(new URL('../app/zen-weekly/scroll-lock.ts',import.meta.url),'utf8');
 const scope=vm.createContext({exports:{}});vm.runInContext(ts.transpileModule(src,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,scope);
 const lock=scope.exports.acquirePublicationScrollLock;
 const body={style:{overflow:'auto'}};const first=lock(body),second=lock(body);
 assert.equal(body.style.overflow,'hidden');first();first();assert.equal(body.style.overflow,'hidden');second();assert.equal(body.style.overflow,'auto');second();assert.equal(body.style.overflow,'auto');
 const another={style:{overflow:''}};const release=lock(another);release();assert.equal(another.style.overflow,'');
});
