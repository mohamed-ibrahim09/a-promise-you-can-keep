"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Backend } from "@/data/backend";
import { PASSWORD_MIN } from "@/core/limits";
import type { Lang } from "@/core/types";
import { signIn } from "@/texts";
import type { Same } from "@/texts/shape";
import { useTexts } from "../../lang";

const OURS = {
  en: {
    in: "Sign in", up: "Create an account", forgot: "Forgot your password?", email: "Email", password: "Password", newPassword: "New password",
    hint: `At least ${PASSWORD_MIN} characters.`, toUp: "New here? Create an account", toIn: "Already have an account? Sign in", busy: "One moment",
    send: "Email me a link", sent: "If that address has an account, a link to set a new password is on its way. Look in spam too.",
    set: "Save the new password", isSet: "Your new password is saved. Sign in with it now.",
    keep: "We store your email, the card lines you save, guests' answers and the medicine times you record. Leave out names. You can delete everything at any time.",
    errors: {
      noEmail: "Type your email.", noPassword: "Type your password.",
      INVALID_EMAIL_OR_PASSWORD: "The email or password is not right. Try again, or ask for a new password.",
      USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "This email already has an account. Sign in instead.",
      INVALID_EMAIL: "That does not look like an email address. Check it and try again.",
      PASSWORD_TOO_SHORT: `Use at least ${PASSWORD_MIN} characters for the password.`,
      INVALID_TOKEN: "This link is old or already used. Ask for a new one.",
      busy: "Too many tries. Wait a minute, then try again.", other: "That did not go through. Check your connection and try again.",
    },
  },
  ar: {
    in: "تسجيل الدخول", up: "حساب جديد", forgot: "{نسيتي|نسيت} كلمة السر؟", email: "الإيميل", password: "كلمة السر", newPassword: "كلمة سر جديدة",
    hint: `${PASSWORD_MIN} حروف على الأقل.`, toUp: "أول مرة هنا؟ حساب جديد", toIn: "عندك حساب؟ تسجيل الدخول", busy: "لحظة واحدة",
    send: "ابعتولي لينك", sent: "لو الإيميل ده له حساب، هيوصله لينك لكلمة سر جديدة. {بصي|بص} في السبام كمان.",
    set: "{احفظي|احفظ} كلمة السر الجديدة", isSet: "كلمة السر الجديدة اتحفظت. {ادخلي|ادخل} بيها دلوقتي.",
    keep: "بنحفظ إيميلك وجمل الكروت وردود الضيوف ومواعيد الدوا اللي {بتسجليها|بتسجلها}. بلاش أسامي. {تقدري تمسحي|تقدر تمسح} كل حاجة في أي وقت.",
    errors: {
      noEmail: "{اكتبي|اكتب} الإيميل.", noPassword: "{اكتبي|اكتب} كلمة السر.",
      INVALID_EMAIL_OR_PASSWORD: "الإيميل أو كلمة السر مش صح. {جربي|جرب} تاني، أو {اطلبي|اطلب} كلمة سر جديدة.",
      USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "الإيميل ده له حساب. {ادخلي|ادخل} بيه.",
      INVALID_EMAIL: "ده مش شكل إيميل. {راجعيه|راجعه} {وجربي|وجرب} تاني.",
      PASSWORD_TOO_SHORT: `كلمة السر لازم ${PASSWORD_MIN} حروف على الأقل.`,
      INVALID_TOKEN: "اللينك ده قديم أو اتستخدم قبل كده. {اطلبي|اطلب} واحد جديد.",
      busy: "محاولات كتير. {استني|استنى} دقيقة {وجربي|وجرب} تاني.", other: "حصلت مشكلة. {اتأكدي|اتأكد} من النت {وجربي|وجرب} تاني.",
    },
  },
} as const;
export type SignInTexts = Same<(typeof OURS)["en"]>;
const T: Readonly<Record<Lang, SignInTexts>> = { ...OURS, ...signIn };
type Mode = "in" | "up" | "forgot" | "reset";

export function SignIn({ api, resetToken, isNew, onDone }: { api: Backend; resetToken: string | null; isNew: boolean; onDone: () => void }) {
  const t = useTexts(T);
  const [mode, setMode] = useState<Mode>(resetToken ? "reset" : isNew ? "up" : "in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<keyof SignInTexts["errors"] | null>(null);
  const [note, setNote] = useState<"sent" | "isSet" | null>(null);

  const form = useRef<HTMLFormElement>(null), title = useRef<HTMLHeadingElement>(null);
  // The password stays when switching between "sign in" and "create an account": people often start on the wrong one.
  const go = (m: Mode) => { setMode(m); setProblem(null); setNote(null); if (m === "reset" || mode === "reset") setPassword(""); setTimeout(() => title.current?.focus()); };
  const bad = problem === null ? null : ["INVALID_EMAIL", "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL", "noEmail"].includes(problem) ? "email" : ["PASSWORD_TOO_SHORT", "INVALID_EMAIL_OR_PASSWORD", "noPassword"].includes(problem) ? "password" : null;
  useEffect(() => { if (bad) form.current?.querySelector<HTMLInputElement>(`[name=${bad}]`)?.focus(); }, [problem, bad]);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    // Our own messages: the browser's come in the browser's language, not the page's.
    if (mode !== "reset" && !/^[^@\s]+@[^@\s]+$/.test(email.trim())) return setProblem(email.trim() ? "INVALID_EMAIL" : "noEmail");
    if (mode !== "forgot" && !password) return setProblem("noPassword");
    if ((mode === "up" || mode === "reset") && password.length < PASSWORD_MIN) return setProblem("PASSWORD_TOO_SHORT");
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
    <form ref={form} onSubmit={submit} className="sign" noValidate>
      <h2 ref={title} tabIndex={-1}>{{ in: t.in, up: t.up, forgot: t.forgot, reset: t.newPassword }[mode]}</h2>
      {mode !== "reset" && <label>{t.email}
        <input type="email" name="email" dir="ltr" autoComplete="username" aria-invalid={bad === "email"} aria-describedby="sign-problem" maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>}
      {mode !== "forgot" && <label>{mode === "reset" ? t.newPassword : t.password}
        <input type="password" name="password" dir="ltr" autoComplete={mode === "in" ? "current-password" : "new-password"} aria-invalid={bad === "password"} aria-describedby="sign-problem" maxLength={128} value={password} onChange={(e) => setPassword(e.target.value)} />
        {mode !== "in" && <span>{t.hint}</span>}
      </label>}
      {mode === "up" && <p>{t.keep}</p>}
      <div role="status" id="sign-problem">{problem && <p className="problem">{t.errors[problem]}</p>}{note && <p>{t[note]}</p>}</div>
      <button className="main" aria-disabled={busy}>{busy ? t.busy : main}</button>
      <div className="other">
        {mode !== "in" && <button type="button" className="quiet" onClick={() => go("in")}>{t.toIn}</button>}
        {mode === "in" && <button type="button" className="quiet" onClick={() => go("up")}>{t.toUp}</button>}
        {mode === "in" && <button type="button" className="quiet" onClick={() => go("forgot")}>{t.forgot}</button>}
      </div>
    </form>
  );
}
