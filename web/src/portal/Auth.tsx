import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { useTurnstileKey } from '../turnstile';
import { post, setToken, errText, ApiError } from './api';
import { PASSWORD_MIN, PASSWORD_MAX } from '../../../shared/billing';

// Widget Turnstile per formulir. Server memeriksa "action" (register/recover/resend); login meneruskan token ke Supabase (tanpa action).
function useCaptcha(action?: string) {
  const { key, state } = useTurnstileKey();
  const box = useRef<HTMLDivElement>(null), wid = useRef<string>();
  const [blocked, setBlocked] = useState(false);
  useEffect(() => {
    if (state !== 'ready') return;
    let tries = 0;
    const id = setInterval(() => {
      if (window.turnstile && box.current && !wid.current) { wid.current = window.turnstile.render(box.current, { sitekey: key, theme: 'light', ...(action ? { action } : {}) }); clearInterval(id); }
      else if (++tries > 75) { clearInterval(id); setBlocked(true); }
    }, 200);
    return () => { clearInterval(id); wid.current = undefined; };
  }, [key, state, action]);
  return { box, missing: state === 'missing', blocked, token: () => window.turnstile?.getResponse(wid.current) || '', reset: () => window.turnstile?.reset(wid.current) };
}
const capNote = (c: { missing: boolean; blocked: boolean }) => c.missing ? 'Verifikasi keamanan belum aktif di situs ini. Silakan hubungi kami lewat email.'
  : c.blocked ? 'Verifikasi keamanan tidak dapat dimuat. Nonaktifkan pemblokir iklan untuk situs ini atau hubungi kami.' : '';

const Card = ({ title, sub, children }: { title: string; sub?: string; children: ReactNode }) => (
  <div className="pt-auth"><h1>{title}</h1>{sub && <p className="pt-sub">{sub}</p>}{children}</div>
);
type Nav = { go: (p: string) => void };
const A = ({ to, go, children }: { to: string; go: (p: string) => void; children: ReactNode }) => <a href={to} onClick={e => { e.preventDefault(); go(to); }}>{children}</a>;

export function Login({ go, onAuthed }: Nav & { onAuthed: () => void }) {
  const [email, setEmail] = useState(''), [pw, setPw] = useState(''), [err, setErr] = useState(''), [code, setCode] = useState(''), [busy, setBusy] = useState(false);
  const cap = useCaptcha();
  async function submit(e: FormEvent) {
    e.preventDefault(); setErr(''); setCode('');
    const captcha = cap.token();
    if (!cap.missing && !captcha) return setErr('Selesaikan verifikasi keamanan dulu.');
    setBusy(true);
    try { const d = await post<{ access_token: string }>('login', { email, password: pw, captcha }, false); setToken(d.access_token); onAuthed(); }
    catch (e2) { setCode(e2 instanceof ApiError ? e2.code : ''); setErr(errText(e2)); setPw(''); cap.reset(); }
    finally { setBusy(false); }
  }
  return (
    <Card title="Masuk ke Portal" sub="Kelola paket, pesanan, tagihan, dan pemakaian layanan Anda.">
      <form onSubmit={submit} noValidate>
        <label>Email<input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="username" required /></label>
        <label>Kata sandi<input type="password" value={pw} onChange={e => setPw(e.target.value)} autoComplete="current-password" required /></label>
        <div ref={cap.box} />
        <button className="btn btn-blue" disabled={busy}>{busy ? 'Memproses…' : 'Masuk'}</button>
        {(err || capNote(cap)) && <p className="pt-err" role="alert">{err || capNote(cap)}</p>}
        {code === 'not_verified' && <p className="pt-sm"><A to="/portal/kirim-ulang" go={go}>Kirim ulang email verifikasi</A></p>}
      </form>
      <p className="pt-sm"><A to="/portal/lupa" go={go}>Lupa kata sandi?</A> · Belum punya akun? <A to="/portal/register" go={go}>Daftar</A></p>
    </Card>
  );
}

