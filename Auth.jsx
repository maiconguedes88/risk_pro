import { useState } from "react";
import {
  createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail,
  updateProfile, setPersistence, browserLocalPersistence, browserSessionPersistence,
  signInWithPopup, GoogleAuthProvider, GithubAuthProvider, OAuthProvider,
} from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "./firebase";

const ERRORS = {
  "auth/email-already-in-use": "Este e-mail já tem uma conta. Use Entrar.",
  "auth/invalid-email": "E-mail inválido.",
  "auth/weak-password": "A senha precisa ter ao menos 6 caracteres.",
  "auth/invalid-credential": "E-mail ou senha incorretos.",
  "auth/user-not-found": "Não encontramos uma conta com este e-mail.",
  "auth/wrong-password": "E-mail ou senha incorretos.",
  "auth/too-many-requests": "Muitas tentativas. Aguarde um pouco e tente de novo.",
  "auth/network-request-failed": "Sem conexão. Verifique sua internet.",
  "auth/operation-not-allowed": "Este método de login ainda não foi ativado no Firebase.",
  "auth/popup-closed-by-user": "Login cancelado.",
};

const SOCIAL = [
  { name: "Google", label: "G", make: () => new GoogleAuthProvider() },
  { name: "GitHub", label: "GH", make: () => new GithubAuthProvider() },
  { name: "Microsoft", label: "M", make: () => new OAuthProvider("microsoft.com") },
];

const TEXT = {
  login: ["Bem-vindo de volta", "Entre na sua conta"],
  signup: ["Criar conta", "Preencha seus dados para começar"],
  reset: ["Recuperar senha", "Enviaremos um link para o seu e-mail"],
};

const Icon = ({ d }) => (
  <svg className="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d.map((p, i) => <path key={i} d={p} />)}
  </svg>
);
const ICONS = {
  mail: ["M4 6h16v12H4z", "M4 7l8 6 8-6"],
  lock: ["M6 11h12v9H6z", "M8 11V8a4 4 0 0 1 8 0v3"],
  user: ["M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", "M4 20c0-4 4-6 8-6s8 2 8 6"],
  eye: ["M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z", "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"],
  eyeOff: ["M3 3l18 18", "M10.6 6.2A9.7 9.7 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3.2 3.9", "M6.2 7.6A17 17 0 0 0 2 12s4 7 10 7a9.6 9.6 0 0 0 4-.9"],
};

export default function Auth({ onProfile }) {
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [msg, setMsg] = useState({ text: "", ok: false });
  const [busy, setBusy] = useState(false);

  const go = (m) => { setMode(m); setMsg({ text: "", ok: false }); };

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setMsg({ text: "", ok: false });
    try {
      if (mode === "login") {
        await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
        await signInWithEmailAndPassword(auth, email.trim(), password);
      } else if (mode === "signup") {
        await setPersistence(auth, browserLocalPersistence);
        const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await updateProfile(user, { displayName: username.trim() });
        await setDoc(doc(db, "users", user.uid), { username: username.trim(), email: user.email, createdAt: serverTimestamp() });
        onProfile();
      } else {
        await sendPasswordResetEmail(auth, email.trim());
        setMsg({ text: "Se o e-mail estiver cadastrado, você receberá o link em instantes.", ok: true });
      }
    } catch (err) {
      setMsg({ text: ERRORS[err.code] || "Algo deu errado. Tente novamente.", ok: false });
    }
    setBusy(false);
  }

  async function social(provider) {
    setMsg({ text: "", ok: false });
    try {
      await setPersistence(auth, browserLocalPersistence);
      const { user } = await signInWithPopup(auth, provider.make());
      await setDoc(doc(db, "users", user.uid), { username: user.displayName || "", email: user.email, createdAt: serverTimestamp() }, { merge: true });
    } catch (err) {
      setMsg({ text: ERRORS[err.code] || "Não foi possível entrar com " + provider.name + ".", ok: false });
    }
  }

  return (
    <main className="auth">
      <section className="card">
        <div className="logo" aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M12 3l8 5v8l-8 5-8-5V8z" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" /><path d="M12 8l4 2.5v3L12 16l-4-2.5v-3z" fill="#22c7e8" /></svg>
        </div>
        <p className="brand">LISTAS</p>
        <h1>{TEXT[mode][0]}</h1>
        <p className="sub">{TEXT[mode][1]}</p>

        <form onSubmit={submit}>
          {mode === "signup" && (
            <label>Nome de usuário
              <span className="field"><Icon d={ICONS.user} />
                <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="seunome" minLength={3} maxLength={30} autoComplete="nickname" required />
              </span>
            </label>
          )}

          <label>E-mail
            <span className="field"><Icon d={ICONS.mail} />
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@email.com" autoComplete="username" required />
            </span>
          </label>

          {mode !== "reset" && (
            <label>Senha
              <span className="field"><Icon d={ICONS.lock} />
                <input type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" minLength={6}
                  autoComplete={mode === "login" ? "current-password" : "new-password"} required />
                <button type="button" className="eye" onClick={() => setShow(!show)} aria-label={show ? "Ocultar senha" : "Mostrar senha"}>
                  <Icon d={show ? ICONS.eyeOff : ICONS.eye} />
                </button>
              </span>
            </label>
          )}

          {mode === "login" && (
            <div className="row">
              <label className="check"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Manter conectado</label>
              <button type="button" className="link" onClick={() => go("reset")}>Esqueceu a senha?</button>
            </div>
          )}

          <button className="cta" disabled={busy}>
            {mode === "login" ? "Entrar" : mode === "signup" ? "Criar conta" : "Enviar link"}
            <span aria-hidden="true">→</span>
          </button>
        </form>

        <p className={"msg" + (msg.ok ? " ok" : "")} role="alert">{msg.text}</p>

        {mode === "login" && (
          <>
            <p className="divider"><span>ou continue com</span></p>
            <div className="social">
              {SOCIAL.map((p) => (
                <button key={p.name} type="button" onClick={() => social(p)} aria-label={"Entrar com " + p.name}>{p.label}</button>
              ))}
            </div>
          </>
        )}

        <p className="foot">
          {mode === "login" ? <>Novo por aqui? <button className="link" onClick={() => go("signup")}>Criar conta</button></>
            : mode === "signup" ? <>Já tem conta? <button className="link" onClick={() => go("login")}>Entrar</button></>
            : <>Lembrou a senha? <button className="link" onClick={() => go("login")}>Entrar</button></>}
        </p>
      </section>
    </main>
  );
}
