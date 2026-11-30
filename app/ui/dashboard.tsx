"use client";

import { useEffect, useMemo, useState } from "react";
import { Activity, ArrowDownToLine, ArrowUpRight, Crosshair, Gamepad2, Plus, RefreshCw, Shield, Swords, Target, Trash2, Trophy, UserRound } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type Match = {
  match_id: string; hero_name: string; kills: number; deaths: number; assists: number;
  won: boolean; mmr_change: number | null; played_at: string; source: string;
};
type Profile = { steam_id: string; display_name: string | null; avatar_url: string | null; is_public: boolean; initial_mmr: number | null };

const demoMatches: Match[] = [
  {match_id:"1",hero_name:"Puck",kills:12,deaths:4,assists:18,won:true,mmr_change:25,played_at:"2026-11-24T18:20:00Z",source:"manual"},
  {match_id:"2",hero_name:"Invoker",kills:8,deaths:7,assists:14,won:false,mmr_change:-25,played_at:"2026-11-25T19:10:00Z",source:"manual"},
  {match_id:"3",hero_name:"Axe",kills:16,deaths:3,assists:11,won:true,mmr_change:25,played_at:"2026-11-26T20:00:00Z",source:"manual"},
  {match_id:"4",hero_name:"Juggernaut",kills:10,deaths:5,assists:9,won:true,mmr_change:25,played_at:"2026-11-27T18:45:00Z",source:"manual"},
  {match_id:"5",hero_name:"Shadow Fiend",kills:5,deaths:8,assists:6,won:false,mmr_change:-25,played_at:"2026-11-28T21:15:00Z",source:"manual"}
];

