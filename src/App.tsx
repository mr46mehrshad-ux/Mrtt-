import { type FormEvent, useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail,
  signInWithEmailAndPassword, signOut, type User
} from "firebase/auth";
import { addDoc, collection, onSnapshot, orderBy, query, serverTimestamp } from "firebase/firestore";
import { auth, db } from "./firebase";
import { Building2, Users, LogOut, Plus, LockKeyhole, Mail, KeyRound, Sparkles } from "lucide-react";

type Property = { id: string; title: string; address?: string; createdAt?: unknown };

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [properties, setProperties] = useState<Property[]>([]);
  const [title, setTitle] = useState("");
  const [address, setAddress] = useState("");

  useEffect(() => onAuthStateChanged(auth, (current) => {
    setUser(current); setReady(true);
  }), []);

  useEffect(() => {
    if (!user) { setProperties([]); return; }
    const q = query(collection(db, "users", user.uid, "properties"), orderBy("createdAt", "desc"));
    return onSnapshot(q, (snap) => {
      setProperties(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Property)));
    }, (error) => setMessage("خطای دریافت اطلاعات: " + error.message));
  }, [user]);

  async function handleAuth(e: FormEvent) {
    e.preventDefault(); setBusy(true); setMessage("");
    try {
      if (mode === "register") await createUserWithEmailAndPassword(auth, email.trim(), password);
      else await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "ورود ناموفق بود.");
    } finally { setBusy(false); }
  }

  async function resetPassword() {
    if (!email.trim()) { setMessage("ابتدا ایمیل خود را وارد کنید."); return; }
    try { await sendPasswordResetEmail(auth, email.trim()); setMessage("لینک بازیابی رمز به ایمیل شما ارسال شد."); }
    catch (err) { setMessage(err instanceof Error ? err.message : "ارسال لینک ناموفق بود."); }
  }

  async function addProperty(e: FormEvent) {
    e.preventDefault();
    if (!user || !title.trim()) return;
    try {
      await addDoc(collection(db, "users", user.uid, "properties"), {
        title: title.trim(), address: address.trim(), createdAt: serverTimestamp()
      });
      setTitle(""); setAddress(""); setMessage("ملک با موفقیت ذخیره شد.");
    } catch (err) { setMessage(err instanceof Error ? err.message : "ذخیره ملک ناموفق بود."); }
  }

  if (!ready) return <main className="loading">در حال بررسی وضعیت ورود…</main>;

  if (!user) return <main className="auth-shell">
    <section className="auth-card">
      <div className="brand-mark"><Building2 size={28} /></div>
      <p className="eyebrow">REAL ESTATE MANAGEMENT</p>
      <h1>داداش مهرداد</h1>
      <p className="muted">سامانه هوشمند مدیریت املاک</p>
      <div className="tabs">
        <button className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>ورود</button>
        <button className={mode === "register" ? "active" : ""} onClick={() => setMode("register")}>ساخت حساب</button>
      </div>
      <form onSubmit={handleAuth}>
        <label><Mail size={17}/> ایمیل</label>
        <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="name@example.com" />
        <label><KeyRound size={17}/> رمز عبور</label>
        <input type="password" minLength={6} required value={password} onChange={e => setPassword(e.target.value)} placeholder="حداقل ۶ کاراکتر" />
        <button className="primary full" disabled={busy}>{busy ? "لطفاً صبر کنید…" : mode === "login" ? "ورود به حساب" : "ایجاد حساب"}</button>
      </form>
      {mode === "login" && <button className="link-button" onClick={resetPassword}>رمز عبور را فراموش کرده‌اید؟</button>}
      {message && <p className="notice">{message}</p>}
      <p className="security"><LockKeyhole size={14}/> ورود امن با Firebase Authentication</p>
    </section>
  </main>;

  return <main className="app-shell">
    <header className="topbar">
      <div className="brand"><span className="brand-mark small"><Building2 size={20}/></span><div><b>داداش مهرداد</b><small>مدیریت هوشمند املاک</small></div></div>
      <div className="user-area"><span>{user.email}</span><button className="icon-button" title="خروج از حساب" onClick={() => signOut(auth)}><LogOut size={18}/></button></div>
    </header>
    <section className="welcome">
      <div><p className="eyebrow">WORKSPACE</p><h1>خوش آمدی 👋</h1><p className="muted">اطلاعات این فضای کاری در Firebase ذخیره می‌شود.</p></div>
      <div className="status"><span className="dot"/> حساب متصل است</div>
    </section>
    <section className="stats">
      <article className="stat"><Building2/><span>فایل‌های ثبت‌شده</span><strong>{properties.length}</strong></article>
      <article className="stat"><Users/><span>حساب کاربری</span><strong>۱</strong></article>
      <article className="stat"><Sparkles/><span>دستیار هوشمند</span><strong>در مرحله اتصال</strong></article>
    </section>
    <section className="panel">
      <div className="panel-heading"><div><h2>ثبت فایل ملک</h2><p className="muted">نمونه اولیه ذخیره و بازیابی اطلاعات از Firestore</p></div></div>
      <form className="property-form" onSubmit={addProperty}>
        <input value={title} onChange={e => setTitle(e.target.value)} placeholder="عنوان ملک؛ مثلاً آپارتمان ۱۲۰ متری" required />
        <input value={address} onChange={e => setAddress(e.target.value)} placeholder="آدرس یا محله" />
        <button className="primary"><Plus size={17}/> ذخیره ملک</button>
      </form>
      {message && <p className="notice">{message}</p>}
      <div className="property-list">
        {properties.length === 0 ? <div className="empty">هنوز ملکی ثبت نشده است.</div> : properties.map(p =>
          <article className="property-row" key={p.id}><div className="property-icon"><Building2/></div><div><b>{p.title}</b><small>{p.address || "آدرس ثبت نشده"}</small></div></article>
        )}
      </div>
    </section>
    <footer>نسخه اولیه اتصال Firebase · امکانات کامل املاک و دستیار هوشمند در مراحل بعدی اضافه می‌شوند.</footer>
  </main>;
}