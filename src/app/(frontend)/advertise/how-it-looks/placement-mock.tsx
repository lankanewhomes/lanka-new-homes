import Image from "next/image";
import type { ReactNode } from "react";
import s from "./placement-mock.module.css";

// A real listing photo for the paid spot in every drawing.
const PHOTO = "https://media.lankanewhomes.com/projects/imaarat-bambalapitiya/gallery/imaarat-bambalapitiya_exterior-day.jpg";

export type MockKind =
  | "results-card" | "results-inline" | "map-pin" | "similar" | "thank-you"
  | "pinned-top" | "search-bar" | "guide" | "directory" | "logo-video"
  | "banner" | "menu-card" | "logo-bar" | "hero" | "social-icons" | "competitor-free" | "email" | "facebook-cover"
  | "website-link" | "whatsapp-chat";

const Grey = ({ h, w, style }: { h: number | string; w?: number | string; style?: React.CSSProperties }) => <div className={s.grey} style={{ height: h, width: w ?? "100%", ...style }} />;
const Paid = ({ h, w, tag = "Featured", children, style }: { h: number | string; w?: number | string; tag?: string | null; children?: ReactNode; style?: React.CSSProperties }) => (
  <div className={s.paid} style={{ height: h, width: w ?? "100%", flexShrink: 0, ...style }}>
    {tag ? <span className={s.tag}>{tag}</span> : null}
    {children ?? <div className={s.photo}><Image src={PHOTO} alt="" fill sizes="200px" /></div>}
  </div>
);
const Bars = () => <div className={s.col}><div className={`${s.bar} ${s.mid}`} /><div className={`${s.bar} ${s.short}`} /></div>;
const Cards = ({ n, h = 52, paidAt = -1, tag }: { n: number; h?: number; paidAt?: number; tag?: string }) => (
  <div className={s.row}>{Array.from({ length: n }, (_, i) => (i === paidAt ? <Paid key={i} h={h} w={`${100 / n}%`} tag={tag} style={{ flex: 1 }} /> : <Grey key={i} h={h} style={{ flex: 1 }} />))}</div>
);

