import { useState, useRef, useEffect } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";

import { links } from "./content";
import "./Support.css";
const banks = [
  { name: "Т-Банк", number: "2200702052825648", logo: "tbank.webp" },
  { name: "Сбер", number: "2202200678077205", logo: "sber.webp" },
];

export default function BankSupport() {
  const [copied, confirm] = useState("");
  const [fallback, manual] = useState<(typeof banks)[number] | null>(null);
  const timer = useRef<number>(0);
  const request = useRef(0);
  useEffect(
    () => () => {
      request.current++;
      clearTimeout(timer.current);
    },
    [],
  );
  const copy = async (bank: (typeof banks)[number]) => {
    const id = ++request.current;
    clearTimeout(timer.current);
    manual(null);
    confirm("");
    try {
      await navigator.clipboard.writeText(bank.number);
      if (id !== request.current) return;
      confirm(bank.name);
      timer.current = window.setTimeout(() => confirm(""), 3500);
    } catch {
      if (id === request.current) manual(bank);
    }
  };
  return (
    <aside id="donate" className="patron" aria-labelledby="support-title">
      <svg
        className="letter-trail"
        viewBox="0 0 640 86"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="thread">
            <stop stopColor="#e9b360" stopOpacity="0" />
            <stop offset=".46" stopColor="#fdd790" />
            <stop offset=".55" stopColor="#ffdc99" />
            <stop offset="1" stopColor="#eeb762" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="wing" x2=".8" y2="1">
            <stop stopColor="#fff5ce" />
            <stop offset="1" stopColor="#d78a29" />
          </linearGradient>
        </defs>
        <path d="M0 56H210 M430 56H640" stroke="url(#thread)" />
        <path
          d="M196 56 C245 56 258 26 294 52 C325 73 359 15 329 20 C316 21 314 38 314 38 C308 13 277 20 293 44 C320 84 342 37 376 36"
          stroke="#fdd799"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeDasharray="3 5"
        />
        <path
          d="M182 56l10 -2 2 -7 2 7 10 2 -10 2 -2 7 -2 -7Z M438 56l10 -2 2 -7 2 7 10 2 -10 2 -2 7 -2 -7Z"
          fill="#ffdb9a"
        />
        <g className="letter-plane">
          <path d="M354 21L414 5L381 56L376 33Z" fill="url(#wing)" />
          <path d="M354 21L414 5L376 33Z" fill="#fff3d4" />
          <path d="M376 33L414 5L380 37L381 56Z" fill="#b6611c" />
          <path d="M380 37L414 5L391 48Z" fill="#ffda8b" />
        </g>
      </svg>
      <h3 id="support-title">
        Поддержать <em>Nova</em>
      </h3>
      <p>
        Nova бесплатна и без рекламы. Если хочется сказать спасибо, можно
        угостить автора кофе.
      </p>
      <div className="patron-options">
        {banks.map((bank) => (
          <button
            type="button"
            className="patron-way"
            key={bank.name}
            onClick={() => copy(bank)}
            aria-label={"Скопировать номер карты " + bank.name}
          >
            <img
              width="40"
              height="40"
              loading="lazy"
              src={import.meta.env.BASE_URL + "support/" + bank.logo}
              alt=""
            />
            <span>
              <strong>{bank.name}</strong>
              <small>
                {copied === bank.name
                  ? "Номер скопирован"
                  : "Скопировать номер"}
              </small>
            </span>
            {copied === bank.name ? <Check size={18} /> : <Copy size={17} />}
          </button>
        ))}
        <a
          className="patron-way"
          href={links.donate}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="wallet" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 28 28" fill="currentColor">
              <path d="M1 7h5l4 7-4 7H1l4-7z" />
              <circle
                cx="18"
                cy="14"
                r="7"
                stroke="currentColor"
                fill="none"
                strokeWidth="5"
              />
            </svg>
          </span>
          <span>
            <strong>ЮMoney</strong>
            <small>Перейти к переводу</small>
          </span>
          <ArrowUpRight size={19} />
        </a>
      </div>
      <span role="status" className="book-status">
        {copied && copied + " — номер карты скопирован"}
      </span>
      {fallback && (
        <div className="manual-copy" role="status" data-nosnippet="">
          Скопируйте номер карты вручную · {fallback.name}
          <br />
          <b>{fallback.number.match(/.{4}/g)?.join(" ")}</b>
        </div>
      )}
    </aside>
  );
}
