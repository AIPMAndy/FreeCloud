import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
const root=new URL('../',import.meta.url);
const code=await readFile(process.env.FREECLOUD_APP || new URL('assets/app.js',root),'utf8');
const sample=JSON.parse(await readFile(new URL('data/offers.json',root),'utf8'));
const links=JSON.parse(await readFile(new URL('data/links.json',root),'utf8'));
const fixed=Date.parse(sample.generatedAt);
async function app({offers=sample,linkData=links,failOffers=false,failLinksOnce=false,clipboardFails=false}={}){
 const elements=new Map();
 const get=(id)=>{if(!elements.has(id))elements.set(id,{hidden:true,value:'',innerHTML:'',textContent:'',listeners:{},dataset:{},classList:{toggle(){}},setAttribute(){},replaceChildren(){this.innerHTML='';},append(){},prepend(){},select(){},addEventListener(type,fn){this.listeners[type]=fn;},focus(){},scrollIntoView(){},showModal(){this.open=true;},close(){this.open=false;}});return elements.get(id);};
 const requests=[],timers=[],copied=[];const listeners={};let clock=fixed;
 class TestDate extends Date {static now(){return clock;}}
 const context=vm.createContext({Date:TestDate,Intl,Map,URL,URLSearchParams,location:{search:''},englishOfferText:text=>text,console,document:{querySelector:get,getElementById:get,createElement:get,querySelectorAll:()=>[],visibilityState:'visible',addEventListener(type,fn){listeners[type]=fn;}},navigator:{clipboard:{writeText:async(value)=>{if(clipboardFails)throw new Error('clipboard unavailable');copied.push(value);}}},matchMedia:()=>({matches:true}),setTimeout:(fn,delay)=>{timers.push({fn,delay});return timers.length;},clearTimeout(){},fetch:async(url)=>{requests.push(url);return {ok:(!url.includes('offers')||!failOffers)&&!(url.includes('links')&&failLinksOnce&&requests.filter(value=>value.includes('links')).length===1),json:async()=>structuredClone(url.includes('offers')?offers:linkData)};}});
 vm.runInContext(code,context);await new Promise(setImmediate);
 return {elements,requests,timers,copied,listeners,context,setClock(value){clock=value;},get};
}
const fallback=await app({failOffers:true});
assert.equal(fallback.get('#error-state').hidden,false);
assert.equal(fallback.requests.filter(url=>url.includes('links.json')).length,1,'a successful links response must be reused during offer failure');
assert.match(fallback.get('#fallback-links').innerHTML,/cps_key=/);
console.log('PASS fallback reuses links and keeps official activity entry points');
const normal=await app();
assert.equal(normal.get('#offer-count').textContent,sample.offers.filter(offer=>!offer.expiresAt||Date.parse(offer.expiresAt)>fixed).length);
assert.equal(normal.get('#error-state').hidden,true);
console.log('PASS all pinned offers initialize');

normal.get('#search').listeners.input({target:{value:'WorkBuddy'}});
const cardHtml=normal.get('#offer-grid').innerHTML;
normal.get('#offer-grid').innerHTML='identity-sentinel';
normal.get('#search').listeners.input({target:{value:'workbuddy '}});
assert.equal(normal.get('#offer-grid').innerHTML,'identity-sentinel','equivalent search must preserve mounted cards');
normal.get('#search').listeners.input({target:{value:'no-match'}});
assert.equal(normal.get('#offer-grid').innerHTML,'');
normal.get('#search').listeners.input({target:{value:'WorkBuddy'}});
assert.equal(normal.get('#offer-grid').innerHTML,cardHtml);
console.log('PASS equivalent searches preserve cards and changed searches still render');

const retried=await app({failOffers:true,failLinksOnce:true});
assert.equal(retried.requests.filter(url=>url.includes('links.json')).length,2);
assert.match(retried.get('#fallback-links').innerHTML,/cps_key=/);
console.log('PASS failed links request can retry in fallback');

const oddHistory=structuredClone(sample);
oddHistory.changes.unshift({at:'invalid-date',provider:'retired-provider',title:'历史记录',after:'¥19'});
const historical=await app({offers:oddHistory});
assert.equal(historical.get('#error-state').hidden,true);
assert.match(historical.get('#updates-list').innerHTML,/待核对/);
assert.match(historical.get('#updates-list').innerHTML,/retired-provider/);
console.log('PASS incomplete history does not discard current offers');

const missing=structuredClone(sample);
const missingOffer=missing.offers.find(offer=>offer.provider==='hoody');
missing.sources=missing.sources.filter(source=>source.id!==missingOffer.sourceId);
const partial=await app({offers:missing});
assert.equal(partial.get('#error-state').hidden,true);
assert.match(partial.get('#offer-grid').innerHTML,/入口待核对/);
vm.runInContext(`showDetails(${JSON.stringify(missingOffer.id)})`,partial.context);
assert.match(partial.get('#dialog-content').innerHTML,/来源待核对/);
await vm.runInContext(`copyOffer(${JSON.stringify(missingOffer.id)})`,partial.context);
assert.equal(partial.copied.length,0);
console.log('PASS missing source preserves all cards, details and safe copy behavior');

const noReferral=await app({linkData:{...links,aliyun:'ftp://example.invalid/offer'}});
const ali=sample.offers.find(offer=>offer.referral==='aliyun');
vm.runInContext(`showDetails(${JSON.stringify(ali.id)})`,noReferral.context);
assert.match(noReferral.get('#dialog-content').innerHTML,/rel="noopener"/);
assert.doesNotMatch(noReferral.get('#dialog-content').innerHTML,/sponsored|ftp:/);
console.log('PASS missing usable referral falls back to official source without sponsor marking');

const expiringData=structuredClone(sample);
expiringData.offers.forEach(offer=>offer.status='stale');
const expiringOffer=expiringData.offers[0];
expiringOffer.status='verified';expiringOffer.verifiedAt=new Date(fixed-48*3600000+1000).toISOString();expiringOffer.priceLabel='EXPIRING-PRICE';
const expiring=await app({offers:expiringData});
vm.runInContext(`showDetails(${JSON.stringify(expiringOffer.id)})`,expiring.context);
assert.match(expiring.get('#offer-grid').innerHTML,/EXPIRING-PRICE/);
assert.equal(expiring.timers[0].delay,1000);
expiring.setClock(fixed+1000);expiring.timers[0].fn();
assert.doesNotMatch(expiring.get('#offer-grid').innerHTML,/EXPIRING-PRICE/);
assert.match(expiring.get('#dialog-content').innerHTML,/最新价格待核对/);
assert.match(expiring.get('#dialog-content').innerHTML,/上次采集记录/);
assert.equal(expiringData.offers[0].priceLabel,'EXPIRING-PRICE');
console.log('PASS idle 48h boundary refreshes cards and open details while keeping old observations');

const failedClipboard=await app({clipboardFails:true});
await vm.runInContext(`copyOffer(${JSON.stringify(ali.id)})`,failedClipboard.context);
assert.equal(failedClipboard.get('#offer-dialog').open,true);
assert.equal(failedClipboard.get('input').value,links.aliyun);
assert.equal(failedClipboard.get('input').readOnly,true);
console.log('PASS denied clipboard preserves manual copy fallback');
