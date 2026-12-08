import { Link } from "react-router-dom";
import { CHAPTERS_INDEX } from "../data/chaptersIndex";

export function HomePage() {
  return (
    <>
      <section className="section">
        <div className="section-index">00 // SYSTEMS MONOGRAPH · LINUXTRO STUDY PLATFORM</div>
        <h1>How Linux Works — Interactive Study</h1>
        <p className="lead">
          Brian Ward ၏ <em>How Linux Works (3rd Edition)</em> စာအုပ်ကို
          အခြေခံ၍ <strong>Rocky Linux</strong> lab environment နှင့် တွဲဖက်
          လေ့လာနိုင်ရန် တည်ဆောက်ထားသော static interactive study site ဖြစ်ပါသည်။
          စာအုပ်၏ မူရင်း mental model နှင့် core values များ မပျောက်ပျက်စေဘဲ
          မြန်မာဘာသာဖြင့် အပြည့်အစုံ ရှင်းလင်းတင်ပြသွားပါမည်။
        </p>

        <div className="pill-row">
          <span className="pill accent">Book: How Linux Works 3rd Ed.</span>
          <span className="pill">Lab Distro: Rocky Linux</span>
          <span className="pill">Router: HashRouter</span>
          <span className="pill ok">Vite + React + TS + MDX</span>
        </div>

        <div className="meta-grid">
          <div className="meta-cell">
            <div className="meta-label">Coverage Rule</div>
            <div className="meta-value">100% Checklist Fidelity</div>
          </div>
          <div className="meta-cell">
            <div className="meta-label">Lab Safety</div>
            <div className="meta-value">/dev/loop* &amp; Backup First</div>
          </div>
          <div className="meta-cell">
            <div className="meta-label">Gold Standard</div>
            <div className="meta-value">Chapter 4 Benchmark</div>
          </div>
          <div className="meta-cell">
            <div className="meta-label">Deploy Target</div>
            <div className="meta-value">Cloudflare Pages (Static)</div>
          </div>
        </div>
      </section>

      <section id="chapters" className="section">
        <div className="section-index">01 // CHAPTER INDEX (00–17)</div>
        <h2>Curriculum Roadmap</h2>
        <div className="spec-list">
          {CHAPTERS_INDEX.map((ch) => (
            <Link
              key={ch.slug}
              to={`/chapter/${ch.slug}`}
              className="spec-row"
            >
              <span className="spec-num">
                ch{String(ch.chapter).padStart(2, "0")}
                {ch.status === "gold-standard-next" ? " ★" : ""}
              </span>
              <div>
                <div className="spec-title">{ch.titleEn}</div>
                <div className="spec-sub">{ch.subtitleMy}</div>
              </div>
              <span
                className={
                  ch.status === "gold-standard-next"
                    ? "pill ok"
                    : ch.threeDTier === "hero"
                      ? "pill accent"
                      : "pill"
                }
              >
                3D: {ch.threeDTier}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
