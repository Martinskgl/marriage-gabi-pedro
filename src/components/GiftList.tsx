"use client";

import { useEffect, useRef, useState } from "react";
import { site, type Locale } from "@/data/site";
import { t } from "@/lib/i18n";
import { PaypalButtons, paypalEnabled, preloadPaypal } from "./PaypalButtons";

type Gift = { uuid: string; name: string; description: string | null; price: number; image: string | null };
type Status = "idle" | "sending" | "paying" | "sent" | "error" | "payError";

/**
 * Lista de presentes cadastrados no painel /admin. O pedido entra como "Pendente" e, com o PayPal configurado,
 * vira "Pago" quando o pagamento é confirmado.
 */
export function GiftList({ lang }: { lang: Locale }) {
  const [gifts, setGifts] = useState<Gift[] | null>(null);

  useEffect(() => {
    fetch("/api/presentes")
      .then((r) => r.json())
      .then((json) => setGifts(json.ok ? json.gifts : []))
      .catch(() => setGifts([]));
  }, []);

  if (gifts === null) return null;
  if (gifts.length === 0) return <p className="pending">{t(site.pending, lang)}</p>;

  return <GiftBrowser gifts={gifts} lang={lang} />;
}

type Sort = keyof typeof site.gifts.sorts;

/** Filtro por faixa de valor, ordenação e paginação da lista. */
function GiftBrowser({ gifts, lang }: { gifts: Gift[]; lang: Locale }) {
  const g = site.gifts;
  const [range, setRange] = useState(0);
  const [sort, setSort] = useState<Sort>("list");
  const [page, setPage] = useState(0);
  const top = useRef<HTMLDivElement>(null);

  const { min, max } = g.ranges[range];
  const filtered = gifts.filter((gift) => gift.price >= min && gift.price <= max);
  if (sort !== "list") filtered.sort((a, b) => (sort === "asc" ? a.price - b.price : b.price - a.price));

  const pages = Math.max(1, Math.ceil(filtered.length / g.perPage));
  const current = Math.min(page, pages - 1);
  const visible = filtered.slice(current * g.perPage, (current + 1) * g.perPage);

  const goTo = (p: number) => {
    setPage(p);
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="gift-browser" ref={top}>
      <div className="gift-browser__toolbar">
        <div className="gift-browser__ranges" role="group" aria-label={t(g.filterLabel, lang)}>
          {g.ranges.map((r, i) => (
            <button
              key={i}
              type="button"
              className={`chip ${i === range ? "chip--active" : ""}`}
              aria-pressed={i === range}
              onClick={() => {
                setRange(i);
                setPage(0);
              }}
            >
              {t(r.label, lang)}
            </button>
          ))}
        </div>
        <label className="gift-browser__sort">
          <span className="eyebrow">{t(g.sortLabel, lang)}</span>
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as Sort);
              setPage(0);
            }}
          >
            {(Object.keys(g.sorts) as Sort[]).map((key) => (
              <option key={key} value={key}>
                {t(g.sorts[key], lang)}
              </option>
            ))}
          </select>
        </label>
      </div>

      {visible.length === 0 ? (
        <p className="pending">{t(g.empty, lang)}</p>
      ) : (
        <div className="gifts">
          {visible.map((gift) => (
            <GiftCard key={gift.uuid} gift={gift} lang={lang} />
          ))}
        </div>
      )}

      {pages > 1 && (
        <nav className="pagination" aria-label={t(g.page, lang)}>
          <button type="button" className="pagination__step" onClick={() => goTo(current - 1)} disabled={current === 0}>
            <span aria-hidden="true">←</span> <span className="pagination__label">{t(g.prev, lang)}</span>
          </button>
          <ol className="pagination__pages">
            {Array.from({ length: pages }, (_, i) => (
              <li key={i}>
                <button
                  type="button"
                  className={`pagination__page ${i === current ? "pagination__page--active" : ""}`}
                  aria-current={i === current ? "page" : undefined}
                  aria-label={`${t(g.page, lang)} ${i + 1}`}
                  onClick={() => goTo(i)}
                >
                  {i + 1}
                </button>
              </li>
            ))}
          </ol>
          <button type="button" className="pagination__step" onClick={() => goTo(current + 1)} disabled={current === pages - 1}>
            <span className="pagination__label">{t(g.next, lang)}</span> <span aria-hidden="true">→</span>
          </button>
        </nav>
      )}
    </div>
  );
}

function GiftCard({ gift, lang }: { gift: Gift; lang: Locale }) {
  const g = site.gifts;
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [pedido, setPedido] = useState<string | null>(null);
  const price = new Intl.NumberFormat(lang === "pt" ? "pt-BR" : "en-US", { style: "currency", currency: "BRL" }).format(gift.price);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    const data = new FormData(e.currentTarget);
    setStatus("sending");
    try {
      const res = await fetch("/api/presentes/pedido", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: gift.uuid,
          nome: data.get("nome"),
          email: data.get("email"),
          website: data.get("gp_hp_7c2e"), // campo anti-robô (o nome do input não pode ser reconhecido pelo autopreenchimento)
        }),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error);
      if (paypalEnabled && json.pedido) {
        setPedido(json.pedido);
        setStatus("paying");
      } else {
        setStatus("sent");
      }
    } catch {
      setStatus("error");
    }
  };

  return (
    <article className="card gift">
      {gift.image && (
        // Imagem por link externo cadastrado no painel
        // eslint-disable-next-line @next/next/no-img-element
        <img src={gift.image} alt={gift.name} className="gift__image" loading="lazy" />
      )}
      <h3 className="gift__name">{gift.name}</h3>
      {gift.description && <p className="gift__description">{gift.description}</p>}
      <p className="gift__price">{price}</p>

      {status === "sent" ? (
        <p className="gift__success" role="status">
          {t(g.success, lang)}
        </p>
      ) : pedido && (status === "paying" || status === "payError") ? (
        <div className="gift__form">
          <PaypalButtons pedido={pedido} lang={lang} onPaid={() => setStatus("sent")} onError={() => setStatus("payError")} />
          {status === "payError" && (
            <p className="guestbook__error" role="alert">
              {t(g.payError, lang)}
            </p>
          )}
        </div>
      ) : !open ? (
        <button type="button" className="btn btn--solid" onClick={() => {
            setOpen(true);
            preloadPaypal(lang);
          }}>
          {t(g.give, lang)}
        </button>
      ) : (
        <form className="gift__form" onSubmit={onSubmit}>
          <label className="guestbook__field">
            <span className="eyebrow">{t(g.name, lang)}</span>
            <input name="nome" type="text" required maxLength={100} autoComplete="name" />
          </label>
          <label className="guestbook__field">
            <span className="eyebrow">{t(g.email, lang)}</span>
            <input name="email" type="email" required maxLength={200} autoComplete="email" />
          </label>
          {/* Campo invisível contra robôs: pessoas não preenchem */}
          <input name="gp_hp_7c2e" type="text" tabIndex={-1} autoComplete="off" data-lpignore="true" data-1p-ignore className="guestbook__trap" aria-hidden="true" />
          <div className="gift__actions">
            <button type="submit" className="btn btn--solid" disabled={status === "sending"}>
              {t(status === "sending" ? g.sending : g.confirm, lang)}
            </button>
            <button type="button" className="link" onClick={() => setOpen(false)}>
              {t(g.cancel, lang)}
            </button>
          </div>
          {status === "error" && (
            <p className="guestbook__error" role="alert">
              {t(g.error, lang)}
            </p>
          )}
        </form>
      )}
    </article>
  );
}