export function Register({ go }: Nav) {
  const [f, setF] = useState({ name: '', email: '', whatsapp: '', pw: '', pw2: '', terms: false, website: '' });
  const [err, setErr] = useState(''), [busy, setBusy] = useState(false), [done, setDone] = useState(false);
  const cap = useCaptcha('register');
  const set = (k: string, v: unknown) => setF(p => ({ ...p, [k]: v }));
  async function submit(e: FormEvent) {
    e.preventDefault(); setErr('');
    if (!f.name.trim() || !/^\S+@\S+\.\S+$/.test(f.email)) return setErr('Isi nama dan email yang valid.');
    if (f.pw.length < PASSWORD_MIN || f.pw.length > PASSWORD_MAX) return setErr(`Kata sandi ${PASSWORD_MIN}–${PASSWORD_MAX} karakter.`);
    if (f.pw !== f.pw2) return setErr('Konfirmasi kata sandi tidak sama.');
    if (!f.terms) return setErr('Setujui ketentuan layanan untuk melanjutkan.');
    const captcha = cap.token(); if (!captcha) return setErr('Selesaikan verifikasi keamanan dulu.');
    setBusy(true);
    try { await post('register', { name: f.name, email: f.email, whatsapp: f.whatsapp, password: f.pw, terms: true, website: f.website, 'cf-turnstile-response': captcha }, false); setDone(true); }
    catch (e2) { setErr(errText(e2)); cap.reset(); }
    finally { setBusy(false); }
  }
  if (done) return <Card title="Cek email Anda" sub={`Jika pendaftaran dapat diproses, kami mengirim tautan verifikasi ke ${f.email}. Buka tautan itu untuk mengaktifkan akun, lalu masuk.`}><p className="pt-sm"><A to="/portal/login" go={go}>Ke halaman masuk</A> · <A to="/portal/kirim-ulang" go={go}>Belum menerima email?</A></p></Card>;
  return (
    <Card title="Daftar Akun Pelanggan" sub="Akun ini khusus portal pelanggan, terpisah dari panel administrator.">
      <form onSubmit={submit} noValidate>
        <label>Nama<input value={f.name} maxLength={120} onChange={e => set('name', e.target.value)} autoComplete="name" required /></label>
        <label>Email<input type="email" value={f.email} maxLength={150} onChange={e => set('email', e.target.value)} autoComplete="email" required /></label>
        <label>WhatsApp (opsional)<input value={f.whatsapp} maxLength={20} inputMode="tel" onChange={e => set('whatsapp', e.target.value)} autoComplete="tel" /></label>
        <label>Kata sandi<input type="password" value={f.pw} maxLength={PASSWORD_MAX} onChange={e => set('pw', e.target.value)} autoComplete="new-password" required /><small>Minimal {PASSWORD_MIN} karakter.</small></label>
        <label>Ulangi kata sandi<input type="password" value={f.pw2} maxLength={PASSWORD_MAX} onChange={e => set('pw2', e.target.value)} autoComplete="new-password" required /></label>
        <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website} onChange={e => set('website', e.target.value)} />
        <label className="pt-chk"><input type="checkbox" checked={f.terms} onChange={e => set('terms', e.target.checked)} /><span>Saya menyetujui <a href="/layanan/ketentuan" target="_blank" rel="noopener">ketentuan kerja sama</a>.</span></label>
        <div ref={cap.box} />
        <button className="btn btn-blue" disabled={busy || cap.missing}>{busy ? 'Memproses…' : 'Daftar'}</button>
        {(err || capNote(cap)) && <p className="pt-err" role="alert">{err || capNote(cap)}</p>}
      </form>
      <p className="pt-sm">Sudah punya akun? <A to="/portal/login" go={go}>Masuk</A></p>
    </Card>
  );
}

// Formulir satu isian (email + Turnstile) untuk "lupa kata sandi" dan "kirim ulang verifikasi".
function EmailForm({ go, action, title, sub, ok }: Nav & { action: 'recover' | 'resend'; title: string; sub: string; ok: string }) {
  const [email, setEmail] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false), [done, setDone] = useState(false);
  const cap = useCaptcha(action);
  async function submit(e: FormEvent) {
    e.preventDefault(); setErr('');
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr('Isi email yang valid.');
    const captcha = cap.token(); if (!captcha) return setErr('Selesaikan verifikasi keamanan dulu.');
    setBusy(true);
    try { await post(action, { email, 'cf-turnstile-response': captcha }, false); setDone(true); }
    catch (e2) { setErr(errText(e2)); cap.reset(); }
    finally { setBusy(false); }
  }
  return (
    <Card title={title} sub={done ? ok : sub}>
      {!done && <form onSubmit={submit} noValidate>
        <label>Email<input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" required /></label>
        <div ref={cap.box} />
        <button className="btn btn-blue" disabled={busy || cap.missing}>{busy ? 'Memproses…' : 'Kirim'}</button>
        {(err || capNote(cap)) && <p className="pt-err" role="alert">{err || capNote(cap)}</p>}
      </form>}
      <p className="pt-sm"><A to="/portal/login" go={go}>Kembali ke halaman masuk</A></p>
    </Card>
  );
}
export const Forgot = (p: Nav) => <EmailForm {...p} action="recover" title="Lupa kata sandi" sub="Masukkan email akun Anda. Kami kirim tautan untuk mengatur ulang kata sandi." ok="Jika email terdaftar, tautan atur ulang sudah dikirim. Periksa kotak masuk dan folder spam." />;
export const Resend = (p: Nav) => <EmailForm {...p} action="resend" title="Kirim ulang verifikasi" sub="Masukkan email yang Anda daftarkan. Kami kirim tautan verifikasi baru bila akun belum aktif." ok="Jika akun belum terverifikasi, tautan baru sudah dikirim. Periksa kotak masuk dan folder spam." />;

