import { lazy, Suspense } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { CHAPTERS_INDEX } from "../data/chaptersIndex";
import SkeletonNote from "../chapters/ch00-preface/skeleton-note.mdx";

const LazyChapter0View = lazy(() =>
  import("../chapters/ch00-preface/Chapter0View").then((m) => ({
    default: m.Chapter0View,
  }))
);

const LazyChapter1View = lazy(() =>
  import("../chapters/ch01-big-picture/Chapter1View").then((m) => ({
    default: m.Chapter1View,
  }))
);

const LazyChapter2View = lazy(() =>
  import("../chapters/ch02-commands-and-fhs/Chapter2View").then((m) => ({
    default: m.Chapter2View,
  }))
);

const LazyChapter3View = lazy(() =>
  import("../chapters/ch03-devices/Chapter3View").then((m) => ({
    default: m.Chapter3View,
  }))
);

const LazyChapter4View = lazy(() =>
  import("../chapters/ch04-disks-and-filesystems/Chapter4View").then((m) => ({
    default: m.Chapter4View,
  }))
);

const LazyChapter5View = lazy(() =>
  import("../chapters/ch05-boot/Chapter5View").then((m) => ({
    default: m.Chapter5View,
  }))
);

const LazyChapter6View = lazy(() =>
  import("../chapters/ch06-user-space-starts/Chapter6View").then((m) => ({
    default: m.Chapter6View,
  }))
);

const LazyChapter7View = lazy(() =>
  import("../chapters/ch07-system-config/Chapter7View").then((m) => ({
    default: m.Chapter7View,
  }))
);

const LazyChapter8View = lazy(() =>
  import("../chapters/ch08-processes-and-resources/Chapter8View").then((m) => ({
    default: m.Chapter8View,
  }))
);

const LazyChapter9View = lazy(() =>
  import("../chapters/ch09-networking/Chapter9View").then((m) => ({
    default: m.Chapter9View,
  }))
);

const LazyChapter10View = lazy(() =>
  import("../chapters/ch10-network-apps/Chapter10View").then((m) => ({
    default: m.Chapter10View,
  }))
);

const LazyChapter11View = lazy(() =>
  import("../chapters/ch11-shell-scripts/Chapter11View").then((m) => ({
    default: m.Chapter11View,
  }))
);

const LazyChapter12View = lazy(() =>
  import("../chapters/ch12-file-transfer/Chapter12View").then((m) => ({
    default: m.Chapter12View,
  }))
);

const LazyChapter13View = lazy(() =>
  import("../chapters/ch13-user-environments/Chapter13View").then((m) => ({
    default: m.Chapter13View,
  }))
);

const LazyChapter14View = lazy(() =>
  import("../chapters/ch14-desktop-printing/Chapter14View").then((m) => ({
    default: m.Chapter14View,
  }))
);

const LazyChapter15View = lazy(() =>
  import("../chapters/ch15-dev-tools/Chapter15View").then((m) => ({
    default: m.Chapter15View,
  }))
);

const LazyChapter16View = lazy(() =>
  import("../chapters/ch16-compiling-c/Chapter16View").then((m) => ({
    default: m.Chapter16View,
  }))
);

const LazyChapter17View = lazy(() =>
  import("../chapters/ch17-virtualization/Chapter17View").then((m) => ({
    default: m.Chapter17View,
  }))
);