function Drawing({ kind }: { kind: MockKind }) {
  switch (kind) {
    case "results-card":
      return <div className={s.col} style={{ gap: 8 }}><Bars /><Cards n={3} paidAt={1} h={60} /><Cards n={3} h={60} /></div>;
    case "results-inline":
      return <div className={s.col} style={{ gap: 8 }}><Cards n={3} h={44} /><Cards n={3} h={44} /><Paid h={44} tag="Sponsored" /></div>;
    case "map-pin":
      return (
        <div className={s.grey} style={{ position: "relative", height: "100%", background: "#e8ede2" }}>
          {[[15, 20], [60, 30], [35, 65], [80, 70], [20, 75], [70, 15]].map(([x, y], i) => <span key={i} className={s.pin} style={{ left: `${x}%`, top: `${y}%` }} />)}
          <span className={`${s.pin} ${s.pinBig}`} style={{ left: "46%", top: "38%" }} />
        </div>
      );
    case "similar":
      return <div className={s.col} style={{ gap: 8 }}><Grey h={56} /><div className={`${s.bar} ${s.short}`} /><Cards n={4} paidAt={0} h={40} /></div>;
    case "thank-you":
      return <div className={s.col} style={{ gap: 8, alignItems: "center" }}><div className={`${s.bar} ${s.mid}`} style={{ background: "#cfe6d3" }} /><div className={`${s.bar} ${s.short}`} /><div className={s.row} style={{ width: "100%", marginTop: 6 }}><Paid h={64} style={{ flex: 1 }} /><Grey h={64} style={{ flex: 1 }} /></div></div>;
    case "pinned-top":
      return <div className={s.col} style={{ gap: 8 }}><Bars /><div className={s.row}><Paid h={54} style={{ flex: 1 }} /><Paid h={54} style={{ flex: 1 }} /><Paid h={54} style={{ flex: 1 }} /></div><Cards n={3} h={40} /></div>;
    case "search-bar":
      return <div className={s.col} style={{ gap: 0 }}><div className={s.grey} style={{ height: 20, background: "#fff", border: "1px solid #e4e0d6" }} /><div style={{ background: "#fff", border: "1px solid #e4e0d6", borderTop: 0, padding: 8 }} className={s.col}><Paid h={50} /><div className={`${s.bar} ${s.mid}`} /><div className={`${s.bar} ${s.short}`} /></div></div>;
    case "guide":
      return <div className={s.col} style={{ gap: 6 }}><div className={`${s.bar} ${s.mid}`} style={{ height: 12 }} /><div className={s.bar} /><div className={s.bar} /><div className={s.row}><Paid h={46} style={{ flex: 1 }} /><Paid h={46} style={{ flex: 1 }} /></div><div className={s.bar} /><div className={`${s.bar} ${s.mid}`} /></div>;
    case "directory":
      return <div className={s.col} style={{ gap: 6 }}>{[0, 1, 2, 3].map((i) => (i === 0 ? <Paid key={i} h={26} tag="Featured"><div className={s.row} style={{ padding: "5px 6px 5px 60px", alignItems: "center" }}><div className={`${s.bar} ${s.mid}`} /></div></Paid> : <div key={i} className={s.row} style={{ alignItems: "center" }}><Grey h={22} w={22} /><div className={`${s.bar} ${s.mid}`} /></div>))}</div>;
    case "logo-video":
      return <div className={s.row} style={{ height: "100%", gap: 10 }}><Paid h="100%" style={{ flex: 1.2 }}><div className={s.photo}><Image src={PHOTO} alt="" fill sizes="200px" /><span style={{ position: "absolute", right: 6, bottom: 6, width: 26, height: 26, borderRadius: 2, background: "#fff" }} /><span style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", borderLeft: "14px solid #fff", borderTop: "9px solid transparent", borderBottom: "9px solid transparent" }} /></div></Paid><div className={s.col} style={{ flex: 1 }}><Grey h="48%" /><Grey h="48%" /></div></div>;
    case "banner":
      return <div className={s.col} style={{ gap: 8 }}><Bars /><Paid h={34} tag="Sponsored" /><Cards n={3} h={50} /></div>;
    case "menu-card":
      return <div className={s.col} style={{ gap: 0 }}><div className={s.dark} style={{ height: 14 }} /><div style={{ background: "#fff", border: "1px solid #e4e0d6", padding: 10 }} className={s.row}><div className={s.col} style={{ flex: 1 }}>{[0, 1, 2, 3].map((i) => <div key={i} className={`${s.bar} ${i % 2 ? s.short : s.mid}`} />)}</div><Paid h={74} style={{ flex: 1 }} /></div></div>;
    case "logo-bar":
      return <div className={s.col} style={{ gap: 10 }}><Grey h={50} /><div className={s.row} style={{ alignItems: "center", justifyContent: "space-between" }}>{[0, 1, 2, 3, 4].map((i) => (i === 2 ? <Paid key={i} h={26} w={44} tag={null}><div style={{ height: "100%", display: "grid", placeItems: "center", fontSize: 9, color: "#1f1f1f" }}>Your logo</div></Paid> : <Grey key={i} h={16} w={34} />))}</div></div>;
    case "hero":
      return <div className={s.col} style={{ gap: 8, height: "100%" }}><Paid h="70%" /><Cards n={3} h={30} /></div>;
    case "social-icons":
      return <div className={s.row} style={{ height: "100%" }}><div className={s.col} style={{ flex: 2 }}><Grey h="55%" /><div className={s.bar} /><div className={`${s.bar} ${s.mid}`} /></div><div className={s.col} style={{ flex: 1, background: "#fff", border: "1px solid #e4e0d6", padding: 8 }}><div className={`${s.bar} ${s.mid}`} /><div className={s.grey} style={{ height: 14, background: "#f47b36" }} /><div className={s.paid} style={{ display: "flex", gap: 4, padding: 5, justifyContent: "center" }}>{[0, 1, 2, 3].map((i) => <span key={i} style={{ width: 12, height: 12, borderRadius: "50%", background: "#1f1f1f" }} />)}</div></div></div>;
    case "competitor-free":
      return <div className={s.col} style={{ gap: 8 }}><Paid h={60} tag="Your project" /><div className={`${s.bar} ${s.short}`} /><div className={s.row}>{[0, 1, 2].map((i) => <Paid key={i} h={36} tag={null} style={{ flex: 1 }} />)}</div><span className={s.where} style={{ margin: 0 }}>Only your own projects below it</span></div>;
    case "email":
      return <div style={{ background: "#fff", border: "1px solid #e4e0d6", padding: 10, height: "100%" }} className={s.col}><div className={`${s.bar} ${s.short}`} /><Paid h={64} /><div className={s.bar} /><Cards n={2} h={30} /></div>;
    case "facebook-cover":
      return <div className={s.col} style={{ gap: 0, height: "100%" }}><Paid h="55%" tag={null} /><div className={s.row} style={{ alignItems: "center", padding: "8px 4px" }}><span style={{ width: 30, height: 30, borderRadius: "50%", background: "#fff", border: "2px solid #e4e0d6", marginTop: -20 }} /><div className={`${s.bar} ${s.short}`} /></div><div className={s.bar} /></div>;
    case "website-link":
      return <div className={s.col} style={{ gap: 0 }}><div className={s.grey} style={{ height: 20, background: "#fff", border: "1px solid #e4e0d6" }} /><div style={{ background: "#fff", border: "1px solid #e4e0d6", borderTop: 0, padding: 8 }}><Paid h={80} tag="Featured"><div className={s.photo} style={{ height: 58 }}><Image src={PHOTO} alt="" fill sizes="200px" /></div><div style={{ fontSize: 9, padding: "4px 6px", color: "#c85f24" }}>Visit yourwebsite.lk</div></Paid></div></div>;
    case "whatsapp-chat":
      return <div className={s.row} style={{ height: "100%", position: "relative" }}><div className={s.col} style={{ flex: 1 }}><Grey h="55%" /><div className={s.bar} /><div className={`${s.bar} ${s.mid}`} /></div><div className={s.paid} style={{ position: "absolute", right: 0, bottom: 0, width: "46%" }}><div className={s.waHead} style={{ height: 16 }} /><div style={{ background: "#efeae2", padding: 6 }}><div style={{ background: "#fff", height: 18, borderRadius: 3 }} /></div><div className={s.wa} style={{ height: 14 }} /></div></div>;
  }
}