export default function Dashboard() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [steamId, setSteamId] = useState("");
  const [initialMmr, setInitialMmr] = useState("5000");
  const [showAdd, setShowAdd] = useState(false);
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState({hero_name:"",kills:"",deaths:"",assists:"",won:"true",mmr_change:"25",played_at:new Date().toISOString().slice(0,16)});

  async function load() {
    setLoading(true);
    try {
      const r = await fetch("/api/me");
      if (r.ok) {
        const d = await r.json();
        setProfile(d.profile ?? null); setMatches(d.matches ?? []);
      }
    } catch { /* local preview remains */ }
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  const wins = matches.filter(m => m.won).length;
  const losses = matches.length - wins;
  const net = matches.reduce((s,m) => s + (m.mmr_change ?? 0), 0);
  const currentMmr = profile?.initial_mmr == null ? null : profile.initial_mmr + net;
  const chartData = useMemo(() => {
    let mmr = profile?.initial_mmr ?? 0;
    return [...matches].reverse().map((m,i) => {
      mmr += m.mmr_change ?? 0;
      return {game: i+1, mmr};
    });
  }, [matches, profile]);
  const preview = !profile;

  async function connectSteam() {
    if (!steamId.trim()) { setNotice("Введи Steam ID или ссылку на профиль."); return; }
    const r = await fetch("/api/steam/connect", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({steamInput:steamId})});
    const d = await r.json();
    if (r.ok && d.redirect) window.location.href = d.redirect;
    else setNotice(d.error ?? "Не удалось начать привязку Steam.");
  }
  async function sync() {
    const r = await fetch("/api/matches/sync",{method:"POST"});
    const d = await r.json();
    setNotice(r.ok ? `Синхронизация завершена. Добавлено матчей: ${d.imported ?? 0}.` : (d.error ?? "Ошибка синхронизации."));
    if (r.ok) load();
  }
  async function addMatch(e: React.FormEvent) {
    e.preventDefault();
    const r = await fetch("/api/matches",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...form,kills:Number(form.kills),deaths:Number(form.deaths),assists:Number(form.assists),won:form.won==="true",mmr_change:form.mmr_change===""?null:Number(form.mmr_change)})});
    const d = await r.json();
    if (!r.ok) { setNotice(d.error ?? "Не удалось сохранить матч."); return; }
    setShowAdd(false); setNotice("Матч добавлен."); load();
  }
  async function removeMatch(id:string) {
    const r = await fetch(`/api/matches/${id}`,{method:"DELETE"});
    if (r.ok) load(); else setNotice("Не удалось удалить матч.");
  }
  async function saveMmr() {
    const r = await fetch("/api/profile",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({initial_mmr:Number(initialMmr)})});
    const d=await r.json(); setNotice(r.ok?"Стартовый MMR сохранён.":(d.error??"Ошибка сохранения.")); if(r.ok)load();
  }
  const shown = preview ? demoMatches : matches;

  return <main className="shell">
    <header className="topbar">
      <div className="brand"><div className="brand-mark">D</div><div><div className="eyebrow">PERSONAL PERFORMANCE</div><div className="brand-title">DOTA TRACKER</div></div></div>
      <div className="top-actions"><span className="status-dot"/><span>{profile ? "ПРОФИЛЬ ПОДКЛЮЧЁН" : "DEMO PREVIEW"}</span><a className="steam-link" href="/api/auth/steam">Войти через Steam <ArrowUpRight size={14}/></a></div>
    </header>
    <section className="hero">
      <div className="hero-copy"><div className="eyebrow cyan">RANKED MATCH ANALYTICS</div><h1>Каждая игра —<br/><span>шаг к новой медали.</span></h1><p>История матчей, динамика MMR и аналитика твоей игры — в одном месте.</p></div>
      <div className="hero-emblem"><Swords size={94}/><div className="emblem-ring"/></div>
    </section>
    {notice && <div className="notice" role="status">{notice}<button onClick={()=>setNotice("")}>×</button></div>}
    {preview && <section className="connect-card"><div className="connect-icon"><Shield/></div><div className="connect-copy"><b>Подключи свой Steam-профиль</b><span>Импортируй историю матчей и веди личную статистику. Сейчас показаны демонстрационные данные.</span></div><div className="connect-form"><input value={steamId} onChange={e=>setSteamId(e.target.value)} placeholder="Steam ID / ссылка на профиль"/><button className="btn primary" onClick={connectSteam}>Подключить <ArrowUpRight size={15}/></button></div></section>}
    <section className="metrics">
      <Metric icon={<Trophy/>} label="ТЕКУЩИЙ MMR" value={currentMmr?.toLocaleString("ru-RU") ?? (preview?"5 025":"—")} sub={profile?.initial_mmr ? `Старт: ${profile.initial_mmr}` : "Укажи стартовый рейтинг"} />
      <Metric icon={<Activity/>} label="ИЗМЕНЕНИЕ MMR" value={(net>=0?"+":"")+net} sub="За импортированные матчи" positive={net>=0}/>
      <Metric icon={<Target/>} label="ВИНРЕЙТ" value={`${shown.length ? (wins/shown.length*100).toFixed(1) : "0.0"}%`} sub={`${wins} побед · ${losses} поражений`}/>
      <Metric icon={<Gamepad2/>} label="МАТЧЕЙ" value={String(shown.length)} sub="В истории профиля"/>
    </section>
    <section className="main-grid">
      <div className="panel chart-panel"><div className="panel-head"><div><div className="eyebrow">PERFORMANCE OVERVIEW</div><h2>Динамика рейтинга</h2></div><span className="panel-tag">MMR HISTORY</span></div>
        <div className="chart-wrap">{chartData.length>1 ? <ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData}><defs><linearGradient id="mmrGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#9876ff" stopOpacity={.38}/><stop offset="100%" stopColor="#9876ff" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#26344b" strokeDasharray="3 5" vertical={false}/><XAxis dataKey="game" stroke="#71819c" tickLine={false} axisLine={false}/><YAxis stroke="#71819c" tickLine={false} axisLine={false} width={48}/><Tooltip contentStyle={{background:"#111a2b",border:"1px solid #35445e",borderRadius:10,color:"#eef3ff"}}/><Area type="monotone" dataKey="mmr" stroke="#9b7bff" strokeWidth={2.5} fill="url(#mmrGradient)"/></AreaChart></ResponsiveContainer> : <div className="chart-empty"><Activity size={26}/><span>Добавь или импортируй матчи,<br/>чтобы увидеть динамику MMR</span></div>}</div>
      </div>
      <div className="panel profile-panel"><div className="panel-head"><div><div className="eyebrow">PLAYER PROFILE</div><h2>Мой профиль</h2></div><UserRound className="head-icon"/></div>
        <div className="profile-id"><div className="avatar">{profile?.display_name?.[0] ?? "D"}</div><div><b>{profile?.display_name ?? "Игрок Dota 2"}</b><span>{profile?.steam_id ?? "Steam не подключён"}</span></div></div>
        <label className="field-label">СТАРТОВЫЙ MMR</label><div className="inline-edit"><input type="number" value={initialMmr} onChange={e=>setInitialMmr(e.target.value)} placeholder="Например, 5000"/><button className="btn secondary" onClick={saveMmr}>Сохранить</button></div>
        <div className="profile-actions"><button className="btn secondary" onClick={sync} disabled={!profile}><RefreshCw size={14}/> Синхронизировать матчи</button><button className="btn secondary" onClick={()=>setShowAdd(!showAdd)}><Plus size={14}/> Добавить вручную</button></div>
        <div className="privacy-note"><Shield size={14}/> Видимость профиля настраивается в личном кабинете.</div>
      </div>
    </section>
    {showAdd && <section className="panel add-panel"><div className="panel-head"><h2>Добавить матч вручную</h2><button className="icon-btn" onClick={()=>setShowAdd(false)}>×</button></div><form className="match-form" onSubmit={addMatch}>
      <input required placeholder="Герой" value={form.hero_name} onChange={e=>setForm({...form,hero_name:e.target.value})}/>
      <input required type="number" min="0" placeholder="Kills" value={form.kills} onChange={e=>setForm({...form,kills:e.target.value})}/>
      <input required type="number" min="0" placeholder="Deaths" value={form.deaths} onChange={e=>setForm({...form,deaths:e.target.value})}/>
      <input required type="number" min="0" placeholder="Assists" value={form.assists} onChange={e=>setForm({...form,assists:e.target.value})}/>
      <select value={form.won} onChange={e=>setForm({...form,won:e.target.value})}><option value="true">Победа</option><option value="false">Поражение</option></select>
      <input type="number" placeholder="Δ MMR (если известно)" value={form.mmr_change} onChange={e=>setForm({...form,mmr_change:e.target.value})}/>
      <input type="datetime-local" value={form.played_at} onChange={e=>setForm({...form,played_at:e.target.value})}/>
      <button className="btn primary">Сохранить матч</button>
    </form></section>}
    <section className="panel matches-panel"><div className="panel-head"><div><div className="eyebrow">MATCH HISTORY</div><h2>Последние матчи</h2></div><button className="btn secondary" onClick={()=>setShowAdd(true)}><Plus size={14}/> Добавить матч</button></div>
      <div className="table-scroll"><table><thead><tr><th>МАТЧ</th><th>ГЕРОЙ</th><th>K / D / A</th><th>РЕЗУЛЬТАТ</th><th>Δ MMR</th><th>ИСТОЧНИК</th><th></th></tr></thead><tbody>
      {shown.map(m=><tr key={m.match_id}><td className="muted">{new Date(m.played_at).toLocaleDateString("ru-RU")}</td><td className="hero-cell">{m.hero_name}</td><td>{m.kills}/{m.deaths}/{m.assists}</td><td><span className={`result ${m.won?"won":"lost"}`}>{m.won?"ПОБЕДА":"ПОРАЖЕНИЕ"}</span></td><td className={m.mmr_change==null?"muted":m.mmr_change>=0?"gain":"drop"}>{m.mmr_change==null?"—":`${m.mmr_change>0?"+":""}${m.mmr_change}`}</td><td className="muted">{m.source==="manual"?"Вручную":"Автоимпорт"}</td><td>{!preview&&<button className="icon-btn" onClick={()=>removeMatch(m.match_id)} title="Удалить матч">×</button>}</td></tr>)}
      {!shown.length&&<tr><td colSpan={7} className="empty-row">Матчей пока нет. Подключи Steam или добавь игру вручную.</td></tr>}
      </tbody></table></div>
    </section>
    <footer><span>DOTA TRACKER <i>•</i> COMMUNITY PROJECT</span><span>{loading?"Загрузка профиля…":"Твоя статистика. Твой прогресс."}</span></footer>
  </main>;
}

function Metric({icon,label,value,sub,positive}:{icon:React.ReactNode,label:string,value:string,sub:string,positive?:boolean}) {
  return <div className="metric-card"><div className="metric-top"><span>{label}</span><i>{icon}</i></div><strong className={positive?"positive":""}>{value}</strong><small>{sub}</small></div>;
}