export function ChapterPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const idx = CHAPTERS_INDEX.findIndex((item) => item.slug === slug);
  const chapter = idx >= 0 ? CHAPTERS_INDEX[idx] : undefined;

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

  const prevChapter = idx > 0 ? CHAPTERS_INDEX[idx - 1] : undefined;
  const nextChapter =
    idx < CHAPTERS_INDEX.length - 1 ? CHAPTERS_INDEX[idx + 1] : undefined;

  return (
    <section className="section">
      <div className="section-index">
        CHAPTER {String(chapter.chapter).padStart(2, "0")} //{" "}
        {chapter.status === "gold-standard-next"
          ? "GOLD STANDARD"
          : "STUDY MODULE"}
      </div>
      <h1>{chapter.titleEn}</h1>
      <p className="lead" style={{ marginBottom: "0.75rem" }}>
        {chapter.subtitleMy}
      </p>

      <div className="meta-strip">
        <span>
          <strong>Book:</strong> How Linux Works (3rd Ed.)
        </span>
        <span>
          <strong>Lab Distro:</strong> Rocky Linux
        </span>
        <span>
          <strong>3D Tier:</strong> {chapter.threeDTier}
        </span>
      </div>

      {chapter.slug === "ch00-preface" ? (
        <Suspense
          fallback={<div className="scene-loading">Loading Chapter 0...</div>}
        >
          <LazyChapter0View />
        </Suspense>
      ) : chapter.slug === "ch01-big-picture" ? (
        <Suspense
          fallback={<div className="scene-loading">Loading Chapter 1...</div>}
        >
          <LazyChapter1View />
        </Suspense>
      ) : chapter.slug === "ch02-commands-and-fhs" ? (
        <Suspense
          fallback={<div className="scene-loading">Loading Chapter 2...</div>}
        >
          <LazyChapter2View />
        </Suspense>
      ) : chapter.slug === "ch03-devices" ? (
        <Suspense
          fallback={<div className="scene-loading">Loading Chapter 3...</div>}
        >
          <LazyChapter3View />
        </Suspense>
      ) : chapter.slug === "ch04-disks-and-filesystems" ? (
        <Suspense
          fallback={<div className="scene-loading">Loading Chapter 4...</div>}
        >
          <LazyChapter4View />
        </Suspense>
      ) : chapter.slug === "ch05-boot" ? (
        <Suspense
          fallback={<div className="scene-loading">Loading Chapter 5...</div>}
        >
          <LazyChapter5View />
        </Suspense>
      ) : chapter.slug === "ch06-user-space-starts" ? (
        <Suspense
          fallback={<div className="scene-loading">Loading Chapter 6...</div>}
        >
          <LazyChapter6View />
        </Suspense>
      ) : chapter.slug === "ch07-system-config" ? (
        <Suspense
          fallback={<div className="scene-loading">Loading Chapter 7...</div>}
        >
          <LazyChapter7View />
        </Suspense>
      ) : chapter.slug === "ch08-processes-and-resources" ? (
        <Suspense
          fallback={<div className="scene-loading">Loading Chapter 8...</div>}
        >
          <LazyChapter8View />
        </Suspense>
      ) : chapter.slug === "ch09-networking" ? (
        <Suspense
          fallback={<div className="scene-loading">Loading Chapter 9...</div>}
        >
          <LazyChapter9View />
        </Suspense>
      ) : chapter.slug === "ch10-network-apps" ? (
        <Suspense
          fallback={<div className="scene-loading">Loading Chapter 10...</div>}
        >
          <LazyChapter10View />
        </Suspense>
      ) : chapter.slug === "ch11-shell-scripts" ? (
        <Suspense
          fallback={<div className="scene-loading">Loading Chapter 11...</div>}
        >
          <LazyChapter11View />
        </Suspense>
      ) : chapter.slug === "ch12-file-transfer" ? (
        <Suspense
          fallback={<div className="scene-loading">Loading Chapter 12...</div>}
        >
          <LazyChapter12View />
        </Suspense>
      ) : chapter.slug === "ch13-user-environments" ? (
        <Suspense
          fallback={<div className="scene-loading">Loading Chapter 13...</div>}
        >
          <LazyChapter13View />
        </Suspense>
      ) : chapter.slug === "ch14-desktop-printing" ? (
        <Suspense
          fallback={<div className="scene-loading">Loading Chapter 14...</div>}
        >
          <LazyChapter14View />
        </Suspense>
      ) : chapter.slug === "ch15-dev-tools" ? (
        <Suspense
          fallback={<div className="scene-loading">Loading Chapter 15...</div>}
        >
          <LazyChapter15View />
        </Suspense>
      ) : chapter.slug === "ch16-compiling-c" ? (
        <Suspense
          fallback={<div className="scene-loading">Loading Chapter 16...</div>}
        >
          <LazyChapter16View />
        </Suspense>
      ) : chapter.slug === "ch17-virtualization" ? (
        <Suspense
          fallback={<div className="scene-loading">Loading Chapter 17...</div>}
        >
          <LazyChapter17View />
        </Suspense>
      ) : (
        <article className="chapter-prose">
          <SkeletonNote />
        </article>
      )}

      <nav
        className="chapter-switcher-bar chapter-footer-nav"
        aria-label="Chapter pagination"
      >
        <button
          type="button"
          className="btn btn-ghost"
          disabled={!prevChapter}
          onClick={() =>
            prevChapter && navigate(`/chapter/${prevChapter.slug}`)
          }
        >
          {prevChapter
            ? `← ch${String(prevChapter.chapter).padStart(2, "0")} ${prevChapter.titleEn}`
            : "← Prev Chapter"}
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          disabled={!nextChapter}
          onClick={() =>
            nextChapter && navigate(`/chapter/${nextChapter.slug}`)
          }
        >
          {nextChapter
            ? `ch${String(nextChapter.chapter).padStart(2, "0")} ${nextChapter.titleEn} →`
            : "Next Chapter →"}
        </button>
      </nav>
    </section>
  );
}