/** A real screenshot of the spot, opened full size on click. */
function Shot({ image, title, big }: { image: string; title: string; big?: boolean }) {
  return (
    <a className={`${s.shot} ${big ? s.heroShot : ""}`} href={image} target="_blank" rel="noopener" aria-label={`Open the full picture: ${title}`}>
      <Image src={image} alt={title} fill sizes={big ? "(max-width: 960px) 100vw, 50vw" : "(max-width: 620px) 100vw, (max-width: 960px) 50vw, 33vw"} />
      <span className={`${s.shotTag} ${s.shotTagReal}`}>Real page</span>
    </a>
  );
}

export function PlacementMock({ kind, title, text, where, image }: { kind: MockKind; title: string; text: string; where: string; image?: string }) {
  return (
    <article className={s.item}>
      {image ? <Shot image={image} title={title} /> : (
        <div className={s.screen} aria-hidden="true"><Drawing kind={kind} /><span className={s.shotTag}>Example drawing</span></div>
      )}
      <div className={s.text}>
        <span className={s.where}>{where}</span>
        <h3>{title}</h3>
        <p>{text}</p>
      </div>
    </article>
  );
}

export const mockGrid = s.grid;

/** A bigger drawing for the top of the page. */
export function HeroDrawing({ image }: { image?: string }) {
  if (image) return <Shot image={image} title="The homepage with a project in the big picture" big />;
  return <div className={`${s.screen} ${s.heroScreen}`} aria-hidden="true"><Drawing kind="hero" /></div>;
}
