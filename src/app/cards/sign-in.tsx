"use client";
import { useState, type FormEvent } from "react";
import type { Backend } from "@/data/backend";
import type { Lang } from "@/core/types";

export const PASSWORD_MIN = 10;
const T = {
  en: {
    in: "Sign in", up: "Create an account", forgot: "Forgot your password?", email: "Email", password: "Password", newPassword: "New password",
    hint: `At least ${PASSWORD_MIN} characters.`, toUp: "New here? Create an account", toIn: "Already have an account? Sign in", busy: "One moment",
    send: "Email me a link", sent: "If that address has an account, a link to set a new password is on its way. Look in spam too.",
    set: "Save the new password", isSet: "Your new password is saved. Sign in with it now.",
    keep: "We store your email and the card lines you save. Leave out names. You can delete everything at any time.",
    errors: {
      INVALID_EMAIL_OR_PASSWORD: "That email and password do not match. Try again, or ask for a new password.",
      USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "This email already has an account. Sign in instead.",
      INVALID_EMAIL: "That does not look like an email address. Check it and try again.",
      PASSWORD_TOO_SHORT: `Use at least ${PASSWORD_MIN} characters for the password.`,
      INVALID_TOKEN: "This link is old or already used. Ask for a new one.",
      busy: "Too many tries. Wait a minute, then try again.", other: "That did not go through. Check your connection and try again.",
    },
  },
  ar: {
    in: "ادخلي", up: "اعملي حساب", forgot: "نسيتي كلمة السر؟", email: "الإيميل", password: "كلمة السر", newPassword: "كلمة سر جديدة",
    hint: `${PASSWORD_MIN} حروف على الأقل.`, toUp: "أول مرة هنا؟ اعملي حساب", toIn: "عندك حساب؟ ادخلي", busy: "لحظة واحدة",
    send: "ابعتولي لينك", sent: "لو الإيميل ده له حساب، هيوصله لينك لكلمة سر جديدة. بصي في السبام كمان.",
    set: "احفظي كلمة السر الجديدة", isSet: "كلمة السر الجديدة اتحفظت. ادخلي بيها دلوقتي.",
    keep: "بنحفظ إيميلك وجمل الكروت اللي بتحفظيها. متكتبيش أسامي. تقدري تمسحي كل حاجة في أي وقت.",
    errors: {
      INVALID_EMAIL_OR_PASSWORD: "الإيميل وكلمة السر مش راكبين على بعض. جربي تاني، أو اطلبي كلمة سر جديدة.",
      USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "الإيميل ده له حساب. ادخلي بيه.",
      INVALID_EMAIL: "ده مش شكل إيميل. راجعيه وجربي تاني.",
      PASSWORD_TOO_SHORT: `كلمة السر لازم ${PASSWORD_MIN} حروف على الأقل.`,
      INVALID_TOKEN: "اللينك ده قديم أو اتستخدم قبل كده. اطلبي واحد جديد.",
      busy: "محاولات كتير. استني دقيقة وجربي تاني.", other: "ما تمتش. شوفي الاتصال وجربي تاني.",
    },
  },
} as const;
type Mode = "in" | "up" | "forgot" | "reset";

export function SignIn({ api, lang, resetToken, onDone }: { api: Backend; lang: Lang; resetToken: string | null; onDone: () => void }) {
  const t = T[lang];
  const [mode, setMode] = useState<Mode>(resetToken ? "reset" : "in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<keyof (typeof T)["en"]["errors"] | null>(null);
  const [note, setNote] = useState<"sent" | "isSet" | null>(null);

  const go = (m: Mode) => { setMode(m); setProblem(null); setNote(null); setPassword(""); };
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setProblem(null); setNote(null);
    const { error } = await (
      mode === "in" ? api.auth.signIn.email({ email, password })
      // The backend wants a name. We do not ask for one.
      : mode === "up" ? api.auth.signUp.email({ email, password, name: "Parent" })
      : mode === "forgot" ? api.auth.requestPasswordReset({ email, redirectTo: `${location.origin}/cards` })
      : api.auth.resetPassword({ token: resetToken ?? "", newPassword: password })
    ).catch(() => ({ error: { code: "other", status: 0 } }));
    setBusy(false);
    if (error) {
      const code = error.code ?? "";
      return setProblem(error.status === 429 ? "busy" : Object.hasOwn(t.errors, code) ? (code as keyof typeof t.errors) : "other");
    }
    if (mode === "in" || mode === "up") return onDone();
    if (mode === "reset") go("in");
    setNote(mode === "forgot" ? "sent" : "isSet");
  }
  const main = { in: t.in, up: t.up, forgot: t.send, reset: t.set }[mode];
  return (
    <form onSubmit={submit} className="sign">
      <h2>{{ in: t.in, up: t.up, forgot: t.forgot, reset: t.newPassword }[mode]}</h2>
      {mode !== "reset" && <label>{t.email}
        <input type="email" name="email" dir="ltr" autoComplete="username" required maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>}
      {mode !== "forgot" && <label>{mode === "reset" ? t.newPassword : t.password}
        <input type="password" name="password" dir="ltr" autoComplete={mode === "in" ? "current-password" : "new-password"} required
          minLength={mode === "in" ? undefined : PASSWORD_MIN} maxLength={128} value={password} onChange={(e) => setPassword(e.target.value)} />
        {mode !== "in" && <span>{t.hint}</span>}
      </label>}
      {mode === "up" && <p>{t.keep}</p>}
      <div role="status">{problem && <p className="problem">{t.errors[problem]}</p>}{note && <p>{t[note]}</p>}</div>
      <button className="main" disabled={busy}>{busy ? t.busy : main}</button>
      <div className="other">
        {mode !== "in" && <button type="button" className="quiet" onClick={() => go("in")}>{t.toIn}</button>}
        {mode === "in" && <button type="button" className="quiet" onClick={() => go("up")}>{t.toUp}</button>}
        {mode === "in" && <button type="button" className="quiet" onClick={() => go("forgot")}>{t.forgot}</button>}
      </div>
    </form>
  );
}