// Tautan verifikasi dari email: /portal/verify?t=signup|magiclink&h=<token_hash>. Token sekali pakai, jadi dikunci agar tidak dikirim dua kali.
export function Verify({ go }: Nav) {
  const [st, setSt] = useState<'busy' | 'ok' | 'err'>('busy'), ran = useRef(false);
  useEffect(() => {
    if (ran.current) return; ran.current = true;
    const q = new URLSearchParams(location.search), type = q.get('t') || 'signup', h = q.get('h') || '';
    history.replaceState(null, '', '/portal/verify'); // hapus token dari address bar
    if (!h) { setSt('err'); return; }
    post('verify', { type, token_hash: h }, false).then(() => setSt('ok')).catch(() => setSt('err'));
  }, []);
  return (
    <Card title={st === 'busy' ? 'Memverifikasi…' : st === 'ok' ? 'Email terverifikasi' : 'Verifikasi gagal'}
      sub={st === 'ok' ? 'Akun Anda aktif. Silakan masuk.' : st === 'err' ? 'Tautan tidak valid atau sudah kedaluwarsa.' : 'Mohon tunggu sebentar.'}>
      {st === 'ok' && <p><A to="/portal/login" go={go}>Masuk ke portal →</A></p>}
      {st === 'err' && <p className="pt-sm"><A to="/portal/kirim-ulang" go={go}>Kirim ulang email verifikasi</A></p>}
    </Card>
  );
}

export function Reset({ go }: Nav) {
  const [hash] = useState(() => new URLSearchParams(location.search).get('h') || '');
  const [pw, setPw] = useState(''), [pw2, setPw2] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false), [done, setDone] = useState(false);
  useEffect(() => { history.replaceState(null, '', '/portal/reset'); }, []);
  async function submit(e: FormEvent) {
    e.preventDefault(); setErr('');
    if (pw.length < PASSWORD_MIN || pw.length > PASSWORD_MAX) return setErr(`Kata sandi ${PASSWORD_MIN}–${PASSWORD_MAX} karakter.`);
    if (pw !== pw2) return setErr('Konfirmasi kata sandi tidak sama.');
    setBusy(true);
    try { await post('reset', { token_hash: hash, password: pw }, false); setDone(true); }
    catch (e2) { setErr(errText(e2)); } finally { setBusy(false); }
  }
  if (!hash) return <Card title="Tautan tidak valid" sub="Minta tautan atur ulang baru."><p><A to="/portal/lupa" go={go}>Lupa kata sandi</A></p></Card>;
  if (done) return <Card title="Kata sandi diperbarui" sub="Semua sesi lama dikeluarkan. Silakan masuk dengan kata sandi baru."><p><A to="/portal/login" go={go}>Masuk →</A></p></Card>;
  return (
    <Card title="Atur kata sandi baru">
      <form onSubmit={submit} noValidate>
        <label>Kata sandi baru<input type="password" value={pw} maxLength={PASSWORD_MAX} onChange={e => setPw(e.target.value)} autoComplete="new-password" required /><small>Minimal {PASSWORD_MIN} karakter.</small></label>
        <label>Ulangi kata sandi<input type="password" value={pw2} maxLength={PASSWORD_MAX} onChange={e => setPw2(e.target.value)} autoComplete="new-password" required /></label>
        <button className="btn btn-blue" disabled={busy}>{busy ? 'Memproses…' : 'Simpan'}</button>
        {err && <p className="pt-err" role="alert">{err}</p>}
      </form>
    </Card>
  );
}
