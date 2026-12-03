import { useEffect, useState, useRef } from "react";
import { isChatOpen, startTrial, type Trial } from "./companionTime";
import "./companion.css";
type Message = { role: "user" | "assistant"; content: string };
type LocalData = { name: string; profile: string; messages: Message[]; trial: Trial | null };
const key = "foundphone-companion-v1";
const empty: LocalData = { name: "恋人", profile: "", messages: [], trial: null };
function load(): LocalData {
  try { const d = JSON.parse(localStorage.getItem(key) || "null"); return d && typeof d.name === "string" && typeof d.profile === "string" && Array.isArray(d.messages) ? d : empty; } catch { return empty; }
}
export function Companion({ close }: { close: () => void }) {
  const [data, setData] = useState(load);
  const [now, setNow] = useState(Date.now);
  const [draft, setDraft] = useState("");
  const [secret, setSecret] = useState("");
  const [settings, setSettings] = useState(!data.profile);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [consent, setConsent] = useState(false);
  const abort = useRef<AbortController | null>(null);
  const bottom = useRef<HTMLDivElement>(null);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => { clearInterval(t); abort.current?.abort(); }; }, []);
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(data)); } catch { setError("本地保存失败"); } bottom.current?.scrollIntoView({block:"nearest"}); }, [data]);
  const open = isChatOpen(now, data.trial);
  async function send() {
    if (!isChatOpen(Date.now(), data.trial) || busy || !draft.trim() || !secret || !consent || !data.profile) return;
    const messages: Message[] = [...data.messages, {role:"user", content:draft.trim()}];
    setData(d => ({...d, messages})); setDraft(""); setBusy(true); setError("");
    const controller = new AbortController(); abort.current = controller;
    try {
      const response = await fetch("https://api.deepseek.com/chat/completions", {method:"POST", signal:controller.signal, headers:{"Content-Type":"application/json", Authorization:"Bearer "+secret}, body:JSON.stringify({model:"deepseek-chat",messages:[{role:"system",content:"你正在扮演虚构成年角色。自然地进行日常聊天，不擅自推进主线。北京时间："+new Date().toLocaleString("zh-CN",{timeZone:"Asia/Shanghai"})+"。"+data.profile},...messages.slice(-40)]})});
      if (!response.ok) throw Error("接口请求失败："+response.status);
      const result = await response.json();
      const content = result.choices?.[0]?.message?.content;
      if (typeof content !== "string") throw Error("回复格式异常");
      if (isChatOpen(Date.now(), data.trial)) setData(d => ({...d,messages:[...d.messages,{role:"assistant",content}]}));
    } catch(e) { if (!controller.signal.aborted) setError(String(e)); } finally { setBusy(false); }
  }
  function exportData() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));
    const a = document.createElement("a"); a.href=url; a.download="private-companion.json"; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return <section className="companion"><header><button onClick={close}>返回</button><strong>{data.name}</strong><button onClick={()=>setSettings(!settings)}>设置</button></header>
    <small>{open?"聊天开放":"聊天关闭 · 北京时间22:00—次日01:00"} {data.trial && now-data.trial.startedAt<300000 ? " · 试用剩余 "+Math.max(0,Math.ceil((300000-now+data.trial.startedAt)/1000))+"秒":""}</small>
    {!data.trial && <button onClick={()=>setData(d=>({...d,trial:startTrial(d.trial,Date.now())}))}>开启一次5分钟试用</button>}
    {settings && <div className="companion-settings"><label>联系人<input value={data.name} onChange={e=>setData(d=>({...d,name:e.target.value}))}/></label><label>私人角色与剧情摘要<textarea value={data.profile} onChange={e=>setData(d=>({...d,profile:e.target.value}))}/></label><label>DeepSeek API Key（仅当前页面内存）<input type="password" autoComplete="off" value={secret} onChange={e=>setSecret(e.target.value)}/></label><label><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/>允许向 DeepSeek 发送角色资料和近期消息以生成回复</label><button onClick={exportData}>导出本地资料</button><label>导入本地资料<input type="file" accept=".json" onChange={async e=>{try{const f=e.target.files?.[0];if(!f)return;const v=JSON.parse(await f.text());if(typeof v.name!=="string"||typeof v.profile!=="string"||!Array.isArray(v.messages)||!v.messages.every((m:Message)=>["user","assistant"].includes(m.role)&&typeof m.content==="string"))throw Error("格式错误");setData(d=>({...d,name:v.name,profile:v.profile,messages:v.messages}));}catch{setError("导入失败");}}}/></label><button onClick={()=>{if(confirm("清除本地角色与聊天记录？"))setData(d=>({...empty,trial:d.trial}));}}>清除私人资料</button></div>}
    <div className="companion-messages">{data.messages.map((m,i)=><p key={i} className={m.role}>{m.content}</p>)}<div ref={bottom}/></div>
    {error && <small role="alert">{error}</small>}<form onSubmit={e=>{e.preventDefault();void send();}}><input value={draft} onChange={e=>setDraft(e.target.value)} disabled={!open||busy} placeholder="输入消息…"/><button disabled={!open||busy||!secret||!consent||!data.profile}>发送</button></form>
  </section>;
}
