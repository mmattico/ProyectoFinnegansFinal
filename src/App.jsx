import React, { useMemo, useState, useEffect, useRef } from "react";
import { ShoppingCart, CalendarClock, Box, Users, Camera, Target, Gauge, ChevronLeft, Search, Plus, Minus, CheckCircle2, WifiOff, Wifi, RefreshCw, Package, Book, Upload, MapPin, FileText, Sparkles } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from "recharts";

// ==========================
// PALETA
// ==========================
const COLORS = { primary: "#4bc3ff", dark: "#04102d", white: "#ffffff", soft: "rgba(75,195,255,0.1)", subtleBorder: "rgba(4,16,45,0.12)", subtleBg: "rgba(4,16,45,0.08)", textMuted: "rgba(4,16,45,0.65)" };

// ==========================
// LOGO
// ==========================
function Logo() {
  return (
    <svg viewBox="0 0 150 50" height="36" aria-label="Finnegans Negocios+">
      <g fontFamily="Inter, Arial, Helvetica, sans-serif" fontWeight="600" fontSize="22">
        <text x="0" y="20" fill={COLORS.dark}>Finnegans</text>
        <text x="0" y="45" fill={COLORS.primary}>Negocios+</text>
      </g>
    </svg>
  );
}

// ==========================
// HELPERS UI
// ==========================
const money = (n) => {
  try { return new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 2 }).format(n || 0); } catch { return `$${(n||0).toFixed(2)}`; }
};

const Card = ({ children, className = "", style = {} }) => (
  <div className={`rounded-2xl border ${className}`} style={{ borderColor: COLORS.subtleBorder, ...style }}>{children}</div>
);

const Progress = ({ value = 0 }) => (
  <div className="h-2 w-full rounded-full overflow-hidden" style={{ backgroundColor: COLORS.subtleBg }}>
    <div className="h-full" style={{ width: `${value}%`, backgroundColor: COLORS.primary }} />
  </div>
);

const TopBar = ({ title, onBack, offline, onToggleOffline, children }) => (
  <div className="px-5 py-3 flex items-center gap-3" style={{ color: COLORS.dark }}>
    {onBack && (
      <button onClick={onBack} className="h-9 w-9 rounded-full flex items-center justify-center border active:scale-[0.98]" style={{ borderColor: COLORS.subtleBorder }}>
        <ChevronLeft size={18} />
      </button>
    )}
    <div className="text-base font-semibold">{title}</div>
    <div className="ml-auto flex items-center gap-2">
      {children}
      <Logo />
    </div>
    {onToggleOffline && (
      <button onClick={onToggleOffline} className="ml-2 text-[10px] px-2 py-1 rounded-lg border flex items-center gap-1 shrink-0 active:scale-[0.98]" style={{ borderColor: COLORS.subtleBorder, backgroundColor: offline ? COLORS.soft : COLORS.white }}>
        {offline ? <WifiOff size={12} color={COLORS.primary} /> : <Wifi size={12} color={COLORS.primary} />}
        Trabajar offline
      </button>
    )}
  </div>
);

const QuickAction = ({ icon: Icon, label, onClick }) => (
  <button onClick={onClick} className="w-full flex items-center justify-between p-3 rounded-xl border text-left active:scale-[0.99] transition" style={{ borderColor: COLORS.subtleBorder, color: COLORS.dark, backgroundColor: COLORS.white }}>
    <div className="flex items-center gap-3">
      <div className="rounded-lg p-2" style={{ backgroundColor: COLORS.soft }}>
        <Icon size={18} color={COLORS.primary} />
      </div>
      <span className="text-sm font-medium">{label}</span>
    </div>
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M9 18l6-6-6-6" stroke={COLORS.primary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
  </button>
);

const AutoFitText = ({ text, maxPx = 16, minPx = 10, color }) => {
  const ref = useRef(null);
  const [size, setSize] = useState(maxPx);
  const fit = () => {
    const el = ref.current; if (!el) return;
    const parent = el.parentElement; if (!parent) return;
    let s = maxPx;
    el.style.fontSize = s + 'px';
    el.style.whiteSpace = 'nowrap';
    while (s > minPx && el.scrollWidth > parent.clientWidth) {
      s -= 1; el.style.fontSize = s + 'px';
    }
    setSize(s);
  };
  useEffect(() => { fit(); }, [text, maxPx, minPx]);
  useEffect(() => { const onResize = () => fit(); window.addEventListener('resize', onResize); return () => window.removeEventListener('resize', onResize); }, []);
  useEffect(() => { try { const ro = new (window).ResizeObserver(() => fit()); if (ref.current?.parentElement) ro.observe(ref.current.parentElement); return () => ro.disconnect(); } catch {} }, []);
  return <div ref={ref} style={{ fontSize: size, lineHeight: 1.1, fontWeight: 600, color, whiteSpace: 'nowrap' }}>{text}</div>;
};

const KPI = ({ icon: Icon, title, value, caption }) => {
  const valueText = typeof value === 'string' ? value : String(value ?? '');
  return (
    <Card className="p-3 bg-white">
      <div className="flex items-start gap-2">
        <div className="rounded-xl p-2" style={{ backgroundColor: COLORS.soft }}>
          <Icon size={16} color={COLORS.primary} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[11px] leading-snug" style={{ color: COLORS.dark }}>{title}</div>
          <AutoFitText text={valueText} maxPx={16} minPx={10} color={COLORS.primary} />
          {caption && <div className="text-[10px] mt-1" style={{ color: COLORS.textMuted }}>{caption}</div>}
        </div>
      </div>
    </Card>
  );
};


// ==========================
// DEMO DATA
// ==========================
const DEMO_CLIENTS = [
  { id: "C001", name: "Distribuidora Norte S.A.", city: "Salta", address: "Belgrano 222" },
  { id: "C002", name: "MaxiKiosco Salta", city: "Salta", address: "Ameghino 3660" },
  { id: "C003", name: "Almacén La Esquina", city: "Salta", address: "Santiago del Estero 1183" },
  { id: "C004", name: "Farmacia Central", city: "Salta", address: "Ameghino 1285" },
  { id: "C005", name: "Supermercado La Plaza", city: "Salta", address: "Urquiza 800" }
];

const DEMO_PRODUCTS = [
  { sku: "SKU-00001", name: "Snacks 01", price: 3928.92, unit: "unidad", category: "Snacks", stock: 247 },
  { sku: "SKU-00002", name: "Limpieza 02", price: 1825.32, unit: "unidad", category: "Limpieza", stock: 454 },
  { sku: "SKU-00003", name: "Bebidas 03", price: 7210.72, unit: "unidad", category: "Bebidas", stock: 331 },
  { sku: "SKU-00004", name: "Snacks 04", price: 8481.07, unit: "unidad", category: "Snacks", stock: 260 },
  { sku: "SKU-00005", name: "Limpieza 05", price: 14121.05, unit: "unidad", category: "Limpieza", stock: 92 }
];

const DEMO_ORDERS = [
    {
        id: 'O-001',
        client: DEMO_CLIENTS[0],
        cart: { 'SKU-00001': 2, 'SKU-00003': 1 },
        subtotal: (3928.92 * 2) + 7210.72,
        at: '2025-09-14T10:30:00Z',
        shipping: { type: 'propio', details: 'Envío propio a domicilio' }
    },
    {
        id: 'O-002',
        client: DEMO_CLIENTS[2],
        cart: { 'SKU-00005': 1 },
        subtotal: 14121.05,
        at: '2025-09-13T15:00:00Z',
        shipping: { type: 'externo', details: 'Correo Argentino' }
    }
];

const DEMO_PHOTO_REPORTS = [
    { id: 'PR-001', title: 'Góndola Hiper COTO', date: '2025-09-12T10:30:00Z', geo: true, lat: -24.785, lng: -65.410, notes: "Góndola de snacks bien surtida. Se destaca la falta de producto SKU-00004. Cliente solicita reposición urgente." },
    { id: 'PR-002', title: 'Exhibidor Sanitarios Mitre', date: '2025-09-11T12:45:00Z', geo: false, notes: "El exhibidor de productos de limpieza está ordenado pero con poco stock de lavandina." },
    { id: 'PR-003', title: 'Stand Janos La Reja', date: '2025-09-10T16:20:00Z', geo: true, lat: -24.790, lng: -65.430, notes: "Promoción de bebidas energéticas visible en la entrada. El stand está en buenas condiciones." },
];

