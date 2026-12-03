import type {ZenPublicationBlock} from "./publication";

export type MarkdownToken =
 | {kind:"heading";text:string;level:number;index:number}
 | {kind:"paragraph"|"quote";text:string}
 | {kind:"code";text:string;language:string}
 | {kind:"list";ordered:boolean;start:number;items:string[]}
 | {kind:"table";head:string[];rows:string[][]}
 | {kind:"rule"};
export type ReadingChapter={id:string;title:string;level:1|2};
const heading=/^ {0,3}(#{1,6})[ \t]+(.+?)(?:[ \t]+#+)?[ \t]*$/;
const fence=/^ {0,3}(`{3,}|~{3,})(.*)$/;
const list=/^\s*(?:([-+*])|(\d+)[.)])\s+(.+)$/;
const rule=/^ {0,3}(?:(?:\*\s*){3,}|(?:-\s*){3,}|(?:_\s*){3,})$/;
const tableRule=(line:string)=>/^\s*\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(line);
const cells=(line:string)=>line.trim().replace(/^\||\|$/g,"").split(/(?<!\\)\|/).map(cell=>cell.trim().replace(/\\\|/g,"|"));

/** Preserve block boundaries even when authors omit blank lines after headings. */
export function tokenizePublicationMarkdown(value:string):MarkdownToken[]{
 const lines=value.replace(/\r\n?/g,"\n").split("\n");
 const references=new Map<string,string>();let inFence="";
 for(let line=0;line<lines.length;line++){
  const code=fence.exec(lines[line]);if(code){if(!inFence)inFence=code[1];else if(code[1][0]===inFence[0]&&code[1].length>=inFence.length&&!code[2].trim())inFence="";continue;}
  if(inFence)continue;
  const reference=/^ {0,3}\[([^\]]+)\]:\s*(<[^>]+>|\S+)(?:\s+["'(].*)?$/.exec(lines[line]);
  if(reference){references.set(reference[1].trim().toLowerCase(),reference[2].replace(/^<|>$/g,""));lines[line]="";}
 }
 const resolve=(text:string)=>text.split(/(`[^`]*`)/g).map((part,index)=>index%2?part:part.replace(/(!?)\[([^\]\n]+)\]\[([^\]\n]*)\]/g,(original,prefix,label,key)=>{const url=references.get(String(key||label).trim().toLowerCase());return url?`${prefix}[${label}](${url})`:original;})).join("");
 const tokens:MarkdownToken[]=[];let i=0,headings=0;
 while(i<lines.length){
  const line=lines[i];if(!line.trim()){i++;continue;}
  const code=fence.exec(line);
  if(code){const marker=code[1][0],minimum=code[1].length,body:string[]=[];i++;while(i<lines.length){const close=fence.exec(lines[i]);if(close&&close[1][0]===marker&&close[1].length>=minimum&&!close[2].trim()){i++;break;}body.push(lines[i++]);}tokens.push({kind:"code",language:code[2].trim().split(/\s/)[0]||"text",text:body.join("\n")});continue;}
  const title=heading.exec(line);if(title){tokens.push({kind:"heading",text:resolve(title[2]),level:title[1].length,index:++headings});i++;continue;}
  if(rule.test(line)){tokens.push({kind:"rule"});i++;continue;}
  if(line.includes("|")&&i+1<lines.length&&tableRule(lines[i+1])){const head=cells(line).map(resolve),rows:string[][]=[];i+=2;while(i<lines.length&&lines[i].trim()&&lines[i].includes("|")){rows.push(cells(lines[i++]).map(resolve));}tokens.push({kind:"table",head,rows});continue;}
  const item=list.exec(line);if(item){const ordered=Boolean(item[2]),items:string[]=[];const start=Number(item[2])||1;while(i<lines.length){const next=list.exec(lines[i]);if(!next||Boolean(next[2])!==ordered||rule.test(lines[i]))break;items.push(resolve(next[3]));i++;}tokens.push({kind:"list",ordered,start,items});continue;}
  if(/^\s*>/.test(line)){const body:string[]=[];while(i<lines.length&&/^\s*>/.test(lines[i]))body.push(lines[i++].replace(/^\s*>\s?/,""));tokens.push({kind:"quote",text:resolve(body.join(" "))});continue;}
  const body=[line.trim()];i++;
  while(i<lines.length&&lines[i].trim()&&!heading.test(lines[i])&&!fence.test(lines[i])&&!list.test(lines[i])&&!rule.test(lines[i])&&!/^\s*>/.test(lines[i])&&!(lines[i].includes("|")&&i+1<lines.length&&tableRule(lines[i+1])))body.push(lines[i++].trim());
  tokens.push({kind:"paragraph",text:resolve(body.join(" "))});
 }
 return tokens;
}
export const publicationSectionId=(index:number)=>`weekly-section-${index+1}`;
export const publicationHeadingId=(section:number,index:number)=>`${publicationSectionId(section)}-heading-${index}`;
const chapterText=(value:string)=>value.replace(/!\[([^\]]*)\]\([^)]*\)/g,"$1").replace(/\[([^\]]+)\]\([^)]*\)/g,"$1").replace(/[*_`]/g,"").replace(/<[^>]*>/g,"").trim();
export function publicationOutline(blocks:readonly ZenPublicationBlock[]):ReadingChapter[]{
 const chapters:ReadingChapter[]=[];
 blocks.forEach((block,index)=>{
  if(block.kind==="divider")return;
  if(block.heading)chapters.push({id:publicationSectionId(index),title:chapterText(block.heading),level:1});
  if(["markdown","text","callout","agent_feed","community_feed","announcement_feed"].includes(block.kind)){
   for(const token of tokenizePublicationMarkdown(block.body))if(token.kind==="heading")chapters.push({id:publicationHeadingId(index,token.index),title:chapterText(token.text),level:block.heading||token.level>1?2:1});
  }
 });
 return chapters.filter(chapter=>chapter.title);
}
export function articleReadingProgress(scrollY:number,start:number,end:number,viewport:number){
 if(![scrollY,start,end,viewport].every(Number.isFinite))return 0;
 const distance=end-start-viewport;
 return Math.round(Math.max(0,Math.min(100,distance>0?(scrollY-start)/distance*100:scrollY>=start?100:0)));
}
