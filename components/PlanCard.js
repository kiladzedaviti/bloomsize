"use client";
import { Check, Arrow, Leaf, Crown } from "./Icons";

const IC = { food: "/img/plan-food.png", pro: "/img/plan-pro.png" };

// Shared plan markup. Every editable string carries data-bz-key, so the plans
// section, the picker modal and the checkout summary all read/write the same
// CMS key and stay identical when an admin edits one of them.
export const planKey = (id, field) => `plan:${id}:${field}`;

export default function PlanCard({ plan: p, onSelect }) {
  const ic = IC[p.id];
  const k = (field) => planKey(p.id, field);
  const discounted = p.first !== p.price;
  return (
    <>
      {p.popular && (
        <span className="badge"><Crown /> <span data-bz-key={k("badge")}>ყველაზე პოპულარული</span></span>
      )}
      <div className="plan-top">
        <span className="badge-ic">
          {ic ? <img src={ic} alt="" width="64" height="64" loading="lazy" decoding="async" /> : <Leaf />}
        </span>
        <div>
          <h3 className={`plan-name${p.geo ? "" : " num"}`} data-bz-key={k("name")}>{p.name}</h3>
          {p.tag ? <p className="plan-for" data-bz-key={k("tag")}>{p.tag}</p> : null}
        </div>
      </div>
      {p.descLong ? <p className="plan-desc" data-bz-key={k("desc")}>{p.descLong}</p> : null}
      <div className="plan-price">
        <span className="num" data-bz-key={k("price")}>{`${p.price}₾`}</span>
        <small data-bz-key={k("per")}>/ თვეში</small>
      </div>
      {(discounted || p.note) && (
        <p className="plan-first"><span data-bz-key={k("firstLabel")}>{discounted ? "პირველი თვე: " : "ადგილების რაოდენობა: "}</span><span data-bz-key={k("first")}>{discounted ? `${p.first}₾` : "შეზღუდულია"}</span></p>
      )}
      {p.features.length > 0 && (
        <ul className="ticks ticks-full">
          {p.features.map((f, i) => (<li key={f}><Check /> <span data-bz-key={k(`f:${i}`)}>{f}</span></li>))}
        </ul>
      )}
      {p.short.length > 0 && (
        <ul className="ticks ticks-short">
          {p.short.map((f, i) => (<li key={f}><Check /> <span data-bz-key={k(`s:${i}`)}>{f}</span></li>))}
        </ul>
      )}
      <button aria-label={`${p.name}: ${p.price}₾`} className={`btn ${p.popular ? "btn-forest" : "btn-ghost"}`} onClick={() => onSelect(p.id)}>
        <span data-bz-key={k("cta")}>{p.cta || (p.id === "pro" ? "დაიწყე" : `აირჩიე ${p.name}`)}</span> <Arrow />
      </button>
    </>
  );
}