const data7d = [
  { d: "vie", v: 46919.92 },
  { d: "sáb", v: 0 },
  { d: "dom", v: 0 },
  { d: "lun", v: 0 },
  { d: "mar", v: 86179.95 },
  { d: "mié", v: 0 },
  { d: "jue", v: 0 }
];

const KPI_SALES_MONTH = 405070.54;
const KPI_ORDERS_MONTH = 4;
const KPI_SALES_WEEK = 133099.87;
const KPI_ORDERS_WEEK = 2;
const KPI_AVG_DAY = 33755.88;
const KPI_GOAL_TOTAL = 4428458;
const KPI_GOAL_PERCENT = 9.1;

// ==========================
// MAPA (Leaflet + OSM)
// ==========================
const SALTA_CENTER = { lat: -24.782, lng: -65.423 };
const jitter = (base, spread) => base + (Math.random() - 0.5) * spread;

const DEMO_SCHEDULED_POINTS = [
  { lat: jitter(SALTA_CENTER.lat, 0.04), lng: jitter(SALTA_CENTER.lng, 0.04), label: "MaxiKiosco Salta – 16:00", clientId: "C002", date: "2025-09-15", time: "16:00" },
  { lat: jitter(SALTA_CENTER.lat, 0.04), lng: jitter(SALTA_CENTER.lng, 0.04), label: "Farmacia Central – 11:30", clientId: "C004", date: "2025-09-15", time: "11:30" },
  { lat: jitter(SALTA_CENTER.lat, 0.04), lng: jitter(SALTA_CENTER.lng, 0.04), label: "Supermercado La Plaza – 09:00", clientId: "C005", date: "2025-09-16", time: "09:00" },
];
const DEMO_COMPLETED_POINTS = [
  { lat: jitter(SALTA_CENTER.lat, 0.04), lng: jitter(SALTA_CENTER.lng, 0.04), label: "Distrib. Norte – Completada", clientId: "C001", date: "2025-09-12", time: "10:15" },
  { lat: jitter(SALTA_CENTER.lat, 0.04), lng: jitter(SALTA_CENTER.lng, 0.04), label: "Almacén La Esquina – Completada", clientId: "C003", date: "2025-09-12", time: "15:40" },
  { lat: jitter(SALTA_CENTER.lat, 0.04), lng: jitter(SALTA_CENTER.lng, 0.04), label: "MaxiKiosco Salta – Completada", clientId: "C002", date: "2025-09-11", time: "14:00" },
];

function VisitsMap({ points = [], onSelect }) {
    const mapContainerRef = useRef(null);
    const mapInstanceRef = useRef(null);
    const markersLayerRef = useRef(null);
    const [leafletReady, setLeafletReady] = useState(false);

    useEffect(() => {
        let isMounted = true;
        
        const loadLeaflet = () => new Promise((resolve, reject) => {
            if (window.L) return resolve(window.L);
            
            if (!document.getElementById("leaflet-css")) {
                const link = document.createElement("link");
                link.id = "leaflet-css";
                link.rel = "stylesheet";
                link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
                document.head.appendChild(link);
            }

            const scriptId = "leaflet-script";
            let script = document.getElementById(scriptId);
            if (!script) {
                script = document.createElement('script');
                script.id = scriptId;
                script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
                script.async = true;
                document.body.appendChild(script);
            }
            
            script.onload = () => resolve(window.L);
            script.onerror = () => reject(new Error('Failed to load Leaflet script'));
        });

        loadLeaflet().then(L => {
            if (isMounted) setLeafletReady(true);
        }).catch(error => console.error("Could not load map:", error));

        return () => { isMounted = false; };
    }, []);

    useEffect(() => {
        if (leafletReady && mapContainerRef.current && !mapInstanceRef.current) {
            const L = window.L;
            const map = L.map(mapContainerRef.current, {
                zoomControl: false,
                attributionControl: false
            }).setView([SALTA_CENTER.lat, SALTA_CENTER.lng], 13);
            L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(map);
            mapInstanceRef.current = map;
            markersLayerRef.current = L.layerGroup().addTo(map);
        }

    }, [leafletReady]);

    useEffect(() => {
        if (!mapInstanceRef.current || !markersLayerRef.current) return;
        
        const L = window.L;
        const markersLayer = markersLayerRef.current;
        markersLayer.clearLayers();
        
        points.forEach(p => {
            L.circleMarker([p.lat, p.lng], { radius: 7, color: p.color, fillColor: p.color, fillOpacity: 1 })
                .bindPopup(p.label)
                .on('click', () => onSelect && onSelect(p))
                .addTo(markersLayer);
        });

        let watchId = null;
        if (navigator.geolocation) {
             let userMarker = null;
             watchId = navigator.geolocation.watchPosition((pos) => {
                const latlng = [pos.coords.latitude, pos.coords.longitude];
                if (markersLayerRef.current) {
                  if (!userMarker) {
                      userMarker = L.circleMarker(latlng, { radius: 7, color: "#f59e0b", fillColor: "#f59e0b", fillOpacity: 1 })
                          .bindPopup("Tu ubicación")
                          .addTo(markersLayer);
                  } else {
                      userMarker.setLatLng(latlng);
                  }
                }
             });
        }

        return () => {
            if (watchId !== null) navigator.geolocation.clearWatch(watchId);
        };
    }, [points, onSelect, leafletReady]);

    return <div ref={mapContainerRef} className="w-full h-48 rounded-xl overflow-hidden" />;
}


