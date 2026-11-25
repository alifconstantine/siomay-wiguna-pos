export function MenuGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="menu-tile skel-card" aria-hidden="true">
          <div className="skel skel-line" style={{ width: "68%", height: 18 }} />
          <div className="skel skel-line" style={{ width: "92%", height: 13 }} />
          <div className="skel skel-line" style={{ width: "58%", height: 13 }} />
          <div className="menu-tile-bottom">
            <div className="skel skel-line" style={{ width: 78, height: 18 }} />
            <div className="skel skel-pill" style={{ width: 88, height: 34 }} />
          </div>
        </div>
      ))}
    </>
  );
}

export function OrderListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="order-list-card" aria-hidden="true">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="order-list-row" style={{ cursor: "default" }}>
          <div className="olr-left">
            <div style={{ display: "flex", gap: 8 }}>
              <div className="skel skel-line" style={{ width: 70, height: 18 }} />
              <div className="skel skel-pill" style={{ width: 100, height: 22 }} />
              <div className="skel skel-pill" style={{ width: 78, height: 22 }} />
            </div>
            <div className="skel skel-line" style={{ width: "42%", height: 17 }} />
            <div className="skel skel-line" style={{ width: "74%", height: 13 }} />
          </div>
          <div className="olr-right">
            <div className="skel skel-line" style={{ width: 76, height: 18 }} />
            <div className="skel skel-pill" style={{ width: 112, height: 36 }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function QueueSectionSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="prep-list" aria-hidden="true">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="prep-tile">
          <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: 1 }}>
            <div className="skel skel-line" style={{ width: 82, height: 18 }} />
            <div className="skel skel-line" style={{ width: 120, height: 14 }} />
          </div>
          <div className="skel skel-pill" style={{ width: 72, height: 24 }} />
        </div>
      ))}
    </div>
  );
}

export function PosShellSkeleton() {
  return (
    <div className="app-shell" aria-busy="true" aria-label="Memuat POS Siomay Wiguna">
      <aside className="nav-rail" aria-hidden="true">
        <div className="brand-mark">
          <div className="skel skel-dark" style={{ width: 42, height: 42, borderRadius: 11 }} />
          <div className="skel skel-dark" style={{ width: 48, height: 12 }} />
        </div>
        <div className="rail-nav">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skel skel-dark" style={{ width: "100%", height: 58, borderRadius: 12 }} />
          ))}
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar" aria-hidden="true">
          <div className="skel skel-line" style={{ width: 200, height: 22 }} />
          <div style={{ display: "flex", gap: 14 }}>
            <div className="skel skel-line" style={{ width: 150, height: 16 }} />
            <div className="skel skel-line" style={{ width: 80, height: 16 }} />
          </div>
        </header>
        <div className="pos-layout">
          <section className="pos-catalog">
            <div className="catalog-toolbar">
              <div className="skel skel-pill" style={{ width: 310, height: 42 }} />
              <div className="skel skel-pill" style={{ width: 220, height: 40 }} />
            </div>
            <div className="menu-grid">
              <MenuGridSkeleton count={6} />
            </div>
          </section>
          <aside className="pos-ticket" style={{ padding: 24, gap: 16 }}>
            <div className="skel skel-line" style={{ width: "60%", height: 20 }} />
            <div className="skel skel-pill" style={{ width: "100%", height: 38 }} />
            <div className="skel skel-pill" style={{ width: "100%", height: 38 }} />
            <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: 12 }}>
              <div className="skel skel-line" style={{ width: "100%", height: 22 }} />
              <div className="skel skel-pill" style={{ width: "100%", height: 48 }} />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
