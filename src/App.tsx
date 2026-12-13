import { useEffect, useMemo, useState } from 'react'
import { Activity, Bell, Globe2, Orbit, Radio, Satellite, Search, Sparkles, Telescope, RefreshCw, ExternalLink } from 'lucide-react'
import { getApod, getNearEarthObjects, sampleSatellites, type Apod, type Neo } from './space'

type Tab = 'overview' | 'satellites' | 'missions' | 'sky'
export default function App() {
  const [tab, setTab] = useState<Tab>('overview')
  const [apod, setApod] = useState<Apod | null>(null)
  const [neos, setNeos] = useState<Neo[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [updated, setUpdated] = useState('')
  const [notifications, setNotifications] = useState(false)
  const filteredSatellites = useMemo(() => sampleSatellites.filter(s => s.name.toLowerCase().includes(query.toLowerCase())), [query])

  async function refresh() {
    setLoading(true); setError('')
    const results = await Promise.allSettled([getApod(), getNearEarthObjects()])
    if (results[0].status === 'fulfilled') setApod(results[0].value)
    else setError(results[0].reason instanceof Error ? results[0].reason.message : 'Could not load NASA image')
    if (results[1].status === 'fulfilled') setNeos(results[1].value)
    setUpdated(new Date().toLocaleTimeString())
    setLoading(false)
  }
  useEffect(() => { void refresh() }, [])

  async function enableNotifications() {
    if (!('Notification' in window)) { setError('This browser does not support notifications.'); return }
    const permission = await Notification.requestPermission()
    setNotifications(permission === 'granted')
    if (permission === 'granted') new Notification('ORBIT AI alerts enabled', { body: 'Space event notifications are enabled on this device.' })
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Orbit size={23}/></div><div><b>ORBIT AI</b><small>SPACE INTELLIGENCE · 2.0</small></div></div>
      <div className="side-label">MISSION CONTROL</div>
      {([{id:'overview',label:'Command Centre',icon:Globe2},{id:'satellites',label:'Satellite Tracker',icon:Satellite},{id:'missions',label:'Mission Archive',icon:Radio},{id:'sky',label:'Sky & Deep Space',icon:Telescope}] as const).map(item => <button key={item.id} className={tab===item.id?'nav-item active':'nav-item'} onClick={()=>setTab(item.id)}><item.icon size={17}/>{item.label}</button>)}
      <div className="sidebar-bottom"><div className="status-dot"/> SYSTEM ONLINE <span>DEMO</span><p>Live public data · NASA API</p></div>
    </aside>
    <main className="main">
      <header className="topbar"><div><div className="eyebrow">EARTH / SOLAR SYSTEM / DEEP SPACE</div><h1>{tab==='overview'?'Command Centre':tab==='satellites'?'Satellite Intelligence':tab==='missions'?'Mission Archive':'Sky Observatory'}</h1></div><div className="top-actions"><button className="icon-btn" title="Enable alerts" onClick={enableNotifications}><Bell size={18}/></button><button className="refresh" onClick={refresh} disabled={loading}><RefreshCw size={15} className={loading?'spin':''}/>{loading?'Updating':'Refresh data'}</button></div></header>
      <section className="hero"><div className="hero-copy"><div className="live-tag"><span/> ORBITAL NETWORK ACTIVE</div><h2>Explore beyond<br/><em>the known.</em></h2><p>Your unified window into satellites, missions, near-Earth objects and the wider universe.</p><button className="primary" onClick={()=>setTab('satellites')}>Explore the network <ExternalLink size={15}/></button></div><div className="planet-scene"><div className="orbit orbit-a"/><div className="orbit orbit-b"/><div className="planet"><div className="planet-shade"/></div><div className="satellite-dot"/></div><div className="hero-coordinate">EARTH · 001 / SOL</div></section>
      <section className="metrics">
        <Metric icon={Satellite} label="TRACKABLE OBJECTS" value="3" note="Demo catalogue"/>
        <Metric icon={Activity} label="NEAR-EARTH OBJECTS" value={neos.length?String(neos.length):'—'} note="NASA feed"/>
        <Metric icon={Sparkles} label="SPACE IMAGE" value={apod?'Available':'Loading'} note="Astronomy Picture of the Day"/>
        <Metric icon={Bell} label="ALERT STATUS" value={notifications?'Enabled':'Off'} note="This device"/>
      </section>
      {error && <div className="notice">{error} · NASA DEMO_KEY has strict request limits; try refreshing later.</div>}
      {tab==='overview' && <div className="content-grid">
        <section className="panel apod-panel"><div className="panel-head"><div><span className="eyebrow">DAILY COSMIC DISCOVERY</span><h3>Astronomy Picture of the Day</h3></div><span className="pill">NASA / APOD</span></div>
          {apod ? <><div className="apod-image">{apod.media_type==='image'?<img src={apod.url} alt={apod.title}/>:<a href={apod.url} target="_blank" rel="noreferrer">Open today's NASA media <ExternalLink size={14}/></a>}</div><h4>{apod.title}</h4><p className="muted">{apod.explanation}</p><small className="muted">DATE: {apod.date}</small></> : <div className="empty">{loading?'Connecting to NASA…':'NASA image will appear here when available.'}</div>}
        </section>
        <section className="panel"><div className="panel-head"><div><span className="eyebrow">OBJECT WATCH</span><h3>Near-Earth Objects</h3></div><span className="pill">NASA NEO</span></div>
          {neos.slice(0,6).map(neo=><div className="list-row" key={neo.id}><div className="mini-orb"/><div className="list-main"><b>{neo.name}</b><small>{neo.close_approach_data?.[0]?.close_approach_date||'Approach date unavailable'}</small></div><span className={neo.is_potentially_hazardous_asteroid?'warning':'safe'}>{neo.is_potentially_hazardous_asteroid?'Monitor':'Tracked'}</span></div>)}
          {!neos.length&&<div className="empty">Waiting for NASA's near-Earth object feed.</div>}
          <p className="footnote">NASA classifications are informational; this dashboard is not an emergency warning system.</p>
        </section>
      </div>}
      {tab==='satellites' && <section className="panel"><div className="panel-head"><div><span className="eyebrow">CATALOGUE</span><h3>Satellite directory</h3></div><span className="pill">SAMPLE DATA</span></div><div className="search"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search satellites…"/></div>{filteredSatellites.map(s=><div className="list-row" key={s.norad}><Satellite size={19}/><div className="list-main"><b>{s.name}</b><small>NORAD catalogue ID: {s.norad}</small></div><span className="safe">{s.status}</span></div>)}<p className="footnote">This starter catalogue is illustrative. Real-time orbit positions and telemetry are not connected yet.</p></section>}
      {tab==='missions' && <section className="panel"><span className="eyebrow">MISSION ARCHIVE</span><h3>Mission data integration</h3><p className="muted">Mission records will be connected to verified public agency feeds in the next integration stage.</p><div className="empty">No mission feed configured yet. No mission status is being invented.</div></section>}
      {tab==='sky' && <section className="panel"><span className="eyebrow">SKY OBSERVATORY</span><h3>Explore the universe</h3><p className="muted">The 3D scene is a visual concept preview. Interactive astronomical bodies and verified ephemeris data are planned for the next stage.</p><div className="sky-preview"><div className="star star1"/><div className="star star2"/><div className="star star3"/><div className="sun"/><div className="planet-small"/></div></section>}
      <footer>ORBIT AI 2.0 <span>Last checked: {updated||'Not yet updated'}</span><span>Data: NASA Open APIs · Demo key</span></footer>
    </main>
  </div>
}
function Metric({icon:Icon,label,value,note}:{icon:typeof Satellite,label:string,value:string,note:string}){return <div className="metric"><Icon size={18}/><span>{label}</span><strong>{value}</strong><small>{note}</small></div>}