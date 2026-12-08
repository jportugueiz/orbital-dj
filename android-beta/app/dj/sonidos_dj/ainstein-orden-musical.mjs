const transitionBars={eq_swap:16,filter_sweep:16,long_blend:32,echo_out:8,loop_roll:8};
function distanceCamelot(a,b){
  const parse=k=>/^([1-9]|1[0-2])([AB])$/.exec(k||'');
  const x=parse(a),y=parse(b);
  if(!x||!y)return 1.4;
  const gap=Math.abs(Number(x[1])-Number(y[1])),steps=Math.min(gap,12-gap);
  return x[2]===y[2]?([0,.3,1.3][steps]??3):([.4,1.7][steps]??3);
}

const bounds=(n,min,max)=>Math.max(min,Math.min(max,n));
const mixGap=(a,b)=>Math.min(...[.5,1,2].map(f=>Math.abs(b.bpm*f/a.bpm-1)));
function objetivo(curve,t){
  if(curve==='calentamiento') return .25+.37*t;
  if(curve==='cierre_descendente') return .94-.65*t;
  if(curve==='pico_tardio') return t<.78?.29+.83*t:.94-(t-.78)*2.4;
  return t<.2?.3+.25*t/.2:t<.55?.55+.37*(t-.2)/.35:t<.82?.92:.92-.42*(t-.82)/.18;
}

function seleccionar(library,request,count){
  const {primera,ultima,sinCortes,curva}=request;
  const warming=curva==='calentamiento';
  let routes=[{pistas:[],coste:0}];
  for(let slot=0;slot<count;slot++){
    const target=objetivo(curva,slot/(count-1));
    const next=[];
    for(const route of routes) for(const track of library){
      if(route.pistas.includes(track)||(!slot&&primera&&track.id!==primera)
        ||(ultima&&(track.id===ultima)!==(slot===count-1))) continue;
      const last=route.pistas.at(-1);
      if(warming&&(track.energy>.75||last&&track.energy<last.energy-.07||
        slot===count-1&&track.energy-route.pistas[0].energy<.2))continue;
      const harm=last?distanceCamelot(last.key,track.key):0;
      const gap=last?mixGap(last,track):0;
      const cut=Boolean(last&&(harm>.4||gap>.06));
      if(cut&&sinCortes) continue;
      const contrary=last&&(curva==='calentamiento'?Math.max(0,last.energy-track.energy):
        curva==='cierre_descendente'?Math.max(0,track.energy-last.energy):0);
      const cost=route.coste+4*Math.abs(track.energy-target)+10*(contrary||0)+gap*14+harm+Number(cut)*8;
      next.push({pistas:[...route.pistas,track],coste:cost});
    }
    routes=next.sort((a,b)=>a.coste-b.coste).slice(0,180);
    if(!routes.length) return [];
  }
  return routes[0].pistas;
}

export function ordenarBiblioteca({items,minutes,first}){
  if(!Array.isArray(items)||items.length>512||!Number.isFinite(minutes))throw Error('Biblioteca inválida.');
  const library=items.filter(t=>typeof t.id==='string'&&Number.isFinite(t.bpm)&&t.bpm>=60&&t.bpm<=200)
    .map(t=>({...t,energy:Number.isFinite(t.energy)?bounds(t.energy,0,1):.5}));
  if(library.length<2)return [];
  const count=bounds(Math.round(minutes*60/(minutes<=10?75:150)),2,Math.min(library.length,16));
  return seleccionar(library,{curva:'club',primera:first},count).map(t=>t.id);
}

export function elegirTransicionSet(sale,entra,anterior,indice){
  const tonalidad=k=>/^(?:[1-9]|1[0-2])[AB]$/.test(k||'');
  if(tonalidad(sale.key)&&tonalidad(entra.key)&&distanceCamelot(sale.key,entra.key)>.4)return 'echo_out';
  const cambio=entra.energy-sale.energy;
  const opciones=cambio>.12?['eq_swap','echo_out','loop_roll']:
    cambio<-.12?['filter_sweep','long_blend','eq_swap']:Object.keys(transitionBars);
  const candidatas=opciones.filter(t=>t!==anterior);
  return candidatas[(indice*7+Math.round(entra.energy*10))%candidatas.length];
}
