import assert from 'node:assert/strict';
import {combinedResults,scoringHub,scoringCatalog} from '../lib/scoring-results.ts';
import {startingCategory} from '../lib/starting-order-api.ts';
const e={competitorName:'Test Skater',competitorClub:'Hamilton SC',skaterId:'S',categoryRank:3,score:31.17,competitorStatus:'SCORED'};
assert.equal(combinedResults([[e],[{...e,score:66.61}]])[0].total,97.78);
assert.equal(combinedResults([[e],[{...e,categoryRank:4}]]).length,0);
assert.equal(combinedResults([[e],[]]).length,0);
assert.throws(()=>combinedResults([[e,e]]));
assert.equal(combinedResults([[{...e,competitorStatus:'WITHDRAWN'}]])[0].rank,null);
const categoryId='01111111-1111-1111-1111-111111111111';
const c={categoryId,categoryDescription:'STAR 7',disciplineName:'Free Skating',categoryLabels:[{categoryLabelDefinition:{categoryLabelDefinitionName:'Women'}}],categoryName:'U12 - Grp 2'};
assert.equal(startingCategory(c),'STAR 7 Women · U12 - Grp 2');
const event={source:'Skate Ontario',url:'https://skateontario.org/event/example/',documents:[],participants:[{name:'Test Skater',skaterIds:['S'],category:'STAR 7 Women U12 Group 2'}]};
const hub='https://skatingresults.ca/on/example/results';
assert.equal(scoringHub(event,'<a href="'+hub+'#">Start Orders &amp; Results</a>'),hub);
const read=async u=>new TextEncoder().encode(u===hub?'var EVENT_ID = "'+categoryId+'"; var API = "/api/results";':
  JSON.stringify(u.endsWith('categories')?{Categories:[c]}:{Segments:[{segmentId:categoryId,resultsVisible:false,resultsAuthorized:true,segmentStatus:'COMPLETE'}]}));
const cat=await scoringCatalog(event,hub,read);
assert.equal(cat.files.length,1);
assert.equal(await cat.rows(categoryId),null);
console.log('Scoring checks passed');
import {parseEntryPdf} from '../lib/entry-pdf.ts';
const row=(y,...str)=>str.map((str,i)=>({str,x:[15,90,170][i],y}));
const list=parseEntryPdf([[
  ...row(700,'Category: STAR 5','(Artistic Group 3)'),
  ...row(680,'Name','Club','Section'),...row(660,'Sample Name','Hamilton SC',''),
  ...row(620,'Number Entries: 1')
]],'https://skateontario.org/results/example/ArtisticEL.pdf',[]);
assert.equal(list[0].category,'STAR 5 (Artistic Group 3)');
assert.equal(list[0].section,'');
