'use client';
import {FileText,ArrowUpRight} from 'lucide-react';
import type {RankingGroup} from '../lib/series-rankings';
import {text} from '../lib/i18n';
import './home-rankings.css';

function Files({edition,latest=false}:{edition:RankingGroup['editions'][number];latest?:boolean}){
  return <div className="hsc-ranking-files">
    <a href={edition.post} target="_blank" rel="noopener noreferrer">
      {edition.asOf?text('As of ','截至 '):text('Posted ','发布于 ')}{edition.asOf||edition.published}
      <ArrowUpRight size={14} aria-hidden="true"/>
    </a>
    {edition.files.map(file=><a key={file.url} className="hsc-ranking-pdf" href={file.url} target="_blank" rel="noopener noreferrer"
      aria-label={[edition.series,'Series',edition.asOf||edition.published,file.label,'PDF'].join(' ')}>
      <FileText size={16} aria-hidden="true"/>
      {edition.files.length>1?file.label+' · PDF':latest?text('Open PDF','查看 PDF'):'PDF'}
    </a>)}
  </div>;
}

export default function HomeRankings({groups}:{groups?:RankingGroup[]}){
  if(!groups?.length)return null;
  return <section className="hsc-rankings" aria-labelledby="hsc-rankings-title">
    <h2 id="hsc-rankings-title">{text('Skate Ontario rankings','Skate Ontario 系列排名')}</h2>
    <div>{groups.map(({series,names,editions:[latest,...past]})=>
      <article key={series}>
        <h3>{series} Series</h3>
        <p>{names.join(' · ')}</p>
        <Files edition={latest} latest/>
        {past.length>0&&<details>
          <summary>{text('Earlier rankings','本赛季往期排名')} ({past.length})</summary>
          {past.map(edition=><Files edition={edition} key={edition.post}/>)}
        </details>}
      </article>
    )}</div>
  </section>;
}
