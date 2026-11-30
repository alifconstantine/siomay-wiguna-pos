"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import {
  ArrowRightIcon,
  BoardIcon,
  CashierIcon,
  CheckIcon,
  EditIcon,
  GlobeIcon,
  LogoutIcon,
  ManageMenuIcon,
  MenuGridIcon,
  PackingIcon,
  QrCodeIcon,
  ResetIcon,
  SearchIcon,
  TrashIcon,
  WigunaEmblem,
} from "@/components/Icons";
import {
  MenuGridSkeleton,
  OrderListSkeleton,
  PosShellSkeleton,
} from "@/components/Skeletons";
import { M3Select } from "@/components/M3Select";
import {
  formatRp,
  FULFILLMENT_OPTIONS,
  getChannelLabel,
  getChecklistStats,
  getCurrentWibTime,
  getOrderTotal,
  PICKUP_SLOTS,
  SAUCE_OPTIONS,
  STAFF_TOKEN_KEY,
} from "@/lib/format";

type PosView = "pos" | "orders" | "packing" | "cashier" | "manage_menu";

const SAUCE_SELECT_OPTIONS = SAUCE_OPTIONS.map((s) => ({ value: s, label: s }));
const SLOT_SELECT_OPTIONS = PICKUP_SLOTS.map((s) => ({ value: s, label: s }));
const FULFILL_SELECT_OPTIONS = FULFILLMENT_OPTIONS.map((s) => ({ value: s, label: s }));
const AVAIL_SELECT_OPTIONS = [
  { value: "true", label: "Tersedia" },
  { value: "false", label: "Habis (Disembunyikan)" },
];

interface CartLine {
  menuSlug: string;
  qty: number;
}

const VIEW_TITLES: Record<PosView, string> = {
  pos: "Menu & Input Pesanan",
  orders: "Daftar Pesanan",
  packing: "Ceklis Packing",
  cashier: "Kasir & Serah Terima",
  manage_menu: "Kelola Menu Kedai",
};

const M3_BOUNCY = {
  type: "spring" as const,
  stiffness: 460,
  damping: 26,
  mass: 0.85,
};

