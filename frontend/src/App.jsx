import React, { useEffect, useState } from 'react'
import io from 'socket.io-client'
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend } from 'chart.js'
import { Line } from 'react-chartjs-2'
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend)

const gradient = (ctx, color1='#7c3aed', color2='#06b6d4')=>{
  const g = ctx.createLinearGradient(0,0,0,300);
  g.addColorStop(0, color1);
  g.addColorStop(1, color2);
  return g;
}

export default function App(){
  const [socket, setSocket] = useState(null)
  const [bots, setBots] = useState([])
  const [stats, setStats] = useState({dms:0,follows:0,follow_requests:0})
  const [url, setUrl] = useState('')
  const [logs, setLogs] = useState([])

  useEffect(()=>{ if(socket){ socket.on('bots:update', setBots); socket.on('stats:update', setStats); socket.on('command:sent', (c)=>appendLog('cmd:'+JSON.stringify(c))) } },[socket])

  const appendLog = (t)=> setLogs(l=>[t].concat(l).slice(0,80))

  const connect = ()=>{
    if(!url) return alert('enter backend url')
    const s = io(url, { transports:['websocket'] })
    setSocket(s)
    s.on('connect', ()=>{ appendLog('connected '+s.id); s.emit('register', { type:'dashboard' }) })
    s.on('disconnect', ()=> appendLog('disconnected') )
  }

  const sendSwitch = (botId)=>{
    if(!socket) return alert('connect first')
    socket.emit('bot:command',{ botId, command:'switch_account', args:{} })
    appendLog('switch cmd -> '+botId)
  }

  const uploadAndSend = async (botId, file)=>{
    if(!socket) return alert('connect first')
    if(!file) return alert('choose file')
    const form = new FormData(); form.append('media', file)
    const res = await fetch(url + '/upload', { method:'POST', body: form })
    const j = await res.json()
    appendLog('uploaded '+j.filename)
    socket.emit('bot:command',{ botId, command:'upload_media', args:{ path:j.path, filename:j.filename } })
  }

  // sample chart data
  const chartData = {
    labels: Array.from({length:12}, (_,i)=>`${i+1}h`),
    datasets:[{
      label:'DMs',
      data: Array.from({length:12}, ()=>Math.floor(Math.random()*10)+2),
      fill:false,
      borderColor: '#7c3aed',
      tension:0.35
    }]
  }

  return (
    <div className="min-h-screen p-6 bg-gradient-to-b from-[#040411] to-[#071026] text-slate-100">
      <header className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">IG Classy Dashboard</h1>
          <p className="text-sm text-slate-400">Dark neon theme • Real-time bot control</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-xs text-slate-400">Aggregate</div>
            <div className="text-lg font-medium">DMs: <span className="text-indigo-300">{stats.dms}</span> • Follows: <span className="text-cyan-300">{stats.follows}</span></div>
          </div>
          <div className="neon-card glow px-4 py-2">
            <input value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://your-backend.app" className="bg-transparent outline-none text-sm w-72" />
            <button onClick={connect} className="ml-3 px-3 py-1 rounded-md bg-gradient-to-r from-purple-600 to-cyan-400 text-black font-semibold">Connect</button>
          </div>
        </div>
      </header>

      <main className="grid grid-cols-12 gap-6">
        <section className="col-span-8">
          <div className="neon-card p-6 mb-6">
            <h2 className="text-xl font-semibold mb-3">Bots</h2>
            <div className="grid grid-cols-2 gap-4">
              {bots.map(b=>(
                <div key={b.id} className="p-4 rounded-xl border border-slate-700 bg-gradient-to-br from-[#071026] via-[#061427] to-[#071026]">
                  <div className="flex items-center gap-4">
                    <img src={b.avatar || 'https://placehold.co/64x64'} className="w-12 h-12 rounded-full ring-2 ring-indigo-600" alt="" />
                    <div>
                      <div className="font-medium">{b.name}</div>
                      <div className="text-xs text-slate-400">id: {b.id}</div>
                      <div className="text-xs text-slate-400">accounts: {b.accounts?b.accounts.length:0}</div>
                    </div>
                    <div className="ml-auto text-xs">
                      <div className="px-2 py-1 rounded-md bg-green-900/30 text-green-300">online</div>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <button className="px-3 py-1 rounded-md bg-gradient-to-r from-purple-600 to-cyan-400 text-black font-semibold" onClick={()=>sendSwitch(b.id)}>Switch</button>
                    <label className="cursor-pointer">
                      <input type="file" className="hidden" onChange={e=>uploadAndSend(b.id, e.target.files[0])} />
                      <span className="px-3 py-1 rounded-md border border-slate-700 text-slate-200">Upload</span>
                    </label>
                    <div className="ml-auto text-sm text-slate-400">current: {b.currentAccountIndex}</div>
                  </div>
                </div>
              ))}
              {bots.length===0 && <div className="col-span-2 text-slate-400">No bots connected yet.</div>}
            </div>
          </div>

          <div className="neon-card p-6">
            <h2 className="text-xl font-semibold mb-3">Activity (last 12h)</h2>
            <Line data={chartData} />
          </div>
        </section>

        <aside className="col-span-4">
          <div className="neon-card p-4 mb-4">
            <h3 className="text-lg font-medium">Quick Stats</h3>
            <div className="mt-3 space-y-2 text-sm text-slate-300">
              <div className="flex justify-between"><span>DMs total</span><span className="font-semibold text-indigo-300">{stats.dms}</span></div>
              <div className="flex justify-between"><span>Follows total</span><span className="font-semibold text-cyan-300">{stats.follows}</span></div>
              <div className="flex justify-between"><span>Follow req.</span><span className="font-semibold text-amber-300">{stats.follow_requests}</span></div>
            </div>
          </div>

          <div className="neon-card p-4">
            <h3 className="text-lg font-medium">Logs</h3>
            <div className="mt-3 h-40 overflow-auto text-xs text-slate-300">
              {logs.map((l,i)=> <div key={i} className="py-1 border-b border-slate-700/30">{l}</div>)}
              {logs.length===0 && <div className="text-slate-500">No logs yet</div>}
            </div>
          </div>
        </aside>
      </main>
    </div>
  )
}
