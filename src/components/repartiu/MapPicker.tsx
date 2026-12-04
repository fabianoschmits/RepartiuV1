'use client';
import {useEffect,useRef,useState} from 'react';
import {Label} from './Ui';
// Leaflet loaded only on demand; no geolocation requested. OSM attribution preserved.
let loading:Promise<any>|null=null;
function leaflet(){if((window as any).L)return Promise.resolve((window as any).L);if(!loading)loading=new Promise((resolve,reject)=>{const css=document.createElement('link');css.rel='stylesheet';css.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';css.crossOrigin='anonymous';document.head.append(css);const s=document.createElement('script');s.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';s.integrity='sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';s.crossOrigin='anonymous';s.onload=()=>resolve((window as any).L);s.onerror=()=>{loading=null;reject(Error('Mapa indisponível. Informe o endereço.'))};document.head.append(s)});return loading}

type Suggestion = { display_name: string; lat: string; lon: string };

export function MapPicker({value,onChange,address,onAddressSelect}:{value:[number,number]|null;onChange:(v:[number,number]|null)=>void;address?:string;onAddressSelect?:(addr:string)=>void}){
  const el=useRef<HTMLDivElement>(null),cb=useRef(onChange),initial=useRef(value);
  const mapRef=useRef<any>(null),markerRef=useRef<any>(null);
  const [error,setError]=useState('');
  const [query,setQuery]=useState(address||'');
  const [results,setResults]=useState<Suggestion[]>([]);
  const [searching,setSearching]=useState(false);

  cb.current=onChange;

  useEffect(()=>{if(address!==undefined)setQuery(address)},[address]);

  useEffect(()=>{
    let disposed=false,map:any;
    leaflet().then(L=>{
      if(disposed||!el.current)return;
      map=L.map(el.current,{scrollWheelZoom:false}).setView(initial.current||[-29.61,-52.19],initial.current?15:5);
      mapRef.current=map;
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
      if(initial.current){
        markerRef.current=L.circleMarker(initial.current,{color:'#87344e',radius:9}).addTo(map);
      }
      map.on('click',(e:any)=>{
        const p:[number,number]=[e.latlng.lat,e.latlng.lng];
        if(markerRef.current)markerRef.current.setLatLng(p);
        else markerRef.current=L.circleMarker(p,{color:'#87344e',radius:9}).addTo(map);
        cb.current(p);
      });
      setTimeout(()=>map?.invalidateSize(),100);
    }).catch(e=>setError(e.message));
    return()=>{disposed=true;map?.remove();mapRef.current=null;markerRef.current=null};
  },[]);

  useEffect(()=>{
    const L=(window as any).L, map=mapRef.current;
    if(!L||!map)return;
    if(!value){
      if(markerRef.current){markerRef.current.remove();markerRef.current=null}
      return;
    }
    if(markerRef.current)markerRef.current.setLatLng(value);
    else markerRef.current=L.circleMarker(value,{color:'#87344e',radius:9}).addTo(map);
    map.setView(value,16);
  },[value]);

  useEffect(()=>{
    const q=query.trim();
    if(q.length<4){setResults([]);return}
    const t=setTimeout(async()=>{
      setSearching(true);
      try{
        const res=await fetch(`https://nominatim.openstreetmap.org/search?format=json&countrycodes=br&limit=5&q=${encodeURIComponent(q)}`,{headers:{'Accept-Language':'pt-BR'}});
        if(res.ok){
          const data=await res.json();
          setResults(Array.isArray(data)?data:[]);
        }
      }catch{
        setResults([]);
      }finally{
        setSearching(false);
      }
    },450);
    return()=>clearTimeout(t);
  },[query]);

  function pick(s:Suggestion){
    const p:[number,number]=[Number(s.lat),Number(s.lon)];
    onChange(p);
    setQuery(s.display_name);
    onAddressSelect?.(s.display_name);
    setResults([]);
  }

  return (
    <Label title="Marque o local no mapa">
      <div style={{display:'grid',gap:6,marginBottom:8}}>
        <input
          type="search"
          value={query}
          onChange={e=>{setQuery(e.target.value);onAddressSelect?.(e.target.value)}}
          placeholder="Buscar endereço no mapa (rua, número, cidade)"
        />
        {searching&&<small>Buscando endereço…</small>}
        {results.length>0&&(
          <div style={{display:'grid',gap:4,background:'#191619',border:'1px solid #30292e',borderRadius:10,padding:6}}>
            {results.map((s,i)=>(
              <button
                key={i}
                type="button"
                className="btn ghost"
                style={{justifyContent:'flex-start',textAlign:'left',fontSize:13,padding:'6px 8px'}}
                onClick={()=>pick(s)}
              >
                {s.display_name}
              </button>
            ))}
          </div>
        )}
      </div>
      <div ref={el} className="rf-map"/>
      {error?<small>{error}</small>:<small>{value?`${value[0].toFixed(5)}, ${value[1].toFixed(5)}`:'Toque no mapa ou selecione um endereço acima.'}</small>}
      {value&&<button type="button" className="btn ghost" onClick={()=>onChange(null)}>Limpar localização</button>}
    </Label>
  );
}