// ==========================
// VISITS MAP PANEL
// ==========================
function VisitsMapPanel({ onOpenClient }) {
  const [q, setQ] = useState("");
  const [date, setDate] = useState("");
  const [selected, setSelected] = useState(null);

  const nameOf = (id) => (DEMO_CLIENTS.find(c => c.id === id)?.name || "");
  const matchQuery = (p) => {
    const text = (p.label + " " + nameOf(p.clientId)).toLowerCase();
    return !q || text.includes(q.toLowerCase());
  };
  const matchDate = (p) => !date || p.date === date;

  const filteredScheduled = useMemo(() => DEMO_SCHEDULED_POINTS.filter(p => matchQuery(p) && matchDate(p)), [q, date]);
  const filteredCompleted = useMemo(() => DEMO_COMPLETED_POINTS.filter(p => matchQuery(p) && matchDate(p)), [q, date]);
  
  const mapPoints = useMemo(() => [
      ...filteredScheduled.map(p => ({...p, color: '#ef4444', type: 'scheduled'})),
      ...filteredCompleted.map(p => ({...p, color: '#22c55e', type: 'completed'}))
  ], [filteredScheduled, filteredCompleted]);

  const todayStr = new Date().toLocaleString('sv-SE', { timeZone: 'America/Argentina/Buenos_Aires' }).slice(0,10);
  const todays = useMemo(() => {
    const list = [
      ...filteredScheduled.filter(p => p.date === todayStr).map(p => ({ ...p, status: 'scheduled' })),
      ...filteredCompleted.filter(p => p.date === todayStr).map(p => ({ ...p, status: 'completed' })),
    ];
    return list.sort((a,b) => (a.time||'').localeCompare(b.time||''));
  }, [filteredScheduled, filteredCompleted, todayStr]);

  return (
    <Card className="p-4 bg-white">
      <div className="flex items-center gap-2 mb-3">
        <div className="relative flex-1">
          <input value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Buscar cliente o punto..." className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border outline-none" style={{ borderColor: COLORS.subtleBorder }} />
          <Search size={16} className="absolute left-3 top-2.5" color="rgba(4,16,45,0.5)" />
        </div>
        <input type="date" value={date} onChange={(e)=>setDate(e.target.value)} className="text-sm rounded-xl border px-3 py-2" style={{ borderColor: COLORS.subtleBorder }} />
        {date && (
          <button className="text-xs px-2 py-2 rounded-xl border" style={{ borderColor: COLORS.subtleBorder }} onClick={()=>setDate("")}>Limpiar</button>
        )}
      </div>
      <div className="text-sm font-medium mb-2" style={{ color: COLORS.dark }}>Mapa de Visitas</div>
      <VisitsMap points={mapPoints} onSelect={(point)=> setSelected(point)} />
      <div className="flex flex-wrap items-center gap-4 mt-3 text-[12px]">
        <span className="inline-flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full" style={{ background: '#f59e0b' }}></span> Tu ubicación</span>
        <span className="inline-flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full" style={{ background: '#ef4444' }}></span> Programadas</span>
        <span className="inline-flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full" style={{ background: '#22c55e' }}></span> Completadas</span>
      </div>
      {selected && (
        <div className="mt-3 p-3 rounded-xl border" style={{ borderColor: COLORS.subtleBorder }}>
          <div className="text-sm font-semibold">{nameOf(selected.clientId) || selected.label}</div>
          <div className="text-[12px]" style={{ color: COLORS.textMuted }}>{selected.date || '—'} {selected.time ? `• ${selected.time}` : ''}</div>
          <div className="flex gap-2 mt-2">
            {selected.clientId && (
              <button className="text-xs px-3 py-2 rounded-xl border" style={{ borderColor: COLORS.subtleBorder }} onClick={()=> onOpenClient && onOpenClient(selected.clientId)}>Ver cliente</button>
            )}
            {selected.lat && selected.lng && (
              <button 
                className="text-xs px-3 py-2 rounded-xl border font-medium" 
                style={{ borderColor: COLORS.soft, backgroundColor: COLORS.soft, color: COLORS.primary }}
                onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${selected.lat},${selected.lng}`, '_blank')}
              >
                Navegar
              </button>
            )}
          </div>
        </div>
      )}
    
      <div className="mt-4">
        <div className="text-sm font-medium mb-2" style={{ color: COLORS.dark }}>Visitas de hoy</div>
        {todays.length === 0 ? (
          <div className="text-[12px]" style={{ color: COLORS.textMuted }}>No tenés visitas para hoy</div>
        ) : (
          <div className="space-y-2">
            {todays.map((p, idx) => (
              <button key={idx} className="w-full p-3 rounded-xl border text-left active:scale-[0.99]" style={{ borderColor: COLORS.subtleBorder }} onClick={() => setSelected(p)}>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: p.status === 'completed' ? '#22c55e' : '#ef4444' }}></span>
                  <span className="text-sm font-medium flex-1">{nameOf(p.clientId) || p.label}</span>
                  <span className="text-[11px]" style={{ color: COLORS.textMuted }}>{p.time || ''}</span>
                </div>
                <div className="text-[11px" style={{ color: COLORS.textMuted }}>{p.label}</div>
              </button>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}
// ==========================
// NUEVO PEDIDO (con pasos)
// ==========================
const ProductRow = ({ p, qty, onChange }) => (
  <div className="flex items-center justify-between p-3 rounded-xl border" style={{ borderColor: COLORS.subtleBorder }}>
    <div>
      <div className="text-sm font-medium">{p.name}</div>
      <div className="text-[11px]" style={{ color: COLORS.textMuted }}>{p.sku} • {money(p.price)} / {p.unit}</div>
    </div>
    <div className="flex items-center gap-2">
      <button className="h-8 w-8 rounded-lg border flex items-center justify-center" style={{ borderColor: COLORS.subtleBorder }} onClick={() => onChange(Math.max(0, qty - 1))}><Minus size={16} /></button>
      <div className="w-8 text-center text-sm">{qty}</div>
      <button className="h-8 w-8 rounded-lg border flex items-center justify-center" style={{ borderColor: COLORS.subtleBorder, backgroundColor: COLORS.soft }} onClick={() => onChange(qty + 1)}><Plus size={16} color={COLORS.primary} /></button>
    </div>
  </div>
);

function NewOrder({ onClose, onOrderCreated }) {
  const [step, setStep] = useState(1); // 1: client, 2: products, 3: shipping, 4: saved
  const [client, setClient] = useState(null);
  const [qClient, setQClient] = useState("");
  const [cart, setCart] = useState({});
  const [shipping, setShipping] = useState(null);

  const clients = useMemo(() => DEMO_CLIENTS.filter(c => c.name.toLowerCase().includes(qClient.toLowerCase())), [qClient]);
  const subtotal = Object.entries(cart).reduce((s, [sku, qty]) => {
    const p = DEMO_PRODUCTS.find(p => p.sku === sku); return s + (p ? p.price * parseFloat(qty) : 0);
  }, 0);

  const handleConfirm = () => {
    if (!shipping) return;
    const newOrder = {
        id: `O-${String(Date.now()).slice(-6)}`,
        client,
        cart,
        subtotal,
        shipping,
        at: new Date().toISOString()
    };
    if (onOrderCreated) onOrderCreated(newOrder);
    
    try { 
        if (localStorage.getItem('offline')==='1' && (window).__offlineEnqueue) {
            (window).__offlineEnqueue('order', newOrder);
        }
    } catch {} 
    setStep(4);
  };

  if (step === 4) {
    return (
      <div className="w-[380px] max-w-[95vw] rounded-[28px] overflow-hidden ring-1" style={{ backgroundColor: COLORS.white, borderColor: COLORS.subtleBorder }}>
        <TopBar title="Pedido creado" onBack={onClose} />
        <div className="px-5 pb-8">
          <div className="flex items-center gap-3 p-4 rounded-2xl border" style={{ borderColor: COLORS.subtleBorder, backgroundColor: COLORS.soft }}>
            <CheckCircle2 size={24} color={COLORS.primary} />
            <div>
              <div className="font-semibold">¡Listo!</div>
              <div className="text-[13px]" style={{ color: COLORS.textMuted }}>El pedido se registró correctamente.</div>
            </div>
          </div>
          <button className="w-full mt-6 py-3 rounded-xl font-semibold" style={{ backgroundColor: COLORS.primary, color: COLORS.dark }} onClick={onClose}>Volver</button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-[380px] max-w-[95vw] rounded-[28px] overflow-hidden ring-1" style={{ backgroundColor: COLORS.white, borderColor: COLORS.subtleBorder }}>
      <TopBar title="Nuevo Pedido" onBack={step > 1 ? () => setStep(step - 1) : onClose} />
      <div className="px-5 pb-32 space-y-3">
        {step === 1 && (
          <div>
            <div className="relative mb-3">
              <input value={qClient} onChange={(e) => setQClient(e.target.value)} placeholder="Buscar cliente..." className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border outline-none" style={{ borderColor: COLORS.subtleBorder }} />
              <Search size={16} className="absolute left-3 top-2.5" color="rgba(4,16,45,0.5)" />
            </div>
            <div className="space-y-2">
              {clients.map((c) => (
                <button key={c.id} onClick={() => { setClient(c); setStep(2); }} className="w-full p-3 rounded-xl border text-left active:scale-[0.99]" style={{ borderColor: COLORS.subtleBorder }}>
                  <div className="text-sm font-medium">{c.name}</div>
                  <div className="text-[11px]" style={{ color: COLORS.textMuted }}>{c.city} • {c.address}</div>
                </button>
              ))}
            </div>
          </div>
        )}
        {step === 2 && client && (
          <>
            <Card className="bg-white p-4">
              <div className="text-sm font-semibold mb-2">Cliente</div>
              <div className="text-sm">{client.name}</div>
              <div className="text-[11px]" style={{ color: COLORS.textMuted }}>{client.city} • {client.address}</div>
            </Card>
            <div className="space-y-2">
              {DEMO_PRODUCTS.map((p) => (
                <ProductRow key={p.sku} p={p} qty={cart[p.sku] || 0} onChange={(n) => setCart({ ...cart, [p.sku]: n })} />
              ))}
            </div>
          </>
        )}
        {step === 3 && (
          <>
            <Card className="bg-white p-4">
              <div className="text-sm font-semibold mb-2">Resumen del pedido</div>
              <div className="flex justify-between items-center text-sm">
                  <span>{Object.values(cart).reduce((a, b) => a + Number(b), 0)} productos</span>
                  <span className="font-semibold">{money(subtotal)}</span>
              </div>
            </Card>
            <Card className="bg-white p-4">
              <div className="text-sm font-semibold mb-2">Método de envío</div>
              <div className="space-y-2">
                  <button onClick={() => setShipping({ type: 'propio', details: 'Envío propio a domicilio' })} className={`w-full p-3 rounded-xl border text-left ${shipping?.type === 'propio' ? 'ring-2 ring-offset-1' : ''}`} style={{ borderColor: shipping?.type === 'propio' ? COLORS.primary : COLORS.subtleBorder, color: COLORS.dark }}>
                      <div className="font-medium text-sm">Envío propio a domicilio</div>
                      <div className="text-xs" style={{color: COLORS.textMuted}}>Se sugerirá una ruta desde la app.</div>
                  </button>
                  <button onClick={() => setShipping({ type: 'externo', details: 'Correo Argentino' })} className={`w-full p-3 rounded-xl border text-left ${shipping?.type === 'externo' ? 'ring-2 ring-offset-1' : ''}`} style={{ borderColor: shipping?.type === 'externo' ? COLORS.primary : COLORS.subtleBorder, color: COLORS.dark }}>
                      <div className="font-medium text-sm">Envío por transporte externo</div>
                      <div className="text-xs" style={{color: COLORS.textMuted}}>Ejemplo: Correo Argentino</div>
                  </button>
              </div>
            </Card>
          </>
        )}
      </div>
      <div className="fixed bottom-0 left-0 right-0 flex justify-center" style={{ pointerEvents: "none" }}>
        <div className="w-[380px] max-w-[95vw] px-5 pb-5" style={{ pointerEvents: "auto" }}>
          <Card className="bg-white p-3">
             {step === 2 && (
                <>
                    <div className="flex items-center justify-between"><div className="text-sm">Subtotal</div><div className="text-base font-semibold">{money(subtotal)}</div></div>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                        <button className="py-2 rounded-xl border" style={{ borderColor: COLORS.subtleBorder }} onClick={() => setStep(1)}>Cambiar cliente</button>
                        <button className="py-2 rounded-xl font-semibold" style={{ backgroundColor: subtotal > 0 ? COLORS.primary : "rgba(4,16,45,0.15)", color: subtotal > 0 ? COLORS.dark : "rgba(4,16,45,0.6)" }} onClick={() => { if (!(subtotal > 0)) return; setStep(3); }}>Siguiente</button>
                    </div>
                </>
             )}
             {step === 3 && (
                <div className="grid grid-cols-2 gap-2">
                    <button className="py-2 rounded-xl border" style={{ borderColor: COLORS.subtleBorder }} onClick={() => setStep(2)}>Atrás</button>
                    <button className="py-2 rounded-xl font-semibold" style={{ backgroundColor: shipping ? COLORS.primary : "rgba(4,16,45,0.15)", color: shipping ? COLORS.dark : "rgba(4,16,45,0.6)" }} onClick={handleConfirm}>Confirmar pedido</button>
                </div>
             )}
          </Card>
        </div>
      </div>
    </div>
  );
}

// ==========================
// CLIENTES (simple)
// ==========================
function ClientsView({ onClose }) {
  const [q, setQ] = useState("");
  const [clients, setClients] = useState([...DEMO_CLIENTS]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", city: "", address: "" });
  const filtered = useMemo(() => clients.filter(c => c.name.toLowerCase().includes(q.toLowerCase()) || c.city.toLowerCase().includes(q.toLowerCase())), [q, clients]);
  const add = () => { if (!form.name) return; setClients([{ id: `C${(clients.length + 1).toString().padStart(3,'0')}`, ...form }, ...clients]); setForm({ name: "", city: "", address: "" }); setShowForm(false); };
  const border = COLORS.subtleBorder;
  return (
    <div className="w-[380px] max-w-[95vw] rounded-[28px] overflow-hidden ring-1" style={{ backgroundColor: COLORS.white, borderColor: COLORS.subtleBorder }}>
      <TopBar title="Mis Clientes" onBack={onClose} />
      <div className="px-5 pb-3 flex items-center gap-2">
        <div className="relative flex-1">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar clientes..." className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border outline-none" style={{ borderColor: border }} />
          <Search size={16} className="absolute left-3 top-2.5" color="rgba(4,16,45,0.5)" />
        </div>
        <button className="text-xs px-3 py-2 rounded-xl border" style={{ borderColor: border }} onClick={() => setShowForm(true)}>+ Nuevo</button>
      </div>
      {showForm && (
        <div className="px-5 pb-3">
          <Card className="p-4 bg-white">
            <div className="text-sm font-semibold mb-2">Nuevo Cliente</div>
            <div className="grid grid-cols-1 gap-2">
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nombre" className="text-sm rounded-xl border px-3 py-2" style={{ borderColor: border }} />
              <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Ciudad" className="text-sm rounded-xl border px-3 py-2" style={{ borderColor: border }} />
              <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Dirección" className="text-sm rounded-xl border px-3 py-2" style={{ borderColor: border }} />
              <div className="flex gap-2">
                <button className="py-2 rounded-xl border flex-1" style={{ borderColor: border }} onClick={() => setShowForm(false)}>Cancelar</button>
                <button className="py-2 rounded-xl font-semibold flex-1" style={{ backgroundColor: COLORS.primary, color: COLORS.dark }} onClick={add}>Guardar</button>
              </div>
            </div>
          </Card>
        </div>
      )}
      <div className="px-5 pb-6">
        {filtered.length === 0 ? (
          <Card className="p-10 text-center bg-white">
            <div className="text-sm font-semibold" style={{ color: 'rgba(4,16,45,0.7)' }}>No tienes clientes asignados</div>
            <div className="text-[12px] mt-1" style={{ color: 'rgba(4,16,45,0.6)' }}>Comienza agregando tu primer cliente para gestionar tu cartera</div>
          </Card>
        ) : (
          <div className="space-y-2">
            {filtered.map((c) => (
              <Card key={c.id} className="p-3 bg-white">
                <div className="text-sm font-semibold">{c.name}</div>
                <div className="text-[11px]" style={{ color: COLORS.textMuted }}>{c.city} • {c.address || '—'}</div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================
// PROGRAMAR VISITA (simple con mapa en Paso 2)
// ==========================
function VisitScheduler({ onClose, setAlertMessage, callGeminiAPI }) {
  const [step, setStep] = useState(1);
  const [client, setClient] = useState(null);
  const [q, setQ] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState("");
  const [isGeneratingNotes, setIsGeneratingNotes] = useState(false);
  const [saved, setSaved] = useState(false);

  const clients = useMemo(() => DEMO_CLIENTS.filter(c => c.name.toLowerCase().includes(q.toLowerCase()) || c.city.toLowerCase().includes(q.toLowerCase())), [q]);
    const visitSchedulerMapPoints = useMemo(() => [
        ...DEMO_SCHEDULED_POINTS.map(p => ({...p, color: '#ef4444'})),
        ...DEMO_COMPLETED_POINTS.map(p => ({...p, color: '#22c55e'}))
    ], []);
    
  const handleGenerateNotes = async () => {
    if (!client) return;
    setIsGeneratingNotes(true);
    const prompt = `Eres un asistente para un vendedor. El vendedor va a visitar al cliente "${client.name}". Basado en que es un cliente regular, genera una nota breve y amigable para recordar los puntos clave a tratar en la visita. Incluye un saludo y un recordatorio para preguntar sobre productos que podría necesitar.`;
    try {
        const generatedNotes = await callGeminiAPI(prompt);
        setNotes(generatedNotes);
    } catch (error) {
        setAlertMessage("Error al generar notas. Intenta de nuevo.");
        console.error(error);
    } finally {
        setIsGeneratingNotes(false);
    }
  };


  if (saved) {
    return (
      <div className="w-[380px] max-w-[95vw] rounded-[28px] overflow-hidden ring-1" style={{ backgroundColor: COLORS.white, borderColor: COLORS.subtleBorder }}>
        <TopBar title="Visita programada" onBack={onClose} />
        <div className="px-5 pb-8">
          <div className="flex items-center gap-3 p-4 rounded-2xl border" style={{ borderColor: COLORS.subtleBorder, backgroundColor: COLORS.soft }}>
            <CheckCircle2 size={24} color={COLORS.primary} />
            <div>
              <div className="font-semibold">¡Listo!</div>
              <div className="text-[13px]" style={{ color: COLORS.textMuted }}>La visita fue creada correctamente.</div>
            </div>
          </div>
          <button className="w-full mt-6 py-3 rounded-xl font-semibold" style={{ backgroundColor: COLORS.primary, color: COLORS.dark }} onClick={onClose}>Volver</button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-[380px] max-w-[95vw] rounded-[28px] overflow-hidden ring-1" style={{ backgroundColor: COLORS.white, borderColor: COLORS.subtleBorder }}>
      <TopBar title="Programar Visita" onBack={onClose} />

      <div className="px-5 pb-24 space-y-3">
        {step === 1 && (
          <div>
            <div className="relative mb-3">
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar cliente..." className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border outline-none" style={{ borderColor: COLORS.subtleBorder }} />
              <Search size={16} className="absolute left-3 top-2.5" color="rgba(4,16,45,0.5)" />
            </div>
            <div className="space-y-2">
              {clients.map((c) => (
                <button key={c.id} onClick={() => { setClient(c); setStep(2); }} className="w-full p-3 rounded-xl border text-left active:scale-[0.99]" style={{ borderColor: COLORS.subtleBorder }}>
                  <div className="text-sm font-medium">{c.name}</div>
                  <div className="text-[11px]" style={{ color: COLORS.textMuted }}>{c.city} • {c.address}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && client && (
          <div className="space-y-3">
            <div>
              <div className="text-sm font-semibold mb-2">Mapa de Visitas</div>
              <VisitsMap points={visitSchedulerMapPoints} />
              <div className="flex items-center gap-4 mt-2 text-[12px]">
                <span className="inline-flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full" style={{ background: '#f59e0b' }}></span> Tu ubicación</span>
                <span className="inline-flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full" style={{ background: '#ef4444' }}></span> Programadas</span>
                <span className="inline-flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full" style={{ background: '#22c55e' }}></span> Completadas</span>
              </div>
            </div>
            <div className="space-y-3">
              <Card className="bg-white p-4">
                <div className="text-sm font-semibold mb-2">Cliente</div>
                <div className="text-sm">{client?.name}</div>
                <div className="text-[11px]" style={{ color: COLORS.textMuted }}>{client?.city} • {client?.address}</div>
              </Card>
              <Card className="bg-white p-4">
                <div className="grid grid-cols-2 gap-3">
                  <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="text-sm rounded-xl border px-3 py-2" style={{ borderColor: COLORS.subtleBorder }} />
                  <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="text-sm rounded-xl border px-3 py-2" style={{ borderColor: COLORS.subtleBorder }} />
                </div>
                 <button onClick={handleGenerateNotes} disabled={isGeneratingNotes} className="w-full mt-3 text-sm flex items-center justify-center gap-2 py-2 rounded-lg" style={{backgroundColor: COLORS.soft, color: COLORS.primary}}>
                    <Sparkles size={16} />
                    {isGeneratingNotes ? 'Generando...' : '✨ Sugerir Notas de Visita'}
                </button>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Notas de la visita" className="w-full text-sm rounded-xl border px-3 py-2 mt-3 min-h-[80px]" style={{ borderColor: COLORS.subtleBorder }} />
              </Card>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-3">
            <Card className="bg-white p-4">
              <div className="text-sm font-semibold mb-2">Resumen</div>
              <div className="text-sm">{client?.name}</div>
              <div className="text-[11px]" style={{ color: COLORS.textMuted }}>{client?.city} • {client?.address}</div>
            </Card>
            <Card className="bg-white p-4">
              <div className="text-sm">{date || "—"} • {time || "—"}</div>
              {notes && <div className="text-[12px] whitespace-pre-wrap" style={{ color: COLORS.textMuted, marginTop: 8 }}>{notes}</div>}
            </Card>
          </div>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 flex justify-center" style={{ pointerEvents: "none" }}>
        <div className="w-[380px] max-w-[95vw] px-5 pb-5" style={{ pointerEvents: "auto" }}>
          <Card className="bg-white p-3">
            <div className="grid grid-cols-2 gap-2">
              {step > 1 ? (
                <button className="py-2 rounded-xl border" style={{ borderColor: COLORS.subtleBorder }} onClick={() => setStep(step - 1)}>Atrás</button>
              ) : (
                <button className="py-2 rounded-xl border" style={{ borderColor: COLORS.subtleBorder }} onClick={onClose}>Cancelar</button>
              )}
              <button className="py-2 rounded-xl font-semibold" style={{ backgroundColor: (step === 1 && !client) || (step === 2 && (!date || !time)) ? "rgba(4,16,45,0.15)" : COLORS.primary, color: (step === 1 && !client) || (step === 2 && (!date || !time)) ? "rgba(4,16,45,0.6)" : COLORS.dark }} onClick={() => { const canNext = step === 1 ? !!client : step === 2 ? !!date && !!time : true; if (!canNext) return; if (step < 3) setStep(step + 1); else { try { if (localStorage.getItem('offline')==='1' && (window).__offlineEnqueue) (window).__offlineEnqueue('visit', { client, date, time, notes, at: new Date().toISOString() }); } catch {} setAlertMessage('Visita confirmada (demo)'); setSaved(true); } }}>{step < 3 ? "Siguiente" : "Confirmar visita"}</button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

// ==========================
// CATALOGO (simple)
// ==========================
function CatalogView({ onClose }) {
  const [q, setQ] = useState("");
  const [maxPrice, setMaxPrice] = useState(Math.max(...DEMO_PRODUCTS.map(p => p.price)));
  const filtered = useMemo(() => DEMO_PRODUCTS.filter(p => {
    const qq = q.toLowerCase();
    if (qq && !(p.name.toLowerCase().includes(qq) || p.sku.toLowerCase().includes(qq))) return false;
    if (p.price > maxPrice) return false;
    return true;
  }), [q, maxPrice]);
  const border = COLORS.subtleBorder;
  return (
    <div className="w-[380px] max-w-[95vw] rounded-[28px] overflow-hidden ring-1" style={{ backgroundColor: COLORS.white, borderColor: COLORS.subtleBorder }}>
      <TopBar title="Catálogo de Productos" onBack={onClose} />
      <div className="px-5 pb-3 flex items-center gap-2">
        <div className="relative flex-1">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar productos..." className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border outline-none" style={{ borderColor: border }} />
          <Search size={16} className="absolute left-3 top-2.5" color="rgba(4,16,45,0.5)" />
        </div>
        <div className="text-xs px-3 py-2 rounded-xl border" style={{ borderColor: border }}>
          Máx. {money(maxPrice)}
        </div>
      </div>
      <div className="px-5 pb-6 space-y-2">
        {filtered.length === 0 ? (
          <Card className="p-10 text-center bg-white">
            <div className="text-sm font-semibold" style={{ color: 'rgba(4,16,45,0.7)' }}>No se encontraron productos</div>
            <div className="text-[12px] mt-1" style={{ color: 'rgba(4,16,45,0.6)' }}>Intentá ajustar la búsqueda</div>
          </Card>
        ) : (
          filtered.map((p) => (
            <Card key={p.sku} className="p-3 bg-white">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold">{p.name}</div>
                  <div className="text-[11px]" style={{ color: COLORS.textMuted }}>{p.sku} • {p.category} • Stock: {p.stock}</div>
                </div>
                <div className="text-sm font-semibold">{money(p.price)}</div>
              </div>
            </Card>
          ))
        )}
      </div>
      <div className="px-5 pb-6">
        <input type="range" min={0} max={Math.max(...DEMO_PRODUCTS.map(p=>p.price))} value={maxPrice} onChange={(e)=>setMaxPrice(Number(e.target.value))} className="w-full" />
      </div>
    </div>
  );
}

// ==========================
// MIS PEDIDOS
// ==========================
function OrdersView({ orders, onClose }) {
    const [selected, setSelected] = useState(null);

    if (selected) {
        const order = selected;
        return (
            <div className="w-[380px] max-w-[95vw] rounded-[28px] overflow-hidden ring-1" style={{ backgroundColor: COLORS.white, borderColor: COLORS.subtleBorder }}>
                <TopBar title={`Pedido #${order.id.split('-')[1]}`} onBack={() => setSelected(null)} />
                <div className="px-5 pb-6 space-y-3">
                    <Card className="bg-white p-4">
                        <div className="text-sm font-semibold mb-2">Cliente</div>
                        <div className="text-sm">{order.client.name}</div>
                        <div className="text-[11px]" style={{ color: COLORS.textMuted }}>{order.client.city} • {order.client.address}</div>
                    </Card>
                    <Card className="bg-white p-4">
                        <div className="text-sm font-semibold mb-2">Productos</div>
                        <div className="space-y-2">
                        {Object.entries(order.cart).map(([sku, qty]) => {
                            const product = DEMO_PRODUCTS.find(p => p.sku === sku);
                            if (!product || qty === 0) return null;
                            return (
                                <div key={sku} className="flex justify-between items-center text-sm">
                                    <div>
                                        <span>{product.name}</span>
                                        <span className="text-[11px]" style={{ color: COLORS.textMuted }}> x{qty}</span>
                                    </div>
                                    <div className="font-medium">{money(product.price * qty)}</div>
                                </div>
                            );
                        })}
                        </div>
                        <div className="border-t my-2" style={{ borderColor: COLORS.subtleBorder }}></div>
                        <div className="flex justify-between items-center font-semibold">
                            <div>Total</div>
                            <div>{money(order.subtotal)}</div>
                        </div>
                    </Card>
                    <Card className="bg-white p-4">
                        <div className="text-sm font-semibold mb-2">Envío</div>
                        <div className="text-sm">{order.shipping.details}</div>
                        {order.shipping.type === 'propio' && (
                            <button 
                                className="mt-3 w-full text-xs px-3 py-2 rounded-xl border font-medium" 
                                style={{ borderColor: COLORS.soft, backgroundColor: COLORS.soft, color: COLORS.primary }}
                                onClick={() => window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(order.client.address + ', ' + order.client.city)}`, '_blank')}
                            >
                                Sugerir ruta con mapas
                            </button>
                        )}
                    </Card>
                </div>
            </div>
        );
    }
    
    return (
        <div className="w-[380px] max-w-[95vw] rounded-[28px] overflow-hidden ring-1" style={{ backgroundColor: COLORS.white, borderColor: COLORS.subtleBorder }}>
            <TopBar title="Mis Pedidos" onBack={onClose} />
            <div className="px-5 pb-6">
                {orders.length === 0 ? (
                    <Card className="p-10 text-center bg-white">
                        <div className="text-sm font-semibold" style={{ color: 'rgba(4,16,45,0.7)' }}>No has creado pedidos</div>
                        <div className="text-[12px] mt-1" style={{ color: 'rgba(4,16,45,0.6)' }}>Crea tu primer pedido desde el panel principal.</div>
                    </Card>
                ) : (
                    <div className="space-y-2">
                        {[...orders].sort((a, b) => new Date(b.at) - new Date(a.at)).map((order) => (
                            <button key={order.id} className="w-full text-left" onClick={() => setSelected(order)}>
                                <Card className="p-3 bg-white hover:bg-gray-50 active:scale-[0.99] transition-transform">
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <div className="text-sm font-semibold">{order.client.name}</div>
                                            <div className="text-[11px]" style={{ color: COLORS.textMuted }}>{new Date(order.at).toLocaleString('es-AR')}</div>
                                        </div>
                                        <div className="text-sm font-semibold">{money(order.subtotal)}</div>
                                    </div>
                                </Card>
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

// ==========================
// REPORTES FOTOGRÁFICOS
// ==========================
function PhotoReportView({ onClose, setAlertMessage, callGeminiAPI }) {
    const [reports, setReports] = useState(() => { try { return JSON.parse(localStorage.getItem('photoReports') || JSON.stringify(DEMO_PHOTO_REPORTS)); } catch { return DEMO_PHOTO_REPORTS; } });
    const [view, setView] = useState('list'); // list, new
    const [q, setQ] = useState("");

    useEffect(() => { try { localStorage.setItem('photoReports', JSON.stringify(reports)); } catch {} }, [reports]);

    const filteredReports = useMemo(() => reports.filter(r => r.title.toLowerCase().includes(q.toLowerCase())), [reports, q]);
    
    const todaysReports = useMemo(() => {
        const today = new Date().toLocaleDateString('es-AR');
        return reports.filter(r => new Date(r.date).toLocaleDateString('es-AR') === today);
    }, [reports]);

    const geoReports = useMemo(() => reports.filter(r => r.geo), [reports]);
    
    const mapPoints = useMemo(() => 
        geoReports.map(r => ({
            lat: r.lat,
            lng: r.lng,
            label: r.title,
            color: '#22c55e'
        })), 
    [geoReports]);

    const handleCreateReport = (newReportData) => {
        const newReport = {
            id: `PR-${Date.now()}`,
            ...newReportData,
            geo: true,
            lat: jitter(SALTA_CENTER.lat, 0.04),
            lng: jitter(SALTA_CENTER.lng, 0.04),
        }
        setReports(prev => [newReport, ...prev]);
        setView('list');
        setAlertMessage('Reporte creado con éxito');
    }

    if (view === 'new') {
        return <NewPhotoReport onBack={() => setView('list')} onCreate={handleCreateReport} callGeminiAPI={callGeminiAPI} setAlertMessage={setAlertMessage} />
    }
    
    return (
        <div className="w-[380px] max-w-[95vw] rounded-[28px] overflow-hidden ring-1" style={{ backgroundColor: COLORS.white, borderColor: COLORS.subtleBorder }}>
            <TopBar title="Reportes Fotográficos" onBack={onClose}>
                 <button className="text-xs px-2 py-1 rounded-lg border flex items-center gap-1" style={{borderColor: COLORS.subtleBorder}}>
                    <Upload size={14}/> Sincronizar
                </button>
                 <button onClick={() => setView('new')} className="text-xs px-2 py-1 rounded-lg flex items-center gap-1 text-white" style={{backgroundColor: COLORS.primary}}>
                    <Plus size={14}/> Nuevo
                </button>
            </TopBar>
            
            <div className="p-5 space-y-4">
                <div className="relative">
                  <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar reportes..." className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border outline-none" style={{ borderColor: COLORS.subtleBorder }} />
                  <Search size={16} className="absolute left-3 top-2.5" color="rgba(4,16,45,0.5)" />
                </div>
                
                <div className="space-y-2">
                    {filteredReports.map(report => (
                        <Card key={report.id} className="p-3">
                            <div className="flex justify-between items-start">
                                <div>
                                    <div className="font-semibold text-sm">{report.title}</div>
                                    <div className="text-xs" style={{color: COLORS.textMuted}}>{new Date(report.date).toLocaleString('es-AR')}</div>
                                </div>
                                <div className={`text-xs px-2 py-0.5 rounded-full ${report.geo ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                                    {report.geo ? 'geolocalizado' : 'sin geo'}
                                </div>
                            </div>
                           {report.notes && <p className="text-xs mt-2" style={{color: COLORS.textMuted}}>{report.notes}</p>}
                        </Card>
                    ))}
                </div>

                <Card className="p-4">
                    <div className="text-sm font-medium mb-2" style={{ color: COLORS.dark }}>Mapa de Reportes</div>
                    <VisitsMap points={mapPoints} />
                    <div className="flex items-center gap-4 mt-3 text-[12px]">
                        <span className="inline-flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full" style={{ background: '#22c55e' }}></span> geolocalizados</span>
                    </div>
                </Card>

                 <Card className="p-4">
                     <h3 className="font-semibold text-sm mb-2">Reportes de Hoy</h3>
                     {todaysReports.length > 0 ? (
                        <div className="space-y-2">
                            {todaysReports.map(r => (
                                <div key={r.id} className="flex items-center gap-3 text-sm">
                                    <FileText size={16} className="text-gray-400"/>
                                    <div className="flex-1">{r.title}</div>
                                    <div className="text-xs" style={{color: COLORS.textMuted}}>{new Date(r.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                                </div>
                            ))}
                        </div>
                     ): (
                        <p className="text-xs text-center py-2" style={{color: COLORS.textMuted}}>No tienes reportes de hoy</p>
                     )}
                 </Card>

                <Card className="p-4">
                     <h3 className="font-semibold text-sm mb-2">Estadísticas</h3>
                     <div className="grid grid-cols-2 gap-3">
                         <div className="p-3 rounded-lg text-center" style={{backgroundColor: COLORS.subtleBg}}>
                             <div className="text-2xl font-bold" style={{color: COLORS.primary}}>{reports.length}</div>
                             <div className="text-xs" style={{color: COLORS.textMuted}}>Total Reportes</div>
                         </div>
                         <div className="p-3 rounded-lg text-center" style={{backgroundColor: COLORS.subtleBg}}>
                             <div className="text-2xl font-bold" style={{color: COLORS.primary}}>{geoReports.length}</div>
                             <div className="text-xs" style={{color: COLORS.textMuted}}>Geolocalizados</div>
                         </div>
                     </div>
                 </Card>
            </div>
        </div>
    )
}

function NewPhotoReport({ onBack, onCreate, callGeminiAPI, setAlertMessage }) {
    const [client, setClient] = useState(null);
    const [qClient, setQClient] = useState("");
    const [title, setTitle] = useState('');
    const [notes, setNotes] = useState('');
    const [photo, setPhoto] = useState(null);
    const [isGenerating, setIsGenerating] = useState(false);

    const clients = useMemo(() => DEMO_CLIENTS.filter(c => c.name.toLowerCase().includes(qClient.toLowerCase())), [qClient]);

    const handleSave = () => {
        if (!client || !photo || !title) return;
        onCreate({
            title,
            notes,
            clientId: client.id,
            clientName: client.name,
            photoUrl: photo,
            date: new Date().toISOString(),
        });
    }
    
    const handleTakePhoto = () => {
      const placeholderUrl = `https://placehold.co/600x400/${COLORS.primary.substring(1)}/white?text=${encodeURIComponent(title || 'Foto Visita')}`;
      setPhoto(placeholderUrl);
    };

    const handleGenerateDescription = async () => {
        if (!title || !client) {
            setAlertMessage("Por favor, selecciona un cliente y escribe un título para el reporte.");
            return;
        }
        setIsGenerating(true);
        const prompt = `Actúa como un asistente de ventas. Genera una nota breve para un reporte fotográfico titulado "${title}" para el cliente "${client.name}". Describe una situación de venta común, como revisar el stock de un producto, el orden de una góndola, o una promoción visible.`;
        try {
            const generatedNotes = await callGeminiAPI(prompt);
            setNotes(generatedNotes);
        } catch (error) {
            setAlertMessage("Error al generar la descripción. Intenta de nuevo.");
            console.error(error);
        } finally {
            setIsGenerating(false);
        }
    };
    
    if(!client) {
        return (
             <div className="w-[380px] max-w-[95vw] rounded-[28px] overflow-hidden ring-1" style={{ backgroundColor: COLORS.white, borderColor: COLORS.subtleBorder }}>
                <TopBar title="Nuevo Reporte (Paso 1)" onBack={onBack} />
                <div className="p-5">
                    <p className="text-sm mb-2">Selecciona un cliente</p>
                    <div className="relative mb-3">
                        <input value={qClient} onChange={(e) => setQClient(e.target.value)} placeholder="Buscar cliente..." className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border outline-none" style={{ borderColor: COLORS.subtleBorder }} />
                        <Search size={16} className="absolute left-3 top-2.5" color="rgba(4,16,45,0.5)" />
                    </div>
                    <div className="space-y-2">
                        {clients.map((c) => (
                            <button key={c.id} onClick={() => setClient(c)} className="w-full p-3 rounded-xl border text-left active:scale-[0.99]" style={{ borderColor: COLORS.subtleBorder }}>
                                <div className="text-sm font-medium">{c.name}</div>
                                <div className="text-[11px]" style={{ color: COLORS.textMuted }}>{c.city} • {c.address}</div>
                            </button>
                        ))}
                    </div>
                </div>
             </div>
        )
    }

    return (
        <div className="w-[380px] max-w-[95vw] rounded-[28px] overflow-hidden ring-1" style={{ backgroundColor: COLORS.white, borderColor: COLORS.subtleBorder }}>
            <TopBar title="Nuevo Reporte" onBack={onBack} />
            <div className="p-5 space-y-4">
                 <Card className="p-4">
                    <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Título del reporte (ej. Góndola COTO)" className="w-full text-sm rounded-xl border px-3 py-2" style={{ borderColor: COLORS.subtleBorder }} />
                 </Card>
                 <Card className="p-4">
                    <div className="text-sm font-semibold mb-2">Fotografía</div>
                    {photo ? (
                        <img src={photo} alt="Vista previa" className="rounded-lg w-full h-auto" />
                    ) : (
                        <button onClick={handleTakePhoto} className="w-full flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-xl" style={{ borderColor: COLORS.subtleBorder, color: COLORS.textMuted }}>
                            <Camera size={32} />
                            <span className="mt-2 text-sm">Tomar Foto</span>
                        </button>
                    )}
                </Card>
                 <Card className="p-4">
                    <button onClick={handleGenerateDescription} disabled={isGenerating || !photo || !title} className="w-full mb-3 text-sm flex items-center justify-center gap-2 py-2 rounded-lg disabled:opacity-50" style={{backgroundColor: COLORS.soft, color: COLORS.primary}}>
                        <Sparkles size={16} />
                        {isGenerating ? 'Generando...' : '✨ Generar descripción con IA'}
                    </button>
                    <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Notas del reporte..." className="w-full text-sm rounded-xl border px-3 py-2 min-h-[80px]" style={{ borderColor: COLORS.subtleBorder }} />
                 </Card>
                <div className="grid grid-cols-2 gap-2 pt-4">
                    <button className="py-2 rounded-xl border" style={{ borderColor: COLORS.subtleBorder }} onClick={onBack}>Cancelar</button>
                    <button className="py-2 rounded-xl font-semibold" style={{ backgroundColor: (title && photo) ? COLORS.primary : "rgba(4,16,45,0.15)", color: (title && photo) ? COLORS.dark : "rgba(4,16,45,0.6)" }} onClick={handleSave} disabled={!title || !photo}>Guardar Reporte</button>
                </div>
            </div>
        </div>
    )
}


// ==========================
// CUSTOM ALERT MODAL
// ==========================
function AlertModal({ message, onClose }) {
  if (!message) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 m-4 w-[320px] max-w-[90vw] text-center shadow-lg animate-fade-in-up">
        <p className="mb-4" style={{ color: COLORS.dark }}>{message}</p>
        <button onClick={onClose} className="w-full py-2 rounded-xl font-semibold" style={{ backgroundColor: COLORS.primary, color: COLORS.dark }}>
          Entendido
        </button>
      </div>
      <style>{`
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(20px) scale(0.95); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .animate-fade-in-up { animation: fade-in-up 0.3s ease-out forwards; }
      `}</style>
    </div>
  );
}

// ==========================
// LOADING MODAL
// ==========================
function LoadingModal({ message }) {
    if (!message) return null;
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-6 m-4 w-[320px] max-w-[90vw] text-center shadow-lg flex flex-col items-center">
                <div className="w-8 h-8 border-2 border-t-blue-500 border-gray-200 rounded-full animate-spin"></div>
                <p className="mt-4 text-sm" style={{ color: COLORS.textMuted }}>{message}</p>
            </div>
        </div>
    );
}


// ==========================
// APP
// ==========================
export default function MobileSalesDashboard() {
  const [route, setRoute] = useState("dashboard");
  const [offline, setOffline] = useState(() => (typeof window !== 'undefined' && localStorage.getItem('offline') === '1'));
  const [queue, setQueue] = useState(() => { try { return JSON.parse(localStorage.getItem('queue') || '[]'); } catch { return []; } });
  const [alertMessage, setAlertMessage] = useState(null);
  const [orders, setOrders] = useState(() => { try { return JSON.parse(localStorage.getItem('orders') || JSON.stringify(DEMO_ORDERS)); } catch { return DEMO_ORDERS; } });
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');

  // Gemini API call helper
  const callGeminiAPI = async (prompt) => {
    setIsLoading(true);
    setLoadingMessage('Procesando con IA...');
    const apiKey = "";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        });
        if (!response.ok) {
            throw new Error(`API call failed with status: ${response.status}`);
        }
        const result = await response.json();
        const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) {
             throw new Error("No text found in API response.");
        }
        return text;
    } catch (error) {
        console.error("Gemini API Error:", error);
        throw error;
    } finally {
        setIsLoading(false);
        setLoadingMessage('');
    }
  };

  useEffect(() => { try { localStorage.setItem('offline', offline ? '1' : '0'); } catch {} }, [offline]);
  useEffect(() => { try { localStorage.setItem('queue', JSON.stringify(queue)); } catch {} }, [queue]);
  useEffect(() => { try { localStorage.setItem('orders', JSON.stringify(orders)); } catch {} }, [orders]);
  
  useEffect(() => { (window).__offlineEnqueue = (type, payload) => setQueue(q => [...q, { id: Date.now(), type, payload }]); return () => { try { delete (window).__offlineEnqueue; } catch {} }; }, []);
  
  const handleCreateOrder = (newOrder) => {
    setOrders(o => [...o, newOrder]);
    setRoute("dashboard");
    setAlertMessage("¡Pedido creado con éxito!");
  };
  
  const sync = () => { 
    if (queue.length === 0) {
        setAlertMessage('No hay operaciones pendientes para sincronizar.');
        return;
    }; 
    setQueue([]); 
    setAlertMessage('Sincronizado (demo): ' + new Date().toLocaleString()); 
  };
  
  const theme = "light";
  const bgPage = theme === "light" ? "#f7f9fc" : COLORS.dark;

  const mainContent = () => {
      if (route === "new") return (<div className="w-full flex justify-center py-6" style={{ backgroundColor: bgPage }}><NewOrder onClose={() => setRoute("dashboard")} onOrderCreated={handleCreateOrder} /></div>);
      if (route === "visit") return (<div className="w-full flex justify-center py-6" style={{ backgroundColor: bgPage }}><VisitScheduler onClose={() => setRoute("dashboard")} setAlertMessage={setAlertMessage} callGeminiAPI={callGeminiAPI} /></div>);
      if (route === "catalog") return (<div className="w-full flex justify-center py-6" style={{ backgroundColor: bgPage }}><CatalogView onClose={() => setRoute("dashboard")} /></div>);
      if (route === "clients") return (<div className="w-full flex justify-center py-6" style={{ backgroundColor: bgPage }}><ClientsView onClose={() => setRoute("dashboard")} /></div>);
      if (route === "orders") return (<div className="w-full flex justify-center py-6" style={{ backgroundColor: bgPage }}><OrdersView orders={orders} onClose={() => setRoute("dashboard")} /></div>);
      if (route === "photoreport") return (<div className="w-full flex justify-center py-6" style={{ backgroundColor: bgPage }}><PhotoReportView onClose={() => setRoute("dashboard")} setAlertMessage={setAlertMessage} callGeminiAPI={callGeminiAPI} /></div>);

      return (
        <div className="w-full flex justify-center py-6" style={{ backgroundColor: bgPage }}>
          <div className="w-[380px] max-w-[95vw] rounded-[28px] overflow-hidden ring-1" style={{ backgroundColor: COLORS.white, borderColor: COLORS.subtleBorder }}>
            {/* Header con logo y toggle offline */}
            <div className="px-5 pt-5 pb-3" style={{ color: COLORS.dark }}>
              <div className="flex items-center justify-between mb-3">
                <Logo />
                <button onClick={() => setOffline(o => !o)} className="text-[10px] px-2 py-1 rounded-lg border flex items-center gap-1 shrink-0 active:scale-[0.98]" style={{ borderColor: COLORS.subtleBorder, backgroundColor: offline ? COLORS.soft : COLORS.white }}>
                  {offline ? <WifiOff size={12} color={COLORS.primary} /> : <Wifi size={12} color={COLORS.primary} />}
                  Trabajar offline
                </button>
              </div>
              <div>
                <div className="text-base font-semibold">¡Hola, Vendedor!</div>
                <div className="text-[11px]" style={{ color: COLORS.textMuted }}>Listo para vender</div>
              </div>
            </div>

            {/* Banner offline / cola */}
            {offline && (
              <div className="px-5">
                <Card className="p-3 bg-white">
                  <div className="flex items-center justify-between">
                    <div className="text-[12px]" style={{ color: COLORS.textMuted }}>Estás en <b>modo offline</b>. Los cambios quedarán en cola.</div>
                    <button onClick={sync} className="text-xs px-3 py-2 rounded-xl border flex items-center gap-2" style={{ borderColor: COLORS.subtleBorder }}>
                      <RefreshCw size={14} />
                      Sincronizar ({queue.length})
                    </button>
                  </div>
                </Card>
              </div>
            )}

            {/* Indicadores primero */}
            <div className="px-5 mt-5">
              <details className="rounded-2xl border bg-white p-4" style={{ borderColor: COLORS.subtleBorder }}>
                <summary className="text-sm font-semibold cursor-pointer" style={{ color: COLORS.dark }}>Indicadores</summary>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <KPI icon={ShoppingCart} title="Ventas del Mes" value={money(KPI_SALES_MONTH)} caption={`${KPI_ORDERS_MONTH} pedidos aprobados`} />
                  <Card className="p-3 bg-white">
                    <div className="flex items-start gap-2">
                      <div className="rounded-xl p-2" style={{ backgroundColor: COLORS.soft }}>
                        <Target size={16} color={COLORS.primary} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[11px]" style={{ color: COLORS.dark }}>Meta Mensual</div>
                        <AutoFitText text={`${KPI_GOAL_PERCENT.toFixed(1)}%`} maxPx={16} minPx={10} color={COLORS.primary} />
                        <div className="mt-2"><Progress value={KPI_GOAL_PERCENT} /></div>
                        <div className="text-[10px] mt-1" style={{ color: COLORS.textMuted }}>{money(KPI_GOAL_TOTAL)} objetivo</div>
                      </div>
                    </div>
                  </Card>
                  <KPI icon={Gauge} title="Esta Semana" value={money(KPI_SALES_WEEK)} caption={`${KPI_ORDERS_WEEK} pedidos (últ. 7 días)`} />
                  <KPI icon={CalendarClock} title="Promedio Diario" value={money(KPI_AVG_DAY)} caption="Basado en el mes actual" />
                </div>
                <div className="mt-4">
                  <div className="text-sm font-medium mb-3" style={{ color: COLORS.dark }}>Ventas de los Últimos 7 Días</div>
                  <div className="h-40 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={data7d} margin={{ top: 5, right: 12, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(4,16,45,0.06)" />
                        <XAxis dataKey="d" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} stroke="rgba(4,16,45,0.7)" />
                        <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} stroke="rgba(4,16,45,0.7)" />
                        <Tooltip contentStyle={{ backgroundColor: COLORS.white, borderColor: COLORS.subtleBorder, borderWidth: 1, borderRadius: 12, color: COLORS.dark }} />
                        <Line type="monotone" dataKey="v" stroke={COLORS.primary} strokeWidth={3} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </details>
            </div>

            {/* Mapa de Visitas */}
            <div className="px-5 mt-5">
              <VisitsMapPanel onOpenClient={() => setRoute('clients')} />
            </div>

            {/* Acciones rápidas */}
            <div className="px-5 mt-5">
              <div className="text-sm font-semibold mb-2" style={{ color: COLORS.dark }}>Acciones Rápidas</div>
              <div className="space-y-3">
                <button
                  className="w-full py-3 rounded-xl font-semibold active:scale-[0.99]"
                  style={{ backgroundColor: COLORS.primary, color: COLORS.dark }}
                  onClick={() => setRoute('orders')}
                >
                  Mis Pedidos
                </button>
                 <div className="grid grid-cols-2 gap-3">
                    <QuickAction icon={Plus} label="+ Nuevo Pedido" onClick={() => setRoute('new')} />
                    <QuickAction icon={CalendarClock} label="Programar visita" onClick={() => setRoute('visit')} />
                    <QuickAction icon={Users} label="Mis clientes" onClick={() => setRoute('clients')} />
                    <QuickAction icon={Book} label="Ver catálogo" onClick={() => setRoute('catalog')} />
                </div>
                <QuickAction icon={Camera} label="Reporte fotográfico" onClick={() => setRoute('photoreport')} />
              </div>
            </div>

            <div className="h-6" />
          </div>
        </div>
      );
  }

  return (
    <>
        {mainContent()}
        <AlertModal message={alertMessage} onClose={() => setAlertMessage(null)} />
        <LoadingModal message={isLoading ? loadingMessage : ''} />
    </>
  );
}
