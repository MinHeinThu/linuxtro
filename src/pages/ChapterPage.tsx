import { Link, useParams } from "react-router-dom";
import { CHAPTERS_INDEX } from "../data/chaptersIndex";
import SkeletonNote from "../chapters/ch00-preface/skeleton-note.mdx";

export function ChapterPage() {
  const { slug } = useParams<{ slug: string }>();
  const chapter = CHAPTERS_INDEX.find((item) => item.slug === slug);

  if (!chapter) {
    return (
      <section className="section">
        <div className="section-index">404 // NOT FOUND</div>
        <h1>Chapter Not Found</h1>
        <p className="lead">
          တောင်းဆိုထားသော chapter route (<code>{slug}</code>) မရှိပါ။
        </p>
        <Link to="/">← Back to Chapter Index</Link>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="section-index">
        CHAPTER {String(chapter.chapter).padStart(2, "0")} // SKELETON ROUTE
      </div>
      <h1>{chapter.titleEn}</h1>
      <p className="lead">{chapter.subtitleMy}</p>

      <div className="pill-row">
        <span className="pill accent">3D Tier: {chapter.threeDTier}</span>
        <span className="pill">Target: Rocky Linux</span>
        <span className="pill">Status: {chapter.status}</span>
      </div>

      <div className="card">
        <SkeletonNote />
      </div>

      <p style={{ marginTop: "1.5rem" }}>
        <Link to="/">← Back to Chapter Index</Link>
      </p>
    </section>
  );
}
