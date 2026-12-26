const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SIGN_LAYOUT=[
 ['Pisces','Aries','Taurus','Gemini'],
 ['Aquarius',null,null,'Cancer'],
 ['Capricorn',null,null,'Leo'],
 ['Sagittarius','Scorpio','Libra','Virgo']
];
const PLANET_COLOURS={Sun:'#F0783F',Moon:'#E9E9F5',Mars:'#E0443E',Mercury:'#49AD70',Jupiter:'#E5BD50',Venus:'#E6C8DF',Saturn:'#8396CA',Rahu:'#9A82B8',Ketu:'#BD875C',Maandi:'#A88A6A'};
function renderSouthIndianChart({title='D1 Rashi Chart',placements={},centreLabel='A COSMIC PROMISE'}){
 const rows=SIGN_LAYOUT.map((row,r)=>{
  const cells=[];
  row.forEach((sign,c)=>{
   if(!sign){
    if(r===1&&c===1) cells.push('<td class="chart-centre" rowspan="2" colspan="2"><span class="centre-brand">'+escape(centreLabel)+'</span></td>');
    return;
   }
   const items=Array.isArray(placements[sign])?placements[sign]:[];
   const planets=items.map(item=>{
    const name=typeof item==='string'?item:item.name;
    const colour=PLANET_COLOURS[name]||'#d6c7a5';
    const suffix=typeof item==='object'&&item.retrograde?' ℞':'';
    return '<span class="planet" style="--planet:'+colour+'">'+escape(name)+escape(suffix)+'</span>';
   }).join('');
   cells.push('<td class="sign-cell"><span class="sign-name">'+escape(sign)+'</span><div class="planet-list">'+planets+'</div></td>');
  });
  return '<tr>'+cells.join('')+'</tr>';
 }).join('');
 return '<section class="chart-page"><h2>'+escape(title)+'</h2><table class="south-indian-chart"><tbody>'+rows+'</tbody></table><p class="chart-legend">Planet names use consistent graha colours. ℞ indicates retrograde where supplied by validated chart data.</p><style>.chart-page{page-break-before:always;break-before:page}.south-indian-chart{width:100%;height:150mm;border-collapse:collapse;table-layout:fixed}.south-indian-chart td{border:1px solid #b89a61;width:25%;height:25%;padding:5px;vertical-align:top}.sign-name{display:block;color:#9a7b42;font:700 9pt Arial,sans-serif}.planet-list{display:flex;flex-wrap:wrap;gap:4px;margin-top:8px}.planet{color:var(--planet);font:700 9pt Arial,sans-serif}.chart-centre{text-align:center;vertical-align:middle!important;background:#f8f5ef}.centre-brand{color:#9a7b42;font:700 10pt Arial,sans-serif;letter-spacing:1px}.chart-legend{font:8pt Arial,sans-serif;color:#665d50}</style></section>';
}
module.exports={SIGN_LAYOUT,PLANET_COLOURS,renderSouthIndianChart};
