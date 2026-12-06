// Checks the dashboard editor contracts without writing to any database.
import ts from 'typescript';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const read = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');
const source = ts.transpileModule(read('resources/js/components/admin/schema.ts'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const {modules,initial}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const route=read('routes/web.php');
for(const [key,module] of Object.entries(modules)){
 assert(route.includes("'"+key+"'"),`Missing route for ${key}`);
 assert(module.endpoint.startsWith('/admin/'));
 assert.equal(Object.keys(initial(module.fields)).length,module.fields.length);
}
const data=JSON.parse(read('database/data/remaining-content.json'));
const mapping={experience:'portfolioExperience',achievements:'portfolioAchievements',services:'portfolioServices',process:'developmentProcess',faqs:'serviceFAQs',resume:'portfolioResume',blog:'portfolioBlogPosts',about:'portfolioAbout',philosophy:'portfolioPhilosophy',competencies:'technicalCompetencies',learning:'learningRoadmap',opportunities:'contactOpportunities'};
function normalize(value){if(Array.isArray(value))return value.map(normalize);if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).filter(([,v])=>v!==null).map(([k,v])=>[k,normalize(v)]));return value;}
let checked=0;
for(const [key,sourceKey] of Object.entries(mapping)){
 const items=Array.isArray(data[sourceKey])?data[sourceKey]:[data[sourceKey]];
 for(let item of items){if(typeof item==='string')item={title:item};const payload=initial(modules[key].fields,item);for(const field of modules[key].fields){assert(Object.hasOwn(item,field.key),`${key} missing ${field.key}`);assert.deepEqual(normalize(payload[field.key]),normalize(item[field.key]),`${key}.${field.key} changed during form initialization`);}checked++;}
}
console.log(`${Object.keys(modules).length} management route/editor contracts and ${checked} imported content form round-trips passed.`);
