export function MenuGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="menu-tile skel-card" aria-hidden="true">
          <div className="menu-thumb-wrap skel" />
          <div className="menu-body">
            <div className="skel skel-line" style={{ width: "68%", height: 18 }} />
            <div className="skel skel-line" style={{ width: "92%", height: 13 }} />
            <div className="menu-tile-bottom">
              <div className="skel skel-line" style={{ width: 82, height: 18 }} />
              <div className="skel skel-pill" style={{ width: 96, height: 36 }} />
            </div>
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
              <div className="skel skel-line" style={{ width: 72, height: 18 }} />
              <div className="skel skel-pill" style={{ width: 108, height: 24 }} />
              <div className="skel skel-pill" style={{ width: 84, height: 24 }} />
            </div>
            <div className="skel skel-line" style={{ width: "44%", height: 17 }} />
            <div className="skel skel-line" style={{ width: "74%", height: 13 }} />
          </div>
          <div className="olr-right">
            <div className="skel skel-line" style={{ width: 76, height: 18 }} />
            <div className="skel skel-pill" style={{ width: 120, height: 38 }} />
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
          <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
            <div className="skel skel-line" style={{ width: 84, height: 18 }} />
            <div className="skel skel-line" style={{ width: 124, height: 14 }} />
          </div>
          <div className="skel skel-pill" style={{ width: 78, height: 26 }} />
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
          <div className="skel" style={{ width: 44, height: 44, borderRadius: 16 }} />
          <div className="skel skel-line" style={{ width: 48, height: 11 }} />
        </div>
        <div className="rail-nav">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skel" style={{ width: 58, height: 54, borderRadius: 18, margin: "0 auto" }} />
          ))}
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar" aria-hidden="true">
          <div className="skel skel-line" style={{ width: 210, height: 24 }} />
          <div style={{ display: "flex", gap: 12 }}>
            <div className="skel skel-pill" style={{ width: 160, height: 34 }} />
            <div className="skel skel-pill" style={{ width: 96, height: 34 }} />
          </div>
        </header>
        <div className="pos-layout">
          <section className="pos-catalog">
            <div className="catalog-toolbar">
              <div className="skel skel-pill" style={{ width: 320, height: 44 }} />
              <div className="skel skel-pill" style={{ width: 240, height: 44 }} />
            </div>
            <div className="menu-grid">
              <MenuGridSkeleton count={6} />
            </div>
          </section>
          <aside className="pos-ticket" style={{ padding: 24, gap: 16 }}>
            <div className="skel skel-line" style={{ width: "60%", height: 20 }} />
            <div className="skel skel-pill" style={{ width: "100%", height: 42 }} />
            <div className="skel skel-line" style={{ width: "100%", height: 44, borderRadius: 14 }} />
            <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: 12 }}>
              <div className="skel skel-line" style={{ width: "100%", height: 24 }} />
              <div className="skel skel-pill" style={{ width: "100%", height: 50 }} />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
