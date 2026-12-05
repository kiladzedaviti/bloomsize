"use client";
import { useEffect, useState } from "react";
import { Check, Close, Lock } from "./Icons";
import usePresence from "./usePresence";
import { PLANS, PROGRAMS } from "../lib/data";

export default function Checkout({ open, planId, programId, onClose }) {
  const { mounted, shown } = usePresence(open, 380);
  // Keep the last real choice on screen while the modal fades out.
  const [lastId, setLastId] = useState(planId || "food");
  const [lastProg, setLastProg] = useState(programId);
  useEffect(() => { if (planId) setLastId(planId); }, [planId]);
  useEffect(() => { setLastProg(programId); }, [programId]);

  const plan = PLANS.find((p) => p.id === (planId || lastId)) || PLANS[0];
  const prog = PROGRAMS.find((p) => p.id === (programId || lastProg)) || null;
  const pk = (field) => `plan:${plan.id}:${field}`;
  const [email, setEmail] = useState("");
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const [agree, setAgree] = useState(false);

  useEffect(() => {
    if (!open) return;
    setEmail(""); setErr({}); setBusy(false); setAgree(false);
    const k = (e) => e.key === "Escape" && onClose();
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", k);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", k); };
  }, [open, onClose]);

  // Flitt's own page collects the card: we only pass the choice and the email.
  const pay = async () => {
    setBusy(true);
    try {
      const r = await fetch("/api/pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId: plan.id, programId: plan.id === "food" ? prog?.id || null : null, email }),
      });
      const j = await r.json();
      if (j.url) { window.location.href = j.url; return; }
      setErr({ form: "გადახდის სისტემა დროებით მიუწვდომელია. სცადე ცოტა ხანში." });
    } catch {
      setErr({ form: "კავშირი ვერ დამყარდა. გადაამოწმე ინტერნეტი და სცადე თავიდან." });
    }
    setBusy(false);
  };

  const submit = (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) { setErr({ email: "შეიყვანე სწორი ელფოსტა" }); return; }
    if (!agree) { setErr({ agree: "შეკვეთის გასაფორმებლად საჭიროა წესების მიღება" }); return; }
    setErr({});
    pay();
  };

  // Explicitly agreed before the button: Flitt's Annex 2 and Georgian consumer
  // law both require the buyer to see and accept the terms before paying.
  const termsRow = (
    <div className="terms-row">
      <label className="terms-check">
        <input
          type="checkbox"
          checked={agree}
          onChange={(e) => { setAgree(e.target.checked); if (e.target.checked) setErr((s) => ({ ...s, agree: null })); }}
          aria-invalid={!!err.agree}
        />
        <span className="terms-box" aria-hidden="true"><Check /></span>
        <span>
          ვეთანხმები <a href="/terms" target="_blank" rel="noreferrer">მომსახურების პირობებს</a>,{" "}
          <a href="/privacy" target="_blank" rel="noreferrer">კონფიდენციალურობის პოლიტიკას</a> და{" "}
          <a href="/refund" target="_blank" rel="noreferrer">გაუქმების პირობებს</a>. ვეთანხმები დაუყოვნებლივ მიწოდებას და ვადასტურებ, რომ PDF ფაილის მიღების შემდეგ ხელშეკრულებაზე უარის თქმის უფლებას ვკარგავ.
        </span>
      </label>
      <p className="terms-auto">
        ერთჯერადი გადახდა — თანხა ავტომატურად ხელახლა არ ჩამოგეჭრება. შეკვეთაზე უარის თქმა შესაძლებელია 14 დღის განმავლობაში (გამონაკლისების გარდა), იხ. გაუქმების პირობები.
      </p>
      {err.agree && <span className="err" role="alert">{err.agree}</span>}
    </div>
  );

  if (!mounted) return null;
  return (
    <div className={`ov${shown ? " on" : ""}`} data-lenis-prevent onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" data-lenis-prevent aria-label="გადახდა">
        <button className="m-close" aria-label="დახურვა" onClick={onClose}><Close /></button>
        <aside className="m-sum on-dark">
          <small>თქვენი არჩევანი</small>
          <h3 className={plan.geo ? "" : "num"} data-bz-key={pk("name")}>{plan.name}</h3>
          {prog && <small className="m-prog">{`არჩეულია „${prog.name}“`}</small>}
          <div className="m-price">
            <span className="num" data-bz-key={pk("price")}>{`${plan.price}₾`}</span>
          </div>
          <small>ერთჯერადი გადახდა. თანხა ავტომატურად ხელახლა არ ჩამოგეჭრება.</small>
          {plan.features.length > 0 && (
            <ul className="ticks">{plan.features.slice(0, 4).map((x, i) => (<li key={x}><Check /> <span data-bz-key={pk(`f:${i}`)}>{x}</span></li>))}</ul>
          )}
        </aside>
        <form className="m-form" onSubmit={submit} noValidate>
          <div className="fld">
            <label htmlFor="c-email">ელფოსტა</label>
            <input
              id="c-email" type="email" inputMode="email" autoComplete="email" placeholder="name@email.com"
              className={err.email ? "bad" : ""} value={email} aria-invalid={!!err.email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {err.email && <span className="err" role="alert">{err.email}</span>}
          </div>
          {err.form && <p className="err form-err" role="alert">{err.form}</p>}
          {termsRow}
          <button className="btn btn-forest" type="submit" disabled={busy} style={busy ? { opacity: 0.7 } : null}>
            {busy ? "მუშავდება..." : <>გადაიხადე <span data-bz-key={pk("price")}>{`${plan.price}₾`}</span></>}
          </button>
          <p className="secure"><Lock /> გადახდა გაიხსნება Flitt-ის დაცულ გვერდზე — ბარათის მონაცემები ჩვენ არ გვაქვს</p>
          <p className="secure">ბარათი, Apple Pay და Google Pay ხელმისაწვდომია გადახდის გვერდზე.</p>
        </form>
      </div>
    </div>
  );
}
