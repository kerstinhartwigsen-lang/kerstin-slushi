import { useState, useMemo } from "react";
import { DB } from "./recipes.js";

const PC = { SLUSH:"#3b82f6", "FROZEN JUICE":"#22c55e", "FROZEN COCKTAIL":"#f97316", MILCHSHAKE:"#a855f7", "FRAPPÉ":"#6366f1" };
const PE = { SLUSH:"🧊", "FROZEN JUICE":"🍊", "FROZEN COCKTAIL":"🍹", MILCHSHAKE:"🥛", "FRAPPÉ":"☕" };

const PROGS = ["ALLE","SLUSH","FROZEN JUICE","FROZEN COCKTAIL","MILCHSHAKE","FRAPPÉ"];
const KATS = ["ALLE","Kind","Cocktail","Mocktail","Kaffee","Milchshake","Frucht","Sommer","Viral","Fertigmix"];

export default function App() {
  const [tab, setTab] = useState("db");
  const [q, setQ] = useState("");
  const [prog, setProg] = useState("ALLE");
  const [kat, setKat] = useState("ALLE");
  const [viral, setViral] = useState(false);
  const [noAlk, setNoAlk] = useState(false);
  const [port, setPort] = useState("1-3");
  const [sel, setSel] = useState(null);
  const [favs, setFavs] = useState([]);
  const [mine, setMine] = useState([]);
  const [mixIn, setMixIn] = useState("");
  const [mixOut, setMixOut] = useState(null);
  const [nr, setNr] = useState({name:"",prog:"SLUSH",z1:"",z2:"",z3:"",anl:"",tipp:"",alk:false});
  const [scalerMl, setScalerMl] = useState("");

  const all = useMemo(() => [...DB, ...mine.map((r,i)=>({...r,id:9000+i,k:[...r.k,"Mein Rezept"],src:"Mein Rezept ⭐"}))],[mine]);

  const list = useMemo(()=>all.filter(r=>{
    if(q && !r.n.toLowerCase().includes(q.toLowerCase()) && !Object.values(r.z).flat().join(" ").toLowerCase().includes(q.toLowerCase())) return false;
    if(prog!=="ALLE" && r.p!==prog) return false;
    if(kat!=="ALLE" && !r.k.includes(kat)) return false;
    if(viral && !r.viral) return false;
    if(noAlk && r.alk) return false;
    return true;
  }),[all,q,prog,kat,viral,noAlk]);

  const openRec = r => { setSel(r); setScalerMl(""); };
  const fav = id => setFavs(f=>f.includes(id)?f.filter(x=>x!==id):[...f,id]);
  const save = ()=>{
    if(!nr.name||!nr.z1) return;
    setMine(m=>[...m,{...nr,viral:false,k:["Mein Rezept"],z:{"1-3":[nr.z1,nr.z2,nr.z3].filter(Boolean),"4-6":[nr.z1,nr.z2,nr.z3].filter(Boolean),"6-8":[nr.z1,nr.z2,nr.z3].filter(Boolean)},t:{"1-3":25,"4-6":35,"6-8":45},garn:null,warn:null}]);
    setNr({name:"",prog:"SLUSH",z1:"",z2:"",z3:"",anl:"",tipp:"",alk:false});
    setTab("db");
  };
  const mix = ()=>{
    const ins = mixIn.toLowerCase().split(/[,\n]+/).map(s=>s.trim()).filter(Boolean);
    setMixOut(all.filter(r=>ins.some(z=>Object.values(r.z).flat().join(" ").toLowerCase().includes(z))));
  };

  const parseZ = str => {
    const m = str.match(/^([\d.,½¼¾]+)\s*(ml|g|l|EL|TL|Pkg|Stk|cl)?\s*(.*)$/i);
    if(!m) return null;
    const raw = m[1].replace(",",".");
    const frac = {"½":0.5,"¼":0.25,"¾":0.75};
    const num = frac[raw] ?? parseFloat(raw);
    return {num, unit:m[2]||"", rest:m[3]};
  };

  const scaleZutaten = (zArr, targetMl) => {
    const parsed = zArr.map(parseZ);
    const totalBase = parsed.reduce((s,p)=>{
      if(!p) return s;
      if(["ml","l","g"].includes(p.unit.toLowerCase())) return s + (p.unit.toLowerCase()==="l" ? p.num*1000 : p.num);
      return s;
    }, 0);
    if(totalBase === 0) return zArr;
    const factor = targetMl / totalBase;
    return parsed.map((p,i)=>{
      if(!p) return zArr[i];
      if(!["ml","l","g"].includes(p.unit.toLowerCase())) return zArr[i];
      const newNum = p.unit.toLowerCase()==="l" ? p.num*1000*factor : p.num*factor;
      const rounded = Math.round(newNum / 5) * 5 || Math.round(newNum);
      return `${rounded} ${p.unit === "l" ? "ml" : p.unit} ${p.rest}`.trim();
    });
  };

  const scaledZutaten = useMemo(()=>{
    if(!sel) return [];
    const base = sel.z?.[port] || [];
    const ml = parseInt(scalerMl);
    if(!scalerMl || isNaN(ml) || ml < 50) return base;
    return scaleZutaten(base, ml);
  },[sel, port, scalerMl]);

  const S = {bg:"rgba(255,255,255,0.07)",br:"rgba(255,255,255,0.15)",r:10,c:"#fff",p:"10px 12px",fs:14,w:"100%",out:"none",bx:"border-box"};
  const inp = ex=>({background:S.bg,border:`1px solid ${S.br}`,borderRadius:S.r,color:S.c,padding:S.p,fontSize:S.fs,width:S.w,outline:S.out,boxSizing:S.bx,...ex});
  const btn = (active,col="#e85d04",ex={})=>({padding:"5px 12px",borderRadius:20,border:"none",cursor:"pointer",background:active?col:"rgba(255,255,255,0.08)",color:"#fff",fontWeight:active?700:400,fontSize:12,...ex});

  return (
    <div style={{minHeight:"100vh",background:"linear-gradient(135deg,#0a0a1a,#12082a,#061224)",fontFamily:"'Segoe UI',sans-serif",color:"#fff",maxWidth:480,margin:"0 auto"}}>
      <div style={{background:"linear-gradient(90deg,#e85d04,#f48c06)",padding:"16px",textAlign:"center"}}>
        <div style={{fontSize:34}}>🧊</div>
        <h1 style={{margin:"4px 0 2px",fontSize:22,fontWeight:900,letterSpacing:-1}}>NINJA SLUSHi</h1>
        <p style={{margin:0,fontSize:10,opacity:.85,letterSpacing:2}}>REZEPTDATENBANK · {all.length} REZEPTE</p>
      </div>

      <div style={{display:"flex",background:"rgba(0,0,0,0.4)",borderBottom:"1px solid rgba(255,255,255,0.08)"}}>
        {[["db","📖 Rezepte"],["mix","🔮 Mixer"],["add","➕ Eigenes"]].map(([t,l])=>(
          <button key={t} onClick={()=>setTab(t)} style={{flex:1,padding:"11px 4px",border:"none",background:tab===t?"rgba(232,93,4,.2)":"transparent",color:tab===t?"#f48c06":"rgba(255,255,255,.5)",fontWeight:tab===t?700:400,fontSize:12,cursor:"pointer",borderBottom:tab===t?"2px solid #f48c06":"2px solid transparent"}}>{l}</button>
        ))}
      </div>

      <div style={{padding:14}}>
        {tab==="db" && <>
          <input value={q} onChange={e=>setQ(e.target.value)} placeholder="🔍 Suchen..." style={inp({marginBottom:10})}/>
          <div style={{display:"flex",gap:5,marginBottom:8,flexWrap:"wrap",alignItems:"center"}}>
            <span style={{fontSize:11,opacity:.5}}>Port.:</span>
            {["1-3","4-6","6-8"].map(p=><button key={p} onClick={()=>setPort(p)} style={btn(port===p)}>{p}</button>)}
            <button onClick={()=>setViral(!viral)} style={btn(viral,"#e85d04",{marginLeft:"auto"})}>🔥 Viral</button>
            <button onClick={()=>setNoAlk(!noAlk)} style={btn(noAlk,"#22c55e")}>🚫🍺</button>
          </div>
          <div style={{display:"flex",gap:5,flexWrap:"wrap",marginBottom:8}}>
            {PROGS.map(p=><button key={p} onClick={()=>setProg(p)} style={btn(prog===p,PC[p]||"#e85d04",{fontSize:10})}>{PE[p]||"✨"} {p}</button>)}
          </div>
          <div style={{display:"flex",gap:5,flexWrap:"wrap",marginBottom:12}}>
            {KATS.map(k=><button key={k} onClick={()=>setKat(k)} style={{padding:"3px 9px",borderRadius:14,border:`1px solid ${kat===k?"#f48c06":"rgba(255,255,255,.12)"}`,cursor:"pointer",fontSize:10,background:kat===k?"rgba(244,140,6,.15)":"transparent",color:kat===k?"#f48c06":"rgba(255,255,255,.55)",fontWeight:kat===k?700:400}}>{k}</button>)}
          </div>
          <p style={{fontSize:11,opacity:.4,margin:"0 0 8px",textAlign:"right"}}>{list.length} Rezepte</p>
          {list.map(r=>(
            <div key={r.id} onClick={()=>openRec(r)} style={{background:"rgba(255,255,255,.05)",border:"1px solid rgba(255,255,255,.08)",borderRadius:14,padding:12,marginBottom:8,cursor:"pointer",borderLeft:`3px solid ${PC[r.p]||"#e85d04"}`}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                <div style={{flex:1}}>
                  <div style={{display:"flex",gap:4,marginBottom:4,flexWrap:"wrap"}}>
                    <span style={{background:PC[r.p],fontSize:9,fontWeight:700,padding:"2px 6px",borderRadius:8}}>{PE[r.p]} {r.p}</span>
                    {r.viral&&<span style={{background:"rgba(239,68,68,.2)",color:"#f87171",fontSize:9,padding:"2px 6px",borderRadius:8}}>🔥 VIRAL</span>}
                    {r.alk&&<span style={{background:"rgba(234,179,8,.2)",color:"#fbbf24",fontSize:9,padding:"2px 6px",borderRadius:8}}>🍹 Alkohol</span>}
                    {r.k.includes("Mein Rezept")&&<span style={{background:"rgba(168,85,247,.2)",color:"#c084fc",fontSize:9,padding:"2px 6px",borderRadius:8}}>⭐ Meins</span>}
                  </div>
                  <div style={{fontSize:15,fontWeight:700,marginBottom:2}}>{r.n}</div>
                  <div style={{fontSize:11,opacity:.4}}>{r.src} · ~{r.t?.[port]} Min</div>
                </div>
                <button onClick={e=>{e.stopPropagation();fav(r.id)}} style={{background:"none",border:"none",color:favs.includes(r.id)?"#f48c06":"rgba(255,255,255,.2)",fontSize:20,cursor:"pointer",padding:"0 0 0 8px"}}>♥</button>
              </div>
              <div style={{fontSize:11,opacity:.5,marginTop:6}}>{(r.z?.[port]||[]).slice(0,2).join(" · ")}{(r.z?.[port]||[]).length>2?" ...":""}</div>
            </div>
          ))}
          {list.length===0&&<div style={{textAlign:"center",padding:40,opacity:.35}}><p>Keine Rezepte. Filter anpassen! 🔍</p></div>}
        </>}

        {tab==="mix" && <>
          <div style={{background:"rgba(255,255,255,.05)",borderRadius:14,padding:16,marginBottom:14}}>
            <h3 style={{margin:"0 0 6px",fontSize:16}}>🔮 Was hab ich zuhause?</h3>
            <p style={{margin:"0 0 10px",fontSize:12,opacity:.55}}>Zutaten eingeben (eine pro Zeile oder kommagetrennt)</p>
            <textarea value={mixIn} onChange={e=>setMixIn(e.target.value)} placeholder={"Mango\nRum\nLimonade\nOrangensaft"} rows={5} style={inp({resize:"none"})}/>
            <button onClick={mix} style={{marginTop:10,width:"100%",padding:12,background:"linear-gradient(90deg,#e85d04,#f48c06)",border:"none",borderRadius:10,color:"#fff",fontWeight:700,fontSize:14,cursor:"pointer"}}>Passende Rezepte finden 🚀</button>
          </div>
          {mixOut!==null && <>
            <p style={{fontSize:12,opacity:.5,margin:"0 0 8px"}}>{mixOut.length} Treffer:</p>
            {mixOut.length===0&&<p style={{opacity:.4,textAlign:"center"}}>Keine Treffer — mehr Zutaten eingeben!</p>}
            {mixOut.map(r=>(
              <div key={r.id} onClick={()=>{openRec(r);setTab("db")}} style={{background:"rgba(255,255,255,.05)",border:"1px solid rgba(255,255,255,.08)",borderRadius:12,padding:12,marginBottom:8,cursor:"pointer",borderLeft:`3px solid ${PC[r.p]||"#e85d04"}`}}>
                <div style={{fontSize:14,fontWeight:700,marginBottom:2}}>{r.n}</div>
                <div style={{fontSize:11,opacity:.4}}>{PE[r.p]} {r.p}</div>
              </div>
            ))}
          </>}
        </>}

        {tab==="add" && <>
          <div style={{background:"rgba(255,255,255,.05)",borderRadius:14,padding:16}}>
            <h3 style={{margin:"0 0 14px",fontSize:16}}>⭐ Eigenes Rezept</h3>
            <label style={{fontSize:12,opacity:.6}}>Name *</label>
            <input value={nr.name} onChange={e=>setNr({...nr,name:e.target.value})} placeholder="Mein Geheimrezept" style={inp({marginBottom:10,marginTop:4})}/>
            <label style={{fontSize:12,opacity:.6}}>Programm</label>
            <select value={nr.prog} onChange={e=>setNr({...nr,prog:e.target.value})} style={inp({marginBottom:10,marginTop:4})}>
              {["SLUSH","FROZEN JUICE","FROZEN COCKTAIL","MILCHSHAKE","FRAPPÉ"].map(p=><option key={p}>{p}</option>)}
            </select>
            <label style={{fontSize:12,opacity:.6}}>Zutat 1 *</label>
            <input value={nr.z1} onChange={e=>setNr({...nr,z1:e.target.value})} placeholder="700 ml Mangosaft" style={inp({marginBottom:8,marginTop:4})}/>
            <input value={nr.z2} onChange={e=>setNr({...nr,z2:e.target.value})} placeholder="Zutat 2 (optional)" style={inp({marginBottom:8})}/>
            <input value={nr.z3} onChange={e=>setNr({...nr,z3:e.target.value})} placeholder="Zutat 3 (optional)" style={inp({marginBottom:10})}/>
            <label style={{fontSize:12,opacity:.6}}>Anleitung</label>
            <textarea value={nr.anl} onChange={e=>setNr({...nr,anl:e.target.value})} rows={3} style={inp({resize:"none",marginBottom:10,marginTop:4})}/>
            <label style={{fontSize:12,opacity:.6}}>Tipp (optional)</label>
            <input value={nr.tipp} onChange={e=>setNr({...nr,tipp:e.target.value})} placeholder="Geheimtipp?" style={inp({marginBottom:12,marginTop:4})}/>
            <div style={{display:"flex",gap:8,alignItems:"center",marginBottom:14}}>
              <span style={{fontSize:12,opacity:.6}}>Alkohol:</span>
              <button onClick={()=>setNr({...nr,alk:!nr.alk})} style={btn(nr.alk,"#f48c06")}>{nr.alk?"✅ Ja":"Nein"}</button>
            </div>
            <button onClick={save} disabled={!nr.name||!nr.z1} style={{width:"100%",padding:13,background:nr.name&&nr.z1?"linear-gradient(90deg,#e85d04,#f48c06)":"rgba(255,255,255,.1)",border:"none",borderRadius:10,color:"#fff",fontWeight:700,fontSize:14,cursor:nr.name&&nr.z1?"pointer":"not-allowed"}}>
              Speichern ⭐
            </button>
            {mine.length>0&&<>
              <hr style={{border:"none",borderTop:"1px solid rgba(255,255,255,.1)",margin:"14px 0"}}/>
              {mine.map((r,i)=>(
                <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",background:"rgba(255,255,255,.04)",borderRadius:8,padding:"8px 12px",marginBottom:6}}>
                  <span style={{fontSize:13}}>⭐ {r.name}</span>
                  <button onClick={()=>setMine(m=>m.filter((_,j)=>j!==i))} style={{background:"rgba(239,68,68,.2)",border:"none",color:"#f87171",borderRadius:6,padding:"3px 8px",cursor:"pointer",fontSize:11}}>✕</button>
                </div>
              ))}
            </>}
          </div>
        </>}
      </div>

      {sel&&(
        <div onClick={()=>setSel(null)} style={{position:"fixed",inset:0,background:"rgba(0,0,0,.88)",zIndex:999,overflowY:"auto"}}>
          <div onClick={e=>e.stopPropagation()} style={{background:"linear-gradient(180deg,#1a0a2e,#060614)",borderRadius:"20px 20px 0 0",padding:"18px 16px 40px",width:"100%",maxWidth:480,margin:"60px auto 0",minHeight:"calc(100vh - 60px)",borderTop:`4px solid ${PC[sel.p]||"#e85d04"}`}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
              <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                <span style={{background:PC[sel.p],fontSize:10,fontWeight:700,padding:"3px 10px",borderRadius:10}}>{PE[sel.p]} {sel.p}</span>
                {sel.viral&&<span style={{background:"rgba(239,68,68,.25)",color:"#fca5a5",fontSize:10,padding:"3px 10px",borderRadius:10}}>🔥 VIRAL</span>}
                {sel.alk&&<span style={{background:"rgba(234,179,8,.2)",color:"#fbbf24",fontSize:10,padding:"3px 10px",borderRadius:10}}>🍹 Alkohol</span>}
              </div>
              <div style={{display:"flex",gap:8}}>
                <button onClick={()=>fav(sel.id)} style={{background:"none",border:"none",color:favs.includes(sel.id)?"#f48c06":"rgba(255,255,255,.3)",fontSize:22,cursor:"pointer"}}>♥</button>
                <button onClick={()=>setSel(null)} style={{background:"rgba(255,255,255,.1)",border:"none",color:"#fff",borderRadius:"50%",width:30,height:30,cursor:"pointer",fontSize:16}}>×</button>
              </div>
            </div>
            <h2 style={{margin:"0 0 3px",fontSize:20,fontWeight:800}}>{sel.n}</h2>
            <p style={{margin:"0 0 14px",fontSize:11,opacity:.45}}>{sel.src}</p>

            <div style={{display:"flex",gap:6,marginBottom:10}}>
              {["1-3","4-6","6-8"].map(p=>(
                <button key={p} onClick={()=>{setPort(p);setScalerMl("");}} style={{flex:1,padding:"8px 4px",borderRadius:10,border:"none",cursor:"pointer",background:port===p&&!scalerMl?PC[sel.p]:"rgba(255,255,255,.07)",color:"#fff",fontSize:12,fontWeight:port===p&&!scalerMl?700:400,textAlign:"center"}}>
                  {p} Port.<br/><span style={{fontSize:10,opacity:.7}}>~{sel.t?.[p]} Min</span>
                </button>
              ))}
            </div>

            <div style={{background:"rgba(255,107,53,.1)",borderRadius:10,padding:"10px 12px",marginBottom:12,border:"1px solid rgba(255,107,53,.25)"}}>
              <p style={{margin:"0 0 6px",fontSize:11,color:"#f48c06",fontWeight:700}}>🔢 Eigene Menge berechnen</p>
              <div style={{display:"flex",gap:8,alignItems:"center"}}>
                <input
                  type="number"
                  value={scalerMl}
                  onChange={e=>{setScalerMl(e.target.value);}}
                  placeholder="z.B. 400"
                  style={{...inp({flex:1,padding:"8px 10px",fontSize:13}),width:"auto"}}
                />
                <span style={{fontSize:13,opacity:.7,whiteSpace:"nowrap"}}>ml Gesamtmenge</span>
                {scalerMl&&<button onClick={()=>setScalerMl("")} style={{background:"rgba(239,68,68,.2)",border:"none",color:"#f87171",borderRadius:6,padding:"4px 8px",cursor:"pointer",fontSize:11}}>✕</button>}
              </div>
              {scalerMl&&parseInt(scalerMl)>0&&<p style={{margin:"6px 0 0",fontSize:10,opacity:.6}}>Alle Mengen automatisch angepasst ✓</p>}
            </div>

            <div style={{background:"rgba(255,255,255,.04)",borderRadius:12,padding:12,marginBottom:10}}>
              <p style={{margin:"0 0 8px",fontSize:11,opacity:.5,textTransform:"uppercase",letterSpacing:1}}>
                Zutaten {scalerMl&&parseInt(scalerMl)>0 ? `(${scalerMl} ml)` : `(${port} Portionen)`}
              </p>
              {scaledZutaten.map((z,i)=>(
                <div key={i} style={{padding:"5px 0",borderBottom:"1px solid rgba(255,255,255,.05)",fontSize:13}}>· {z}</div>
              ))}
            </div>
            {sel.garn&&<div style={{background:"rgba(255,255,255,.04)",borderRadius:12,padding:12,marginBottom:10}}>
              <p style={{margin:"0 0 4px",fontSize:11,opacity:.5,textTransform:"uppercase"}}>Garnierung (optional)</p>
              <p style={{margin:0,fontSize:13}}>{sel.garn}</p>
            </div>}
            <div style={{background:"rgba(255,255,255,.04)",borderRadius:12,padding:12,marginBottom:10}}>
              <p style={{margin:"0 0 6px",fontSize:11,opacity:.5,textTransform:"uppercase",letterSpacing:1}}>Anleitung</p>
              <p style={{margin:0,fontSize:13,lineHeight:1.65}}>{sel.anl}</p>
            </div>
            {sel.tipp&&<div style={{background:"rgba(244,140,6,.1)",borderLeft:"3px solid #f48c06",borderRadius:"0 10px 10px 0",padding:"10px 12px",marginBottom:8}}>
              <strong style={{fontSize:11,color:"#f48c06"}}>💡 TIPP</strong>
              <p style={{margin:"4px 0 0",fontSize:13}}>{sel.tipp}</p>
            </div>}
            {sel.warn&&<div style={{background:sel.alk?"rgba(239,68,68,.1)":"rgba(255,255,255,.04)",borderLeft:`3px solid ${sel.alk?"#ef4444":"rgba(255,255,255,.15)"}`,borderRadius:"0 10px 10px 0",padding:"10px 12px"}}>
              <strong style={{fontSize:11,color:sel.alk?"#f87171":"rgba(255,255,255,.4)"}}>{sel.warn}</strong>
            </div>}
          </div>
        </div>
      )}
    </div>
  );
}
