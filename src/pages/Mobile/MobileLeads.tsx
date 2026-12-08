// Minimal phone layout: six leads, tap Call -> asks for a number (once) -> calls from the app's web phone.
import { useEffect, useState } from 'react';
import { agent, fetchB2B, type MakeRow } from '../../data/b2b';
import { useCall } from '../../context/CallContext';
import { normalizePhone } from '../../services/phoneCall';
import { readNumbers, saveNumber } from '../../data/leadNumbers';
import './Mobile.css';


export default function MobileLeads() {
  const { startCall } = useCall();
  const [rows, setRows] = useState<MakeRow[] | null>(null);
  const [nums, setNums] = useState<Record<string, string>>(readNumbers);
  const [ask, setAsk] = useState<MakeRow | null>(null);
  const [val, setVal] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => { fetchB2B().then((d) => setRows(d.make.slice(0, 6))).catch(() => setRows([])); }, []);

  const numFor = (r: MakeRow) => r.ph || nums[r.n] || '';
  const dial = (r: MakeRow, n: string) => startCall(r.n, n);
  const onCall = (r: MakeRow) => { const n = numFor(r); if (n && normalizePhone(n)) dial(r, n); else { setVal(''); setErr(''); setAsk(r); } };
  const submit = () => {
    const n = normalizePhone(val);
    if (!ask || !n) { setErr('Enter a valid number with country code, like +91XXXXXXXXXX'); return; }
    const next = { ...nums, [ask.n]: n }; setNums(next); saveNumber(ask.n, n);
    const r = ask; setAsk(null); dial(r, n);
  };

  return (
    <div className="mob">
      <header className="mob__top"><div><small>{agent.company}</small><b>Leads to call</b></div><span className="mob__av">{agent.short.split(' ').map((w) => w[0]).join('')}</span></header>
      {!rows && <p className="mob__muted">Loading…</p>}
      {rows && !rows.length && <p className="mob__muted">No leads right now.</p>}
      <ul className="mob__list">
        {rows?.map((r) => (
          <li key={r.n} className="mob__lead">
            <span className="mob__sc">{r.sc}</span>
            <div className="mob__txt"><b>{r.n}</b><span>{r.why}</span><small>📞 {numFor(r) || 'NA'}</small></div>
            <button className="mob__call" onClick={() => onCall(r)} aria-label={`Call ${r.n}`}><i className="ti ti-phone" /></button>
          </li>
        ))}
      </ul>
      {ask && (
        <div className="mob__sheet" role="dialog" aria-label="Enter number" onClick={() => setAsk(null)}>
          <div className="mob__card" onClick={(e) => e.stopPropagation()}>
            <b>Call {ask.n}</b>
            <p>Type their phone number. We will remember it for next time.</p>
            <input autoFocus type="tel" inputMode="tel" placeholder="+91 98XXXXXXXX" value={val} onChange={(e) => { setVal(e.target.value); setErr(''); }} onKeyDown={(e) => e.key === 'Enter' && submit()} />
            {err && <em>{err}</em>}
            <div className="mob__row"><button className="mob__ghost" onClick={() => setAsk(null)}>Cancel</button><button className="mob__go" onClick={submit}>Call now</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
