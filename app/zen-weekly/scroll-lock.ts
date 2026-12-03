const locks=new WeakMap<HTMLElement,{count:number;overflow:string}>();
/** Dialogs share a lock; repeated close events and overlapping viewers are safe. */
export function acquirePublicationScrollLock(body:HTMLElement){
 const state=locks.get(body)??{count:0,overflow:body.style.overflow};
 state.count++;locks.set(body,state);body.style.overflow="hidden";
 let released=false;
 return()=>{if(released)return;released=true;state.count--;if(state.count===0){body.style.overflow=state.overflow;locks.delete(body);}};
}