export default function PosPage() {
  const router = useRouter();

  // Auth Guard
  const [token, setToken] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    const saved = localStorage.getItem(STAFF_TOKEN_KEY);
    setToken(saved);
    if (!saved) {
      router.replace("/login");
    }
  }, [router]);

  const session = useQuery(
    api.auth.getSession,
    token ? { token } : "skip"
  );

  useEffect(() => {
    if (token !== undefined && token !== null && session === null) {
      localStorage.removeItem(STAFF_TOKEN_KEY);
      router.replace("/login");
    }
  }, [token, session, router]);

  // Convex Live Data
  const menuItems = useQuery(api.menu.listMenu);
  const categories = useQuery(api.menu.listCategories);
  const orders = useQuery(api.orders.listOrders);
  const config = useQuery(api.orders.getConfig);

  // Convex Mutations
  const createStaffOrder = useMutation(api.orders.createStaffOrder);
  const startPackingMut = useMutation(api.orders.startPacking);
  const toggleItemMut = useMutation(api.orders.togglePackingItem);
  const toggleSauceMut = useMutation(api.orders.togglePackingSauce);
  const checkAllMut = useMutation(api.orders.checkAllPacking);
  const sendToCashierMut = useMutation(api.orders.sendToCashier);
  const completeCashierMut = useMutation(api.orders.completeCashierOrder);
  const createMenuMut = useMutation(api.menu.createMenuItem);
  const updateMenuMut = useMutation(api.menu.updateMenuItem);
  const toggleMenuMut = useMutation(api.menu.toggleMenuAvailability);
  const deleteMenuMut = useMutation(api.menu.deleteMenuItem);
  const createCategoryMut = useMutation(api.menu.createCategory);
  const deleteCategoryMut = useMutation(api.menu.deleteCategory);
  const generateUploadUrlMut = useMutation(api.menu.generateUploadUrl);
  const resetDemoMut = useMutation(api.seed.resetDemoData);
  const logoutMut = useMutation(api.auth.logoutStaff);

  // UI State
  const [activeView, setActiveView] = useState<PosView>("pos");
  const [clock, setClock] = useState("12:00 WIB");
  const [toast, setToast] = useState<string | null>(null);

  // Menu POS State
  const [menuCat, setMenuCat] = useState<string>("semua");
  const [menuSearch, setMenuSearch] = useState("");
  const [draftChannel, setDraftChannel] = useState<"DI" | "WEB">("DI");
  const [customerName, setCustomerName] = useState("");
  const [sauce, setSauce] = useState<string>(SAUCE_OPTIONS[0]);
  const [showExtra, setShowExtra] = useState(false);
  const [pickupSlot, setPickupSlot] = useState<string>(PICKUP_SLOTS[0]);
  const [fulfillment, setFulfillment] = useState<string>("Makan di Tempat");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryPhone, setDeliveryPhone] = useState("");
  const [orderNote, setOrderNote] = useState("");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [submittingOrder, setSubmittingOrder] = useState(false);

  // Orders List State
  const [statusFilter, setStatusFilter] = useState<
    "AKTIF" | "masuk" | "packing" | "siap_bayar" | "selesai"
  >("AKTIF");
  const [channelFilter, setChannelFilter] = useState<"ALL" | "WEB" | "DI">("ALL");
  const [orderSearch, setOrderSearch] = useState("");

  // Packing & Cashier Selected Order
  const [selectedPackingId, setSelectedPackingId] = useState<Id<"orders"> | null>(null);
  const [selectedCashierId, setSelectedCashierId] = useState<Id<"orders"> | null>(null);
  const [cashierMethod, setCashierMethod] = useState<"Tunai" | "QRIS" | "Transfer">("Tunai");
  const [cashReceived, setCashReceived] = useState("");

  // Modals
  const [labelOrderId, setLabelOrderId] = useState<Id<"orders"> | null>(null);
  const [receiptOrderId, setReceiptOrderId] = useState<Id<"orders"> | null>(null);

  // Admin Menu & Category Management State
  const [manageCat, setManageCat] = useState<string>("semua");
  const [manageSearch, setManageSearch] = useState("");
  const [newCatName, setNewCatName] = useState("");
  const [addingCat, setAddingCat] = useState(false);
  const [menuModalOpen, setMenuModalOpen] = useState(false);
  const [editingMenuId, setEditingMenuId] = useState<Id<"menuItems"> | null>(null);
  const [formMenuName, setFormMenuName] = useState("");
  const [formMenuCat, setFormMenuCat] = useState<string>("paket");
  const [formMenuPrice, setFormMenuPrice] = useState("15000");
  const [formMenuPortions, setFormMenuPortions] = useState("1");
  const [formMenuDesc, setFormMenuDesc] = useState("");
  const [formMenuImageUrl, setFormMenuImageUrl] = useState("");
  const [formMenuStorageId, setFormMenuStorageId] = useState<Id<"_storage"> | null>(null);
  const [formMenuPreviewUrl, setFormMenuPreviewUrl] = useState<string | null>(null);
  const [formMenuClearedImage, setFormMenuClearedImage] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [formMenuAvail, setFormMenuAvail] = useState(true);
  const [savingMenu, setSavingMenu] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: Id<"menuItems">; name: string } | null>(null);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  const dynamicCategories = useMemo(
    () =>
      categories && categories.length > 0
        ? categories
        : [
            { _id: "paket" as Id<"menuCategories">, slug: "paket", name: "Paketan", sortOrder: 1 },
            { _id: "prasmanan" as Id<"menuCategories">, slug: "prasmanan", name: "Prasmanan", sortOrder: 2 },
            { _id: "tambahan" as Id<"menuCategories">, slug: "tambahan", name: "Tambahan", sortOrder: 3 },
          ],
    [categories]
  );

  const categoryNameMap = useMemo(
    () => new Map(dynamicCategories.map((c) => [c.slug, c.name])),
    [dynamicCategories]
  );

  const categorySelectOptions = useMemo(
    () => dynamicCategories.map((c) => ({ value: c.slug, label: c.name })),
    [dynamicCategories]
  );

  useEffect(() => {
    setClock(getCurrentWibTime());
    const id = setInterval(() => setClock(getCurrentWibTime()), 30000);
    return () => clearInterval(id);
  }, []);

  // Auto-select initial station based on staff role once session loads
  const [didInitRoleView, setDidInitRoleView] = useState(false);
  useEffect(() => {
    if (session && !didInitRoleView) {
      setDidInitRoleView(true);
      if (session.role === "packing") setActiveView("packing");
      else if (session.role === "kasir") setActiveView("cashier");
      else setActiveView("pos");
    }
  }, [session, didInitRoleView]);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2800);
  }

  // Derived Counts
  const allOrders = orders ?? [];
  const masukOrders = useMemo(() => allOrders.filter((o) => o.status === "masuk"), [allOrders]);
  const packingOrders = useMemo(() => allOrders.filter((o) => o.status === "packing"), [allOrders]);
  const readyOrders = useMemo(() => allOrders.filter((o) => o.status === "siap_bayar"), [allOrders]);
  const doneOrders = useMemo(() => allOrders.filter((o) => o.status === "selesai"), [allOrders]);

  const packingQueue = useMemo(
    () => allOrders.filter((o) => o.status === "packing" || o.status === "masuk"),
    [allOrders]
  );

  const activePackingOrder = useMemo(() => {
    if (packingQueue.length === 0) return null;
    return (
      packingQueue.find((o) => o._id === selectedPackingId) ?? packingQueue[0]
    );
  }, [packingQueue, selectedPackingId]);

  const activeCashierOrder = useMemo(() => {
    if (readyOrders.length === 0) return null;
    return (
      readyOrders.find((o) => o._id === selectedCashierId) ?? readyOrders[0]
    );
  }, [readyOrders, selectedCashierId]);

  const coDonePortions =
    (config?.coBasePortions ?? 0) +
    doneOrders.reduce((sum, o) => sum + Math.max(1, Math.round(o.portions || 1)), 0);
  const coTarget = config?.coTarget ?? 600;

  // Filtered Menu
  const filteredMenu = useMemo(() => {
    if (!menuItems) return [];
    const q = menuSearch.trim().toLowerCase();
    return menuItems.filter((item) => {
      if (!item.available) return false;
      const matchCat = menuCat === "semua" || item.category === menuCat;
      const matchSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.desc.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [menuItems, menuCat, menuSearch]);

  const resolvedCart = useMemo(() => {
    if (!menuItems) return [];
    return cart
      .map((line) => {
        const m = menuItems.find((x) => x.slug === line.menuSlug);
        if (!m) return null;
        return { ...m, qty: line.qty, lineTotal: m.price * line.qty };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [cart, menuItems]);

  const cartItemCount = resolvedCart.reduce((s, i) => s + i.qty, 0);
  const cartTotal = resolvedCart.reduce((s, i) => s + i.lineTotal, 0);

  // Filtered Orders for Board
  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return allOrders.filter((o) => {
      const matchCh = channelFilter === "ALL" || o.channel === channelFilter;
      const matchQ =
        !q ||
        o.code.toLowerCase().includes(q) ||
        o.customer.toLowerCase().includes(q);
      return matchCh && matchQ;
    });
  }, [allOrders, channelFilter, orderSearch]);

  function adjustCart(menuSlug: string, delta: number) {
    setCart((prev) => {
      const idx = prev.findIndex((c) => c.menuSlug === menuSlug);
      if (idx === -1 && delta > 0) return [...prev, { menuSlug, qty: delta }];
      if (idx === -1) return prev;
      const next = prev[idx].qty + delta;
      if (next <= 0) return prev.filter((c) => c.menuSlug !== menuSlug);
      return prev.map((c, i) => (i === idx ? { ...c, qty: next } : c));
    });
  }

  async function handleCreateStaffOrder() {
    if (cart.length === 0 || submittingOrder) return;
    setSubmittingOrder(true);
    try {
      const res = await createStaffOrder({
        channel: draftChannel,
        customer: customerName.trim(),
        pickupSlot,
        fulfillment,
        deliveryAddress:
          fulfillment === "Delivery Order" ? deliveryAddress.trim() : undefined,
        deliveryPhone:
          fulfillment === "Delivery Order" ? deliveryPhone.trim() : undefined,
        sauce,
        note: orderNote.trim(),
        items: cart,
      });
      setCart([]);
      setCustomerName("");
      setDeliveryAddress("");
      setDeliveryPhone("");
      setOrderNote("");
      setStatusFilter("AKTIF");
      notify(`Pesanan #${res.code} masuk ke daftar Pesanan`);
      setActiveView("orders");
    } finally {
      setSubmittingOrder(false);
    }
  }

  async function handleOpenOrderCard(order: (typeof allOrders)[number]) {
    if (order.status === "masuk") {
      await startPackingMut({ orderId: order._id });
      setSelectedPackingId(order._id);
      setActiveView("packing");
    } else if (order.status === "packing") {
      setSelectedPackingId(order._id);
      setActiveView("packing");
    } else if (order.status === "siap_bayar") {
      setSelectedCashierId(order._id);
      setCashReceived("");
      setActiveView("cashier");
    } else {
      setReceiptOrderId(order._id);
    }
  }

  async function handleSendToCashier(orderId: Id<"orders">, code: string) {
    const res = await sendToCashierMut({ orderId });
    if (res.ok) {
      setSelectedCashierId(orderId);
      setCashReceived("");
      notify(`#${code} lolos ceklis dan dikirim ke Kasir`);
      setActiveView("cashier");
    }
  }

  async function handleCompleteCashier(order: (typeof allOrders)[number]) {
    const total = getOrderTotal(order.items);
    const isPrepaid = order.paymentStatus === "lunas";
    const paid = cashierMethod === "Tunai" ? Number(cashReceived) || total : total;

    const res = await completeCashierMut({
      orderId: order._id,
      paymentMethod: isPrepaid ? order.paymentMethod : cashierMethod,
      paidAmount: isPrepaid ? order.paidAmount : paid,
    });
    if (res.ok) {
      setCashReceived("");
      setReceiptOrderId(order._id);
      notify(
        isPrepaid
          ? `Pesanan #${order.code} selesai diserahkan`
          : `Transaksi #${order.code} lunas via ${cashierMethod}`
      );
    }
  }

  async function handleResetDemo() {
    await resetDemoMut();
    setSelectedPackingId(null);
    setSelectedCashierId(null);
    setCashReceived("");
    setResetModalOpen(false);
    notify("Seluruh pesanan berhasil direset");
  }

  async function handleLogout() {
    if (token) {
      await logoutMut({ token }).catch(() => {});
    }
    localStorage.removeItem(STAFF_TOKEN_KEY);
    router.replace("/login");
  }

  function openCreateMenuModal() {
    setEditingMenuId(null);
    setFormMenuName("");
    setFormMenuCat(dynamicCategories[0]?.slug ?? "paket");
    setFormMenuPrice("15000");
    setFormMenuPortions("1");
    setFormMenuDesc("");
    setFormMenuImageUrl("");
    setFormMenuStorageId(null);
    setFormMenuPreviewUrl(null);
    setFormMenuClearedImage(false);
    setFormMenuAvail(true);
    setMenuModalOpen(true);
  }

  function openEditMenuModal(item: NonNullable<typeof menuItems>[number]) {
    setEditingMenuId(item._id);
    setFormMenuName(item.name);
    setFormMenuCat(item.category);
    setFormMenuPrice(String(item.price));
    setFormMenuPortions(String(item.portions));
    setFormMenuDesc(item.desc);
    setFormMenuImageUrl(item.imageUrl ?? "");
    setFormMenuStorageId(null);
    setFormMenuPreviewUrl(item.resolvedImage ?? null);
    setFormMenuClearedImage(false);
    setFormMenuAvail(item.available);
    setMenuModalOpen(true);
  }

  async function handleUploadMenuPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const uploadUrl = await generateUploadUrlMut();
      const res = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": file.type || "image/jpeg" },
        body: file,
      });
      if (!res.ok) throw new Error("Upload gagal");
      const { storageId } = (await res.json()) as { storageId: Id<"_storage"> };
      setFormMenuStorageId(storageId);
      setFormMenuPreviewUrl(URL.createObjectURL(file));
      notify("Foto menu berhasil diunggah");
    } catch {
      notify("Gagal mengunggah foto menu");
    } finally {
      setUploadingPhoto(false);
      e.target.value = "";
    }
  }

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!newCatName.trim() || addingCat) return;
    setAddingCat(true);
    try {
      const res = await createCategoryMut({ name: newCatName.trim() });
      if (!res.ok) {
        notify(res.error);
      } else {
        setNewCatName("");
        notify(`Kategori "${res.name}" ditambahkan`);
      }
    } finally {
      setAddingCat(false);
    }
  }

  async function handleDeleteCategory(id: Id<"menuCategories">, slug: string) {
    const res = await deleteCategoryMut({ id });
    if (!res.ok) {
      notify(res.error);
      return;
    }
    if (manageCat === slug) setManageCat("semua");
    if (menuCat === slug) setMenuCat("semua");
    notify(`Kategori "${res.name}" dihapus`);
  }

  async function handleSaveMenu(e: React.FormEvent) {
    e.preventDefault();
    if (!formMenuName.trim() || savingMenu) return;
    setSavingMenu(true);
    try {
      const payload = {
        name: formMenuName.trim(),
        category: formMenuCat,
        price: Number(formMenuPrice) || 0,
        portions: Number(formMenuPortions) || 0,
        desc: formMenuDesc.trim(),
        imageUrl: formMenuStorageId ? undefined : formMenuImageUrl.trim() || undefined,
        imageStorageId: formMenuStorageId ?? undefined,
        available: formMenuAvail,
      };
      if (editingMenuId) {
        await updateMenuMut({
          id: editingMenuId,
          ...payload,
          clearStorageImage:
            formMenuClearedImage ||
            (!formMenuStorageId && Boolean(formMenuImageUrl.trim())),
        });
        notify(`Menu "${payload.name}" diperbarui`);
      } else {
        await createMenuMut(payload);
        notify(`Menu "${payload.name}" ditambahkan`);
      }
      setMenuModalOpen(false);
    } finally {
      setSavingMenu(false);
    }
  }

  async function handleConfirmDeleteMenu() {
    if (!deleteTarget) return;
    await deleteMenuMut({ id: deleteTarget.id });
    notify(`Menu "${deleteTarget.name}" dihapus`);
    setDeleteTarget(null);
  }

  // Skeleton Loading while checking staff session
  if (token === undefined || session === undefined) {
    return <PosShellSkeleton />;
  }

  if (!token || session === null) {
    return null;
  }

  const draftCode =
    draftChannel === "WEB"
      ? `#WB-${config?.nextWebSeq ?? 101}`
      : `#DI-${config?.nextDiSeq ?? 201}`;

  const labelOrder = labelOrderId
    ? allOrders.find((o) => o._id === labelOrderId) ?? null
    : null;
  const receiptOrder = receiptOrderId
    ? allOrders.find((o) => o._id === receiptOrderId) ?? null
    : null;

  return (
    <div className="app-shell">
      {/* Left M3 Navigation Rail with Bouncy Pill Indicator */}
      <aside className="nav-rail" aria-label="Navigasi POS Staf">
        <div className="brand-mark">
          <div className="brand-emblem">
            <WigunaEmblem />
          </div>
          <span className="brand-name">Wiguna</span>
        </div>

        <LayoutGroup id="m3-pos-nav-rail">
          <nav className="rail-nav" role="tablist" aria-label="Stasiun Kerja">
            <motion.button
              type="button"
              role="tab"
              whileTap={{ scale: 0.94 }}
              aria-selected={activeView === "pos"}
              className={`rail-item ${activeView === "pos" ? "is-active" : ""}`}
              onClick={() => setActiveView("pos")}
            >
              <span className="rail-icon-pill">
                {activeView === "pos" && (
                  <motion.span
                    layoutId="m3-pos-rail-pill"
                    className="rail-pill-bg"
                    transition={M3_BOUNCY}
                  />
                )}
                <MenuGridIcon filled={activeView === "pos"} />
              </span>
              <span className="rail-label">Menu</span>
            </motion.button>

            <motion.button
              type="button"
              role="tab"
              whileTap={{ scale: 0.94 }}
              aria-selected={activeView === "orders"}
              className={`rail-item ${activeView === "orders" ? "is-active" : ""}`}
              onClick={() => setActiveView("orders")}
            >
              <span className="rail-icon-pill">
                {activeView === "orders" && (
                  <motion.span
                    layoutId="m3-pos-rail-pill"
                    className="rail-pill-bg"
                    transition={M3_BOUNCY}
                  />
                )}
                <BoardIcon filled={activeView === "orders"} />
                {masukOrders.length + packingOrders.length + readyOrders.length > 0 && (
                  <span className="rail-badge">
                    {masukOrders.length + packingOrders.length + readyOrders.length}
                  </span>
                )}
              </span>
              <span className="rail-label">Pesanan</span>
            </motion.button>

            <motion.button
              type="button"
              role="tab"
              whileTap={{ scale: 0.94 }}
              aria-selected={activeView === "packing"}
              className={`rail-item ${activeView === "packing" ? "is-active" : ""}`}
              onClick={() => setActiveView("packing")}
            >
              <span className="rail-icon-pill">
                {activeView === "packing" && (
                  <motion.span
                    layoutId="m3-pos-rail-pill"
                    className="rail-pill-bg"
                    transition={M3_BOUNCY}
                  />
                )}
                <PackingIcon filled={activeView === "packing"} />
                {packingQueue.length > 0 && (
                  <span className="rail-badge rail-badge--amber">
                    {packingQueue.length}
                  </span>
                )}
              </span>
              <span className="rail-label">Packing</span>
            </motion.button>

            <motion.button
              type="button"
              role="tab"
              whileTap={{ scale: 0.94 }}
              aria-selected={activeView === "cashier"}
              className={`rail-item ${activeView === "cashier" ? "is-active" : ""}`}
              onClick={() => setActiveView("cashier")}
            >
              <span className="rail-icon-pill">
                {activeView === "cashier" && (
                  <motion.span
                    layoutId="m3-pos-rail-pill"
                    className="rail-pill-bg"
                    transition={M3_BOUNCY}
                  />
                )}
                <CashierIcon filled={activeView === "cashier"} />
                {readyOrders.length > 0 && (
                  <span className="rail-badge rail-badge--mint">
                    {readyOrders.length}
                  </span>
                )}
              </span>
              <span className="rail-label">Kasir</span>
            </motion.button>

            {session.role === "admin" && (
              <motion.button
                type="button"
                role="tab"
                whileTap={{ scale: 0.94 }}
                aria-selected={activeView === "manage_menu"}
                className={`rail-item ${activeView === "manage_menu" ? "is-active" : ""}`}
                onClick={() => setActiveView("manage_menu")}
              >
                <span className="rail-icon-pill">
                  {activeView === "manage_menu" && (
                    <motion.span
                      layoutId="m3-pos-rail-pill"
                      className="rail-pill-bg"
                      transition={M3_BOUNCY}
                    />
                  )}
                  <ManageMenuIcon filled={activeView === "manage_menu"} />
                </span>
                <span className="rail-label">Kelola</span>
              </motion.button>
            )}
          </nav>
        </LayoutGroup>

        <div className="rail-footer">
          <Link
            href="/"
            target="_blank"
            className="rail-utility"
            title="Buka Website Pemesanan Pelanggan"
          >
            <GlobeIcon />
            <span className="rail-utility-label">Web</span>
          </Link>
          {session.role === "admin" && (
            <button
              type="button"
              className="rail-utility"
              onClick={() => setResetModalOpen(true)}
              title="Kosongkan seluruh pesanan harian"
            >
              <ResetIcon />
              <span className="rail-utility-label">Reset</span>
            </button>
          )}
          <button
            type="button"
            className="rail-utility"
            onClick={handleLogout}
            title="Keluar dari akun staf"
          >
            <LogoutIcon />
            <span className="rail-utility-label">Keluar</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="workspace">
        <header className="topbar">
          <h1 className="view-title">{VIEW_TITLES[activeView]}</h1>
          <div className="topbar-right">
            <div className="co-summary-inline">
              <span className="co-inline-label">Captain Order</span>
              <strong className="co-inline-val mono">
                {coDonePortions} / {coTarget} porsi
              </strong>
            </div>
            <span className="staff-pill">{session.name}</span>
            <span className="clock-text mono">{clock}</span>
          </div>
        </header>

        {/* VIEW 1: POS MENU INPUT */}
        {activeView === "pos" && (
          <main className="pos-layout view-enter">
            <section className="pos-catalog" aria-label="Katalog Menu">
              <div className="catalog-toolbar">
                <LayoutGroup id="m3-pos-menu-cat">
                  <div className="segmented" role="tablist" aria-label="Kategori Menu">
                    {[
                      { slug: "semua", name: "Semua" },
                      ...dynamicCategories.map((c) => ({ slug: c.slug, name: c.name })),
                    ].map((tab) => (
                      <button
                        key={tab.slug}
                        type="button"
                        role="tab"
                        aria-selected={menuCat === tab.slug}
                        className={`seg-btn ${menuCat === tab.slug ? "is-active" : ""}`}
                        onClick={() => setMenuCat(tab.slug)}
                      >
                        {menuCat === tab.slug && (
                          <motion.span
                            layoutId="m3-pos-menu-cat-pill"
                            className="seg-pill-bg"
                            transition={M3_BOUNCY}
                          />
                        )}
                        {tab.name}
                      </button>
                    ))}
                  </div>
                </LayoutGroup>
                <div className="search-field">
                  <SearchIcon />
                  <input
                    type="search"
                    value={menuSearch}
                    onChange={(e) => setMenuSearch(e.target.value)}
                    placeholder="Cari menu..."
                    aria-label="Cari menu"
                  />
                  {menuSearch && (
                    <button
                      type="button"
                      className="search-clear-btn"
                      aria-label="Hapus pencarian"
                      onClick={() => setMenuSearch("")}
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>

              <div className="menu-grid">
                {!menuItems ? (
                  <MenuGridSkeleton count={6} />
                ) : filteredMenu.map((item) => {
                  const qty = cart.find((c) => c.menuSlug === item.slug)?.qty ?? 0;
                  return (
                    <article
                      key={item._id}
                      className={`menu-tile ${qty > 0 ? "is-in-cart" : ""}`}
                      onClick={() => adjustCart(item.slug, 1)}
                    >
                      <div className="menu-thumb-wrap">
                        {item.resolvedImage ? (
                          <img
                            src={item.resolvedImage}
                            alt={item.name}
                            className="menu-thumb"
                            loading="lazy"
                          />
                        ) : (
                          <div className="menu-thumb-fallback">
                            <WigunaEmblem className="w-8 h-8" />
                          </div>
                        )}
                      </div>
                      <div className="menu-body">
                        <h2 className="menu-name">{item.name}</h2>
                        <p className="menu-desc">{item.desc}</p>
                        <div className="menu-tile-bottom">
                          <span className="menu-price mono">{formatRp(item.price)}</span>
                          {qty > 0 ? (
                            <div
                              className="stepper"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                className="stepper-btn"
                                aria-label={`Kurangi ${item.name}`}
                                onClick={() => adjustCart(item.slug, -1)}
                              >
                                −
                              </button>
                              <span className="stepper-val mono">{qty}</span>
                              <button
                                type="button"
                                className="stepper-btn"
                                aria-label={`Tambah ${item.name}`}
                                onClick={() => adjustCart(item.slug, 1)}
                              >
                                +
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              className="btn-add-tile"
                              onClick={(e) => {
                                e.stopPropagation();
                                adjustCart(item.slug, 1);
                              }}
                            >
                              + Tambah
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            <aside className="pos-ticket" aria-label="Tiket Pesanan Baru">
              <div className="ticket-header">
                <div className="ticket-title-group">
                  <h2 className="panel-title">Pesanan Baru</h2>
                  <span className="ticket-code mono">{draftCode}</span>
                </div>
                <button
                  type="button"
                  className="btn-ghost-sm"
                  onClick={() => setCart([])}
                >
                  Kosongkan
                </button>
              </div>

              <div className="ticket-form">
                <LayoutGroup id="m3-pos-draft-channel">
                  <div className="channel-group" role="radiogroup" aria-label="Sumber Pesanan">
                    <button
                      type="button"
                      className={`channel-btn ${draftChannel === "DI" ? "is-selected" : ""}`}
                      onClick={() => {
                        setDraftChannel("DI");
                        setFulfillment("Makan di Tempat");
                      }}
                    >
                      {draftChannel === "DI" && (
                        <motion.span
                          layoutId="m3-pos-channel-pill"
                          className="channel-pill-bg"
                          transition={M3_BOUNCY}
                        />
                      )}
                      Langsung
                    </button>
                    <button
                      type="button"
                      className={`channel-btn ${draftChannel === "WEB" ? "is-selected" : ""}`}
                      onClick={() => {
                        setDraftChannel("WEB");
                        setFulfillment("Bawa Pulang");
                      }}
                    >
                      {draftChannel === "WEB" && (
                        <motion.span
                          layoutId="m3-pos-channel-pill"
                          className="channel-pill-bg"
                          transition={M3_BOUNCY}
                        />
                      )}
                      Website
                    </button>
                  </div>
                </LayoutGroup>

                <div className="form-row">
                  <div className="field">
                    <label htmlFor="posCustName">Nama Pemesan</label>
                    <input
                      id="posCustName"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Ibu Sari / Meja 3"
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="posSauce">Bumbu Kacang</label>
                    <M3Select
                      id="posSauce"
                      value={sauce}
                      onChange={setSauce}
                      options={SAUCE_SELECT_OPTIONS}
                      ariaLabel="Pilih Bumbu Kacang"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  className="disclosure-btn"
                  aria-expanded={showExtra}
                  onClick={() => setShowExtra((s) => !s)}
                >
                  {showExtra
                    ? "− Sembunyikan jadwal & catatan"
                    : "+ Tambah jadwal, delivery & catatan"}
                </button>

                {showExtra && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    <div className="form-row">
                      <div className="field">
                        <label htmlFor="posSlot">Jam Ambil</label>
                        <M3Select
                          id="posSlot"
                          value={pickupSlot}
                          onChange={setPickupSlot}
                          options={SLOT_SELECT_OPTIONS}
                          ariaLabel="Pilih Jam Ambil"
                        />
                      </div>
                      <div className="field">
                        <label htmlFor="posFulfill">Pengambilan</label>
                        <M3Select
                          id="posFulfill"
                          value={fulfillment}
                          onChange={setFulfillment}
                          options={FULFILL_SELECT_OPTIONS}
                          ariaLabel="Pilih Cara Pengambilan"
                        />
                      </div>
                    </div>
                    {fulfillment === "Delivery Order" && (
                      <div className="delivery-fields">
                        <div className="field">
                          <label htmlFor="posDelivAddr">Alamat Pengantaran</label>
                          <input
                            id="posDelivAddr"
                            type="text"
                            value={deliveryAddress}
                            onChange={(e) => setDeliveryAddress(e.target.value)}
                            placeholder="Alamat tujuan kurir"
                          />
                        </div>
                        <div className="field">
                          <label htmlFor="posDelivPhone">No. HP / WhatsApp</label>
                          <input
                            id="posDelivPhone"
                            type="tel"
                            value={deliveryPhone}
                            onChange={(e) => setDeliveryPhone(e.target.value)}
                            placeholder="0812-xxxx-xxxx"
                          />
                        </div>
                      </div>
                    )}
                    <div className="field">
                      <label htmlFor="posNote">Catatan</label>
                      <input
                        id="posNote"
                        type="text"
                        value={orderNote}
                        onChange={(e) => setOrderNote(e.target.value)}
                        placeholder="Contoh: Tambah jeruk limau"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="cart-list">
                {resolvedCart.length === 0 ? (
                  <div className="cart-empty">
                    <strong>Belum ada item dipilih</strong>
                    <p>Ketuk menu di sebelah kiri untuk menambahkan ke pesanan.</p>
                  </div>
                ) : (
                  resolvedCart.map((it) => (
                    <div key={it.slug} className="cart-row">
                      <div className="cart-row-info">
                        <span className="cart-row-name">{it.name}</span>
                        <span className="cart-row-sub mono">
                          {it.qty} × {formatRp(it.price)}
                        </span>
                      </div>
                      <div className="cart-row-right">
                        <div className="stepper">
                          <button
                            type="button"
                            className="stepper-btn"
                            aria-label={`Kurangi ${it.name}`}
                            onClick={() => adjustCart(it.slug, -1)}
                          >
                            −
                          </button>
                          <span className="stepper-val mono">{it.qty}</span>
                          <button
                            type="button"
                            className="stepper-btn"
                            aria-label={`Tambah ${it.name}`}
                            onClick={() => adjustCart(it.slug, 1)}
                          >
                            +
                          </button>
                        </div>
                        <span className="cart-row-total mono">
                          {formatRp(it.lineTotal)}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="ticket-footer">
                <div className="summary-total">
                  <div>
                    <span className="summary-label">Total</span>
                    <span className="summary-count mono">{cartItemCount} item</span>
                  </div>
                  <strong className="summary-price mono">
                    {formatRp(cartTotal)}
                  </strong>
                </div>
                <button
                  type="button"
                  className="btn-primary btn-block"
                  disabled={resolvedCart.length === 0 || submittingOrder}
                  onClick={handleCreateStaffOrder}
                >
                  <span>
                    {submittingOrder ? "Mengirim..." : "Kirim ke Pesanan"}
                  </span>
                  <ArrowRightIcon />
                </button>
              </div>
            </aside>
          </main>
        )}

        {/* VIEW 2: DAFTAR PESANAN (CLEAN LIST WITH STATUS BADGES, CLICKABLE ROWS) */}
        {activeView === "orders" && (
          <main className="view-enter" style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0, overflow: "hidden" }}>
            <div className="board-toolbar">
              <div className="board-toolbar-left">
                <LayoutGroup id="m3-pos-order-status">
                  <div className="segmented" role="tablist" aria-label="Filter Status Pesanan">
                    {(
                      [
                        ["AKTIF", `Aktif (${filteredOrders.filter((o) => o.status !== "selesai").length})`],
                        ["masuk", `Masuk (${filteredOrders.filter((o) => o.status === "masuk").length})`],
                        ["packing", `Dipacking (${filteredOrders.filter((o) => o.status === "packing").length})`],
                        ["siap_bayar", `Siap Bayar (${filteredOrders.filter((o) => o.status === "siap_bayar").length})`],
                        ["selesai", `Selesai (${filteredOrders.filter((o) => o.status === "selesai").length})`],
                      ] as const
                    ).map(([val, label]) => (
                      <button
                        key={val}
                        type="button"
                        role="tab"
                        aria-selected={statusFilter === val}
                        className={`seg-btn ${statusFilter === val ? "is-active" : ""}`}
                        onClick={() => setStatusFilter(val)}
                      >
                        {statusFilter === val && (
                          <motion.span
                            layoutId="m3-pos-order-status-pill"
                            className="seg-pill-bg"
                            transition={M3_BOUNCY}
                          />
                        )}
                        {label}
                      </button>
                    ))}
                  </div>
                </LayoutGroup>

                <div className="filter-pills" role="group" aria-label="Filter Sumber">
                  {(
                    [
                      ["ALL", "Semua"],
                      ["WEB", "Website"],
                      ["DI", "Langsung"],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      className={`filter-pill ${channelFilter === val ? "is-active" : ""}`}
                      onClick={() => setChannelFilter(val)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="board-toolbar-right">
                <div className="search-field search-field--sm">
                  <SearchIcon />
                  <input
                    type="search"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Cari pesanan..."
                    aria-label="Cari pesanan"
                  />
                  {orderSearch && (
                    <button
                      type="button"
                      className="search-clear-btn"
                      aria-label="Hapus pencarian"
                      onClick={() => setOrderSearch("")}
                    >
                      ×
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  className="btn-primary-sm"
                  onClick={() => setActiveView("pos")}
                >
                  + Pesanan
                </button>
              </div>
            </div>

            {(() => {
              const displayedOrders = filteredOrders.filter((o) =>
                statusFilter === "AKTIF"
                  ? o.status !== "selesai"
                  : o.status === statusFilter
              );

              const statusBadgeMap = {
                masuk: { label: "Order Masuk", cls: "badge-blue" },
                packing: { label: "Sedang Dipacking", cls: "badge-amber" },
                siap_bayar: { label: "Siap Bayar / Ambil", cls: "badge-green" },
                selesai: { label: "Selesai", cls: "badge-muted" },
              } as const;

              return (
                <div className="order-list-wrap">
                  {!orders ? (
                    <OrderListSkeleton count={4} />
                  ) : displayedOrders.length === 0 ? (
                    <div className="empty-station" style={{ marginTop: 40 }}>
                      <h3>Belum ada pesanan</h3>
                      <p>
                        Pesanan baru dari Website pelanggan atau input kasir akan
                        muncul otomatis di daftar ini.
                      </p>
                      <button
                        type="button"
                        className="btn-primary-sm"
                        onClick={() => setActiveView("pos")}
                      >
                        Input Pesanan Baru
                      </button>
                    </div>
                  ) : (
                    <div className="order-list-card">
                      {displayedOrders.map((order) => {
                        const total = getOrderTotal(order.items);
                        const stats = getChecklistStats(order);
                        const stInfo = statusBadgeMap[order.status];
                        const itemsSummary = order.items
                          .map((it) => `${it.qty}× ${it.name}`)
                          .join(", ");

                        const actionLabel =
                          order.status === "masuk"
                            ? "Mulai Packing →"
                            : order.status === "packing"
                            ? `Ceklis ${stats.checked}/${stats.total} →`
                            : order.status === "siap_bayar"
                            ? order.paymentStatus === "lunas"
                              ? "Serahkan →"
                              : "Proses Kasir →"
                            : "Lihat Struk";

                        return (
                          <div
                            key={order._id}
                            className="order-list-row"
                            role="button"
                            tabIndex={0}
                            onClick={() => handleOpenOrderCard(order)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                handleOpenOrderCard(order);
                              }
                            }}
                          >
                            <div className="olr-left">
                              <div className="olr-id-line">
                                <strong className="order-id mono">
                                  #{order.code}
                                </strong>
                                <span className={stInfo.cls}>
                                  {stInfo.label}
                                </span>
                                <span
                                  className={`channel-tag channel-tag--${order.channel}`}
                                >
                                  {getChannelLabel(order.channel)}
                                  {order.paymentStatus === "lunas"
                                    ? " • Lunas"
                                    : ""}
                                </span>
                              </div>
                              <div className="olr-customer-line">
                                <strong className="olr-customer">
                                  {order.customer}
                                </strong>
                                <span className="olr-meta">
                                  {order.fulfillment} • {order.pickupSlot} •{" "}
                                  {order.createdAtText} WIB
                                </span>
                              </div>
                              <p className="olr-items">
                                {itemsSummary}
                                {" — "}
                                <span>{order.sauce}</span>
                                {order.note ? ` (${order.note})` : ""}
                                {order.fulfillment === "Delivery Order" &&
                                  order.deliveryAddress
                                  ? ` • Antar: ${order.deliveryAddress}${
                                      order.deliveryPhone
                                        ? ` (${order.deliveryPhone})`
                                        : ""
                                    }`
                                  : ""}
                              </p>
                            </div>

                            <div className="olr-right">
                              <strong className="olr-total mono">
                                {formatRp(total)}
                              </strong>
                              <span
                                className={`card-action-btn ${
                                  order.status === "packing"
                                    ? "card-action-btn--amber"
                                    : ""
                                }`}
                              >
                                {actionLabel}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}
          </main>
        )}

        {/* VIEW 3: TIKET CEKLIS PACKING (SCROLLABLE CHECKLIST + PINNED HEADER/FOOTER) */}
        {activeView === "packing" && (
          <main className="split-station view-enter">
            <section className="station-queue" aria-label="Antrean Packing">
              <div className="station-queue-head">
                <h2>Antrean Packing</h2>
                <span className="queue-counter mono">{packingQueue.length}</span>
              </div>
              <div className="queue-list">
                {packingQueue.length === 0 ? (
                  <div className="col-empty">Semua pesanan selesai dipacking.</div>
                ) : (
                  packingQueue.map((order) => {
                    const stats = getChecklistStats(order);
                    const selected = activePackingOrder?._id === order._id;
                    return (
                      <button
                        key={order._id}
                        type="button"
                        className={`queue-item ${selected ? "is-selected" : ""}`}
                        onClick={async () => {
                          setSelectedPackingId(order._id);
                          if (order.status === "masuk") {
                            await startPackingMut({ orderId: order._id });
                          }
                        }}
                      >
                        <div className="queue-item-top">
                          <span className="order-id mono">#{order.code}</span>
                          <span className={`channel-tag channel-tag--${order.channel}`}>
                            {getChannelLabel(order.channel)}
                          </span>
                        </div>
                        <span className="queue-item-name">{order.customer}</span>
                        <div className="queue-item-meta">
                          <span>{order.pickupSlot}</span>
                          <strong className="mono">
                            {stats.checked}/{stats.total} cek
                          </strong>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </section>

            <section className="station-detail" aria-label="Detail Ceklis Packing">
              {!activePackingOrder ? (
                <div className="empty-station">
                  <h3>Antrean Packing Kosong</h3>
                  <p>Seluruh pesanan sudah diverifikasi dan diteruskan ke kasir.</p>
                  <button
                    type="button"
                    className="btn-primary-sm"
                    onClick={() => setActiveView("pos")}
                  >
                    Buat Pesanan Baru
                  </button>
                </div>
              ) : (() => {
                const stats = getChecklistStats(activePackingOrder);
                const pct = Math.round((stats.checked / stats.total) * 100);
                return (
                  <div className="slip-container">
                    <header className="slip-header">
                      <div>
                        <div className="slip-title-row">
                          <h2 className="slip-code mono">
                            #{activePackingOrder.code}
                          </h2>
                          <span
                            className={`channel-tag channel-tag--${activePackingOrder.channel}`}
                          >
                            {getChannelLabel(activePackingOrder.channel)}
                            {activePackingOrder.paymentStatus === "lunas"
                              ? " • Lunas"
                              : ""}
                          </span>
                        </div>
                        <p className="slip-customer">
                          {activePackingOrder.customer}
                        </p>
                        <div className="slip-submeta">
                          {activePackingOrder.fulfillment} •{" "}
                          {activePackingOrder.pickupSlot}
                          {activePackingOrder.fulfillment === "Delivery Order" &&
                            activePackingOrder.deliveryAddress && (
                              <>
                                <br />
                                Alamat: {activePackingOrder.deliveryAddress}
                                {activePackingOrder.deliveryPhone
                                  ? ` • ${activePackingOrder.deliveryPhone}`
                                  : ""}
                              </>
                            )}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn-secondary-sm"
                        onClick={() => setLabelOrderId(activePackingOrder._id)}
                      >
                        Label Kemasan
                      </button>
                    </header>

                    <div className="slip-progress-area">
                      <span
                        className={`slip-progress-text mono ${
                          stats.complete ? "is-complete" : ""
                        }`}
                      >
                        {stats.checked}/{stats.total} Terverifikasi
                      </span>
                      <div className="progress-track" aria-hidden="true">
                        <div
                          className="progress-fill"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    <div
                      className="checklist-rows"
                      role="group"
                      aria-label="Ceklis isi kemasan"
                    >
                      {activePackingOrder.items.map((item, idx) => (
                        <button
                          key={`${item.menuSlug}-${idx}`}
                          type="button"
                          className={`check-row ${item.checked ? "is-checked" : ""}`}
                          aria-pressed={item.checked}
                          onClick={() =>
                            toggleItemMut({
                              orderId: activePackingOrder._id,
                              itemIndex: idx,
                            })
                          }
                        >
                          <span className="check-box" aria-hidden="true">
                            {item.checked && <CheckIcon />}
                          </span>
                          <span className="check-content">
                            <span className="check-title">{item.name}</span>
                            <span className="check-sub">
                              {item.checked
                                ? "Sudah diperiksa"
                                : "Ketuk untuk verifikasi"}
                            </span>
                          </span>
                          <span className="check-qty mono">{item.qty}×</span>
                        </button>
                      ))}

                      <button
                        type="button"
                        className={`check-row ${
                          activePackingOrder.sauceChecked ? "is-checked" : ""
                        }`}
                        aria-pressed={activePackingOrder.sauceChecked}
                        onClick={() =>
                          toggleSauceMut({ orderId: activePackingOrder._id })
                        }
                      >
                        <span className="check-box" aria-hidden="true">
                          {activePackingOrder.sauceChecked && <CheckIcon />}
                        </span>
                        <span className="check-content">
                          <span className="check-title">
                            {activePackingOrder.sauce}
                          </span>
                          <span className="check-sub">
                            {activePackingOrder.note ||
                              "Pastikan jenis bumbu sesuai permintaan"}
                          </span>
                        </span>
                        <span className="check-qty">Wajib</span>
                      </button>
                    </div>

                    <footer className="slip-footer">
                      <p className="gate-hint">
                        {stats.complete
                          ? "Semua item cocok. Pesanan siap dikirim ke kasir."
                          : `Centang ${stats.total - stats.checked} item lagi untuk mengirim ke kasir.`}
                      </p>
                      <div className="slip-footer-actions">
                        {!stats.complete && (
                          <button
                            type="button"
                            className="btn-secondary-sm"
                            onClick={() =>
                              checkAllMut({ orderId: activePackingOrder._id })
                            }
                          >
                            Centang Semua
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn-primary"
                          disabled={!stats.complete}
                          onClick={() =>
                            handleSendToCashier(
                              activePackingOrder._id,
                              activePackingOrder.code
                            )
                          }
                        >
                          <span>Kirim ke Kasir</span>
                        </button>
                      </div>
                    </footer>
                  </div>
                );
              })()}
            </section>
          </main>
        )}

        {/* VIEW 4: KASIR & SERAH TERIMA */}
        {activeView === "cashier" && (
          <main className="split-station view-enter">
            <section className="station-queue" aria-label="Pesanan Siap Bayar">
              <div className="station-queue-head">
                <h2>Siap Bayar / Ambil</h2>
                <span className="queue-counter mono">{readyOrders.length}</span>
              </div>
              <div className="queue-list">
                {readyOrders.length === 0 ? (
                  <div className="col-empty">Belum ada pesanan siap bayar.</div>
                ) : (
                  readyOrders.map((order) => {
                    const selected = activeCashierOrder?._id === order._id;
                    return (
                      <button
                        key={order._id}
                        type="button"
                        className={`queue-item ${selected ? "is-selected" : ""}`}
                        onClick={() => {
                          setSelectedCashierId(order._id);
                          setCashReceived("");
                        }}
                      >
                        <div className="queue-item-top">
                          <span className="order-id mono">#{order.code}</span>
                          <span className="badge-green">
                            {order.paymentStatus === "lunas"
                              ? "Lunas Web"
                              : "Lolos Ceklis"}
                          </span>
                        </div>
                        <span className="queue-item-name">{order.customer}</span>
                        <div className="queue-item-meta">
                          <span>{getChannelLabel(order.channel)}</span>
                          <strong className="mono">
                            {formatRp(getOrderTotal(order.items))}
                          </strong>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </section>

            <section className="station-detail" aria-label="Pembayaran Kasir">
              {!activeCashierOrder ? (
                <div className="empty-station">
                  <h3>Semua Nota Sudah Selesai</h3>
                  <p>
                    Selesaikan ceklis pesanan di stasiun Packing agar nota masuk
                    ke Kasir.
                  </p>
                  <button
                    type="button"
                    className="btn-primary-sm"
                    onClick={() => setActiveView("packing")}
                  >
                    Buka Ceklis Packing
                  </button>
                </div>
              ) : (() => {
                const total = getOrderTotal(activeCashierOrder.items);
                const stats = getChecklistStats(activeCashierOrder);
                const isPrepaid = activeCashierOrder.paymentStatus === "lunas";
                const receivedNum = Number(cashReceived) || 0;
                const change = receivedNum - total;
                const canComplete =
                  isPrepaid ||
                  cashierMethod !== "Tunai" ||
                  receivedNum >= total;

                const nextRound = Math.ceil((total + 1000) / 10000) * 10000;
                const cashExtras = Array.from(
                  new Set([nextRound, 50000, 100000, 150000])
                )
                  .filter((v) => v > total)
                  .sort((a, b) => a - b)
                  .slice(0, 3);

                return (
                  <div className="slip-container">
                    <header className="slip-header">
                      <div>
                        <div className="slip-title-row">
                          <h2 className="slip-code mono">
                            #{activeCashierOrder.code}
                          </h2>
                          <span
                            className={`channel-tag channel-tag--${activeCashierOrder.channel}`}
                          >
                            {getChannelLabel(activeCashierOrder.channel)}
                          </span>
                        </div>
                        <p className="slip-customer">
                          {activeCashierOrder.customer}
                        </p>
                        <div className="slip-submeta">
                          {activeCashierOrder.fulfillment} •{" "}
                          {activeCashierOrder.sauce}
                          {activeCashierOrder.fulfillment === "Delivery Order" &&
                            activeCashierOrder.deliveryAddress && (
                              <>
                                <br />
                                Alamat: {activeCashierOrder.deliveryAddress}
                                {activeCashierOrder.deliveryPhone
                                  ? ` • ${activeCashierOrder.deliveryPhone}`
                                  : ""}
                              </>
                            )}
                        </div>
                      </div>
                      <span className="badge-green">
                        Packing {stats.checked}/{stats.total}
                      </span>
                    </header>

                    <div className="checkout-body">
                      <div className="bill-items">
                        {activeCashierOrder.items.map((it, idx) => (
                          <div key={idx} className="bill-line">
                            <span>
                              <strong>{it.qty}×</strong> {it.name}
                            </span>
                            <span className="mono">
                              {formatRp(it.qty * it.price)}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="bill-total-row">
                        <span className="bill-total-label">Total Tagihan</span>
                        <span className="bill-total-amount mono">
                          {formatRp(total)}
                        </span>
                      </div>

                      {isPrepaid ? (
                        <div className="pay-section">
                          <div className="prepaid-banner">
                            <strong>
                              Sudah Lunas via{" "}
                              {activeCashierOrder.paymentMethod || "Website"}
                            </strong>
                            <span>
                              Pembayaran sebesar{" "}
                              <strong className="mono">{formatRp(total)}</strong>{" "}
                              telah terverifikasi saat pemesanan. Tidak perlu
                              menagih ulang—cukup cocokkan kode tiket dan
                              serahkan pesanan.
                            </span>
                          </div>

                          <button
                            type="button"
                            className="btn-primary btn-block"
                            onClick={() =>
                              handleCompleteCashier(activeCashierOrder)
                            }
                          >
                            <CheckIcon />
                            <span>Serahkan Pesanan & Selesai</span>
                          </button>
                        </div>
                      ) : (
                        <div className="pay-section">
                          <div
                            className="pay-methods"
                            role="radiogroup"
                            aria-label="Metode Pembayaran"
                          >
                            {(["Tunai", "QRIS", "Transfer"] as const).map(
                              (m) => (
                                <button
                                  key={m}
                                  type="button"
                                  className={`pay-method-btn ${
                                    cashierMethod === m ? "is-selected" : ""
                                  }`}
                                  onClick={() => setCashierMethod(m)}
                                >
                                  {m}
                                </button>
                              )
                            )}
                          </div>

                          {cashierMethod === "Tunai" ? (
                            <>
                              <div className="cash-row">
                                <div className="field">
                                  <label htmlFor="cashReceivedInput">
                                    Uang Diterima (Rp)
                                  </label>
                                  <input
                                    id="cashReceivedInput"
                                    type="number"
                                    className="mono"
                                    min={0}
                                    step={500}
                                    value={cashReceived}
                                    onChange={(e) =>
                                      setCashReceived(e.target.value)
                                    }
                                    placeholder={String(total)}
                                  />
                                </div>
                                <div className="cash-presets">
                                  <button
                                    type="button"
                                    className="cash-preset-btn"
                                    onClick={() =>
                                      setCashReceived(String(total))
                                    }
                                  >
                                    Uang Pas
                                  </button>
                                  {cashExtras.map((v) => (
                                    <button
                                      key={v}
                                      type="button"
                                      className="cash-preset-btn"
                                      onClick={() => setCashReceived(String(v))}
                                    >
                                      {formatRp(v)}
                                    </button>
                                  ))}
                                </div>
                              </div>
                              <div
                                className={`cash-change-bar ${
                                  receivedNum > 0 && change < 0
                                    ? "is-short"
                                    : ""
                                }`}
                              >
                                <span>
                                  {receivedNum > 0 && change < 0
                                    ? "Kurang Bayar"
                                    : "Kembalian"}
                                </span>
                                <strong className="mono">
                                  {receivedNum === 0
                                    ? "Rp0"
                                    : formatRp(Math.abs(change))}
                                </strong>
                              </div>
                            </>
                          ) : cashierMethod === "QRIS" ? (
                            <div className="noncash-box">
                              <div className="qris-pattern">
                                <QrCodeIcon />
                              </div>
                              <div>
                                <strong>QRIS Siomay Wiguna</strong>
                                <p
                                  style={{
                                    margin: "4px 0 0",
                                    fontSize: 13,
                                    color: "var(--ink-secondary)",
                                  }}
                                >
                                  Minta pelanggan memindai QRIS sebesar{" "}
                                  <strong className="mono">
                                    {formatRp(total)}
                                  </strong>{" "}
                                  lalu tekan Tandai Lunas.
                                </p>
                              </div>
                            </div>
                          ) : (
                            <div className="noncash-box">
                              <div>
                                <strong>Transfer Bank BJB / BCA</strong>
                                <p
                                  style={{
                                    margin: "4px 0 0",
                                    fontSize: 13,
                                    color: "var(--ink-secondary)",
                                  }}
                                >
                                  a.n. Wiguna Igi — pastikan bukti transfer{" "}
                                  <strong className="mono">
                                    {formatRp(total)}
                                  </strong>{" "}
                                  sudah diterima.
                                </p>
                              </div>
                            </div>
                          )}

                          <button
                            type="button"
                            className="btn-primary btn-block"
                            disabled={!canComplete}
                            onClick={() =>
                              handleCompleteCashier(activeCashierOrder)
                            }
                          >
                            <span>Tandai Lunas & Cetak Struk</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}
            </section>
          </main>
        )}

        {/* VIEW 5: KELOLA MENU KEDAI & KATEGORI (ADMIN) */}
        {activeView === "manage_menu" && session.role === "admin" && (
          <main
            className="view-enter"
            style={{
              display: "flex",
              flexDirection: "column",
              flex: 1,
              minHeight: 0,
              overflow: "hidden",
            }}
          >
            <div className="board-toolbar">
              <div className="board-toolbar-left">
                <LayoutGroup id="m3-pos-manage-cat">
                  <div className="segmented" role="tablist" aria-label="Filter Kategori Kelola Menu">
                    {[
                      { slug: "semua", name: "Semua" },
                      ...dynamicCategories.map((c) => ({ slug: c.slug, name: c.name })),
                    ].map((tab) => (
                      <button
                        key={tab.slug}
                        type="button"
                        role="tab"
                        aria-selected={manageCat === tab.slug}
                        className={`seg-btn ${manageCat === tab.slug ? "is-active" : ""}`}
                        onClick={() => setManageCat(tab.slug)}
                      >
                        {manageCat === tab.slug && (
                          <motion.span
                            layoutId="m3-pos-manage-cat-pill"
                            className="seg-pill-bg"
                            transition={M3_BOUNCY}
                          />
                        )}
                        {tab.name}
                      </button>
                    ))}
                  </div>
                </LayoutGroup>
              </div>

              <div className="board-toolbar-right">
                <div className="search-field search-field--sm">
                  <SearchIcon />
                  <input
                    type="search"
                    value={manageSearch}
                    onChange={(e) => setManageSearch(e.target.value)}
                    placeholder="Cari menu..."
                    aria-label="Cari menu untuk dikelola"
                  />
                  {manageSearch && (
                    <button
                      type="button"
                      className="search-clear-btn"
                      aria-label="Hapus pencarian"
                      onClick={() => setManageSearch("")}
                    >
                      ×
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  className="btn-primary-sm"
                  onClick={openCreateMenuModal}
                >
                  + Tambah Menu
                </button>
              </div>
            </div>

            {/* Dynamic Category Manager Bar (Add / Delete Categories) */}
            <div className="cat-manager-bar" aria-label="Kelola Kategori Menu">
              <span className="cat-manager-label">Kategori:</span>
              {dynamicCategories.map((cat) => {
                const count = (menuItems ?? []).filter(
                  (m) => m.category === cat.slug
                ).length;
                const isPersisted = categories?.some((c) => c._id === cat._id);
                return (
                  <span key={cat.slug} className="cat-chip">
                    <span>{cat.name}</span>
                    <span className="cat-chip-count mono">({count})</span>
                    {isPersisted && (
                      <button
                        type="button"
                        className="cat-chip-del"
                        title={`Hapus kategori ${cat.name}`}
                        aria-label={`Hapus kategori ${cat.name}`}
                        onClick={() => handleDeleteCategory(cat._id, cat.slug)}
                      >
                        ×
                      </button>
                    )}
                  </span>
                );
              })}

              <form className="cat-add-inline" onSubmit={handleAddCategory}>
                <input
                  type="text"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="Kategori baru..."
                  aria-label="Nama kategori baru"
                />
                <button
                  type="submit"
                  className="btn-tonal-sm"
                  style={{ minHeight: 34, padding: "0 14px", fontSize: 12.5 }}
                  disabled={addingCat || !newCatName.trim()}
                >
                  + Kategori
                </button>
              </form>
            </div>

            <div className="order-list-wrap">
              {!menuItems ? (
                <OrderListSkeleton count={5} />
              ) : (() => {
                const q = manageSearch.trim().toLowerCase();
                const list = menuItems.filter((it) => {
                  const matchCat = manageCat === "semua" || it.category === manageCat;
                  const matchQ =
                    !q ||
                    it.name.toLowerCase().includes(q) ||
                    it.desc.toLowerCase().includes(q);
                  return matchCat && matchQ;
                });

                if (list.length === 0) {
                  return (
                    <div className="empty-station" style={{ marginTop: 40 }}>
                      <h3>Tidak ada menu ditemukan</h3>
                      <p>Tambahkan menu baru atau ubah kata kunci pencarian.</p>
                      <button
                        type="button"
                        className="btn-primary-sm"
                        onClick={openCreateMenuModal}
                      >
                        + Tambah Menu
                      </button>
                    </div>
                  );
                }

                return (
                  <div className="order-list-card">
                    {list.map((item) => (
                      <div
                        key={item._id}
                        className={`manage-menu-row ${
                          !item.available ? "is-unavailable" : ""
                        }`}
                      >
                        <div className="manage-row-main">
                          {item.resolvedImage ? (
                            <img
                              src={item.resolvedImage}
                              alt={item.name}
                              className="manage-thumb"
                              loading="lazy"
                            />
                          ) : (
                            <div className="manage-thumb" style={{ display: "grid", placeItems: "center" }}>
                              <WigunaEmblem className="w-5 h-5" />
                            </div>
                          )}
                          <div className="olr-left">
                            <div className="olr-id-line">
                              <strong className="olr-customer">{item.name}</strong>
                              <span className="badge-muted">
                                {categoryNameMap.get(item.category) ?? item.category}
                              </span>
                              {!item.available && (
                                <span className="badge-alert">Habis</span>
                              )}
                            </div>
                            <p className="olr-items">{item.desc}</p>
                          </div>
                        </div>

                        <div className="manage-menu-actions">
                          <strong className="olr-total mono">
                            {formatRp(item.price)}
                          </strong>

                          <button
                            type="button"
                            className={`avail-toggle ${
                              item.available ? "is-on" : "is-off"
                            }`}
                            onClick={async () => {
                              const r = await toggleMenuMut({ id: item._id });
                              notify(
                                `${item.name}: ${r.available ? "Tersedia" : "Ditandai Habis"}`
                              );
                            }}
                          >
                            {item.available ? "Tersedia" : "Habis"}
                          </button>

                          <button
                            type="button"
                            className="icon-action-btn"
                            title={`Edit ${item.name}`}
                            aria-label={`Edit ${item.name}`}
                            onClick={() => openEditMenuModal(item)}
                          >
                            <EditIcon />
                          </button>

                          <button
                            type="button"
                            className="icon-action-btn icon-action-btn--danger"
                            title={`Hapus ${item.name}`}
                            aria-label={`Hapus ${item.name}`}
                            onClick={() =>
                              setDeleteTarget({ id: item._id, name: item.name })
                            }
                          >
                            <TrashIcon />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          </main>
        )}
      </div>

      {/* Add / Edit Menu Modal (Admin) */}
      {menuModalOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="menuModalTitle"
          onClick={(e) => {
            if (e.target === e.currentTarget && !savingMenu) {
              setMenuModalOpen(false);
            }
          }}
        >
          <div className="modal-card view-enter">
            <div className="dialog-head">
              <h3 id="menuModalTitle">
                {editingMenuId ? "Edit Menu" : "Tambah Menu Baru"}
              </h3>
              <span className="badge-green">Sinkron ke Web</span>
            </div>

            <form className="login-form" onSubmit={handleSaveMenu}>
              <div className="field">
                <label htmlFor="mName">Nama Menu</label>
                <input
                  id="mName"
                  type="text"
                  value={formMenuName}
                  onChange={(e) => setFormMenuName(e.target.value)}
                  placeholder="Mis. Paket Spesial Isi 8"
                  required
                />
              </div>

              <div className="form-row">
                <div className="field">
                  <label htmlFor="mCat">Kategori</label>
                  <M3Select
                    id="mCat"
                    value={formMenuCat}
                    onChange={setFormMenuCat}
                    options={categorySelectOptions}
                    ariaLabel="Pilih Kategori Menu"
                  />
                </div>

                <div className="field">
                  <label htmlFor="mPrice">Harga (Rp)</label>
                  <input
                    id="mPrice"
                    type="number"
                    className="mono"
                    min={0}
                    step={500}
                    value={formMenuPrice}
                    onChange={(e) => setFormMenuPrice(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="field">
                  <label htmlFor="mPortions">Bobot Porsi CO</label>
                  <input
                    id="mPortions"
                    type="number"
                    className="mono"
                    min={0}
                    step={0.1}
                    value={formMenuPortions}
                    onChange={(e) => setFormMenuPortions(e.target.value)}
                  />
                </div>

                <div className="field">
                  <label htmlFor="mAvail">Status Ketersediaan</label>
                  <M3Select
                    id="mAvail"
                    value={formMenuAvail ? "true" : "false"}
                    onChange={(val) => setFormMenuAvail(val === "true")}
                    options={AVAIL_SELECT_OPTIONS}
                    ariaLabel="Status Ketersediaan Menu"
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="mDesc">Deskripsi Singkat</label>
                <input
                  id="mDesc"
                  type="text"
                  value={formMenuDesc}
                  onChange={(e) => setFormMenuDesc(e.target.value)}
                  placeholder="Isi paket atau keterangan item"
                  required
                />
              </div>

              <div className="field">
                <label>Foto Menu (Upload atau URL)</label>
                <div className="photo-upload-row">
                  {formMenuPreviewUrl ? (
                    <img
                      src={formMenuPreviewUrl}
                      alt="Pratinjau foto menu"
                      className="photo-preview-thumb"
                    />
                  ) : (
                    <div
                      className="photo-preview-thumb"
                      style={{ display: "grid", placeItems: "center" }}
                    >
                      <WigunaEmblem className="w-6 h-6" />
                    </div>
                  )}
                  <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <label
                        className="btn-tonal-sm"
                        style={{ cursor: "pointer", minHeight: 34, fontSize: 12.5 }}
                      >
                        {uploadingPhoto ? "Mengunggah..." : "Upload Foto"}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(ev) => {
                            setFormMenuClearedImage(false);
                            void handleUploadMenuPhoto(ev);
                          }}
                          style={{ display: "none" }}
                          disabled={uploadingPhoto}
                        />
                      </label>
                      {formMenuPreviewUrl && (
                        <button
                          type="button"
                          className="btn-ghost-sm"
                          style={{ minHeight: 34, color: "var(--md-sys-color-error)" }}
                          onClick={() => {
                            setFormMenuImageUrl("");
                            setFormMenuStorageId(null);
                            setFormMenuPreviewUrl(null);
                            setFormMenuClearedImage(true);
                          }}
                        >
                          Hapus Foto
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      value={formMenuImageUrl}
                      onChange={(e) => {
                        setFormMenuImageUrl(e.target.value);
                        setFormMenuStorageId(null);
                        setFormMenuClearedImage(false);
                        setFormMenuPreviewUrl(e.target.value.trim() || null);
                      }}
                      placeholder="/images/menu/pkt-4.jpg atau https://..."
                      aria-label="URL foto menu"
                    />
                  </div>
                </div>
              </div>

              <div className="dialog-actions" style={{ marginTop: 6 }}>
                <button
                  type="button"
                  className="btn-secondary-sm"
                  disabled={savingMenu || uploadingPhoto}
                  onClick={() => setMenuModalOpen(false)}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="btn-primary-sm"
                  disabled={savingMenu || uploadingPhoto || !formMenuName.trim()}
                >
                  {savingMenu
                    ? "Menyimpan..."
                    : editingMenuId
                    ? "Simpan Perubahan"
                    : "Tambah ke Katalog"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Menu Confirmation Modal */}
      {deleteTarget && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDeleteTarget(null);
          }}
        >
          <div className="modal-card view-enter">
            <div className="dialog-head">
              <h3>Hapus Menu?</h3>
            </div>
            <p style={{ margin: 0, fontSize: 14, color: "var(--ink-secondary)" }}>
              Menu <strong>{deleteTarget.name}</strong> akan dihapus dari POS dan
              Website Pemesanan Pelanggan.
            </p>
            <div className="dialog-actions">
              <button
                type="button"
                className="btn-secondary-sm"
                onClick={() => setDeleteTarget(null)}
              >
                Batal
              </button>
              <button
                type="button"
                className="btn-danger-sm"
                onClick={handleConfirmDeleteMenu}
              >
                Hapus Menu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Label Kemasan Modal */}
      {labelOrder && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLabelOrderId(null);
          }}
        >
          <div className="modal-card">
            <div className="dialog-head">
              <h3>Label Kemasan</h3>
              <span className="badge-green mono">#{labelOrder.code}</span>
            </div>
            <div className="thermal-preview">
              <div className="thermal-head">
                <strong>SIOMAY WIGUNA</strong>
                <span>Label Anti-Tertukar</span>
              </div>
              <div className="thermal-row">
                <span>Pemesan</span>
                <strong>{labelOrder.customer}</strong>
              </div>
              <div className="thermal-row">
                <span>Pengambilan</span>
                <strong className="mono">
                  {labelOrder.pickupSlot} • {labelOrder.fulfillment}
                </strong>
              </div>
              {labelOrder.fulfillment === "Delivery Order" &&
                labelOrder.deliveryAddress && (
                  <div className="thermal-row">
                    <span>Alamat</span>
                    <strong style={{ textAlign: "right", maxWidth: "65%" }}>
                      {labelOrder.deliveryAddress}
                      {labelOrder.deliveryPhone
                        ? ` (${labelOrder.deliveryPhone})`
                        : ""}
                    </strong>
                  </div>
                )}
              <div
                style={{
                  borderTop: "1px dashed var(--border-strong)",
                  paddingTop: 8,
                }}
              >
                {labelOrder.items.map((it, idx) => (
                  <div key={idx} className="thermal-row">
                    <span>
                      {it.checked ? "[✓]" : "[ ]"} {it.name}
                    </span>
                    <strong className="mono">×{it.qty}</strong>
                  </div>
                ))}
              </div>
              <div
                style={{
                  borderTop: "1px dashed var(--border-strong)",
                  paddingTop: 8,
                }}
              >
                <strong>Bumbu:</strong> {labelOrder.sauce}
                {labelOrder.note && (
                  <>
                    <br />
                    <strong>Catatan:</strong> {labelOrder.note}
                  </>
                )}
              </div>
            </div>
            <div className="dialog-actions">
              <button
                type="button"
                className="btn-secondary-sm"
                onClick={() => setLabelOrderId(null)}
              >
                Tutup
              </button>
              <button
                type="button"
                className="btn-primary-sm"
                onClick={() => {
                  const c = labelOrder.code;
                  setLabelOrderId(null);
                  notify(`Label kemasan #${c} siap ditempel`);
                }}
              >
                Cetak Label
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Digital Receipt Modal */}
      {receiptOrder && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setReceiptOrderId(null);
          }}
        >
          <div className="modal-card">
            <div className="dialog-head">
              <h3>Transaksi Selesai</h3>
              <span className="badge-green">
                {receiptOrder.paymentMethod || "Lunas"}
              </span>
            </div>
            <div className="thermal-preview">
              <div className="thermal-head">
                <strong>SIOMAY WIGUNA</strong>
                <span>Jl. Cilolohan No. 2, Tasikmalaya</span>
              </div>
              <div className="thermal-row">
                <span>No. Tiket</span>
                <strong className="mono">#{receiptOrder.code}</strong>
              </div>
              <div className="thermal-row">
                <span>Pelanggan</span>
                <strong>{receiptOrder.customer}</strong>
              </div>
              <div className="thermal-row">
                <span>Waktu</span>
                <span className="mono">
                  {receiptOrder.paidAtText || receiptOrder.createdAtText} WIB
                </span>
              </div>
              <div
                style={{
                  borderTop: "1px dashed var(--border-strong)",
                  paddingTop: 8,
                }}
              >
                {receiptOrder.items.map((it, idx) => (
                  <div key={idx} className="thermal-row">
                    <span>
                      {it.qty}× {it.name}
                    </span>
                    <span className="mono">{formatRp(it.qty * it.price)}</span>
                  </div>
                ))}
              </div>
              <div
                style={{
                  borderTop: "1px dashed var(--border-strong)",
                  paddingTop: 8,
                }}
              >
                <div className="thermal-row">
                  <strong>Total</strong>
                  <strong className="mono">
                    {formatRp(getOrderTotal(receiptOrder.items))}
                  </strong>
                </div>
                {receiptOrder.paymentMethod === "Tunai" && (
                  <div className="thermal-row">
                    <span>Kembalian</span>
                    <strong className="mono">
                      {formatRp(
                        Math.max(
                          0,
                          receiptOrder.paidAmount -
                            getOrderTotal(receiptOrder.items)
                        )
                      )}
                    </strong>
                  </div>
                )}
              </div>
            </div>
            <div className="dialog-actions">
              <button
                type="button"
                className="btn-primary-sm"
                onClick={() => setReceiptOrderId(null)}
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Orders Confirmation Modal (Admin Only) */}
      {resetModalOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setResetModalOpen(false);
          }}
        >
          <div className="modal-card view-enter">
            <div className="dialog-head">
              <h3>Reset Data Pesanan?</h3>
            </div>
            <p style={{ margin: 0, fontSize: 14, color: "var(--ink-secondary)" }}>
              Seluruh antrean dan riwayat pesanan akan dikosongkan dan nomor
              tiket dikembalikan ke awal. Daftar menu dan akun staf tetap aman.
            </p>
            <div className="dialog-actions">
              <button
                type="button"
                className="btn-secondary-sm"
                onClick={() => setResetModalOpen(false)}
              >
                Batal
              </button>
              <button
                type="button"
                className="btn-danger-sm"
                onClick={handleResetDemo}
              >
                Ya, Reset Pesanan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* M3 Snackbar Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            className="toast-region"
            aria-live="polite"
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            transition={M3_BOUNCY}
          >
            <div className="toast">
              <CheckIcon />
              <span>{toast}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
