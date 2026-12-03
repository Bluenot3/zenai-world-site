import {readFile,writeFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const {nat}=JSON.parse(await readFile(new URL('public/pioneer-outcomes/growth-maps-060746d1e52f3c0e.json',root),'utf8'));
const quote=value=>'"'+String(value??'').replaceAll('"','""')+'"';
const columns=['geography','geoid','state','acs_period','children_under18_in_households','estimated_without_broadband','without_broadband_share','approx_90pct_count_moe','comparison_acs_period','comparison_children_under18_in_households','comparison_estimated_without_broadband','comparison_without_broadband_share','comparison_approx_90pct_count_moe','nces_school_year','public_schools_serving_grades6_12','grade6_12_enrollment'];
const row=(name,id,state,t,isState=false)=>[name,id,state,'2020-2024',t[0],t[1],t[0]>0?(t[1]/t[0]).toFixed(6):'',t[2],'2015-2019',t[3]>=0?t[3]:'',t[4]>=0?t[4]:'',t[3]>0?(t[4]/t[3]).toFixed(6):'',isState?t[9]:'','2023-2024',t[5],t[6]];
const files={
 'us-access-states.csv':nat.stT.map((t,i)=>row(nat.stName[i],nat.st[i],nat.stAb[i],t,true)),
 'us-access-counties.csv':nat.coT.map((t,i)=>row(nat.coName[i],nat.coFips[i],nat.stAb[nat.coSt[i]],t)),
};
for(const [file,rows] of Object.entries(files))await writeFile(new URL('public/pioneer-outcomes/'+file,root),[columns,...rows].map(r=>r.map(quote).join(',')).join('\r\n')+'\r\n');
