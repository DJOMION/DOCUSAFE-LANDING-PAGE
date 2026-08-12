import { useState, useRef, useCallback, useEffect } from "react";

// ─── PALETTE & TOKENS ────────────────────────────────────────────
const C = {
  sidebar:  "#0F1117",
  bg:       "#F8F9FB",
  card:     "#FFFFFF",
  primary:  "#2563EB",
  accent:   "#c8f135",
  danger:   "#EF4444",
  success:  "#10B981",
  muted:    "#6B7280",
  border:   "#E5E7EB",
  dark:     "#111827",
  light:    "#F3F4F6",
};

// ─── MOCK DATA ────────────────────────────────────────────────────
const INIT_CAT_META = {
  Identité:      { color: "#2563EB", bg: "#EFF6FF", icon: "🪪", tags: ["#CNI","#passeport","#identité"] },
  Santé:         { color: "#10B981", bg: "#ECFDF5", icon: "🏥", tags: ["#ordonnance","#médical","#santé"] },
  Finance:       { color: "#F59E0B", bg: "#FFFBEB", icon: "💶", tags: ["#RIB","#facture","#banque"] },
  Administratif: { color: "#8B5CF6", bg: "#F5F3FF", icon: "🗂️", tags: ["#CAF","#attestation","#admin"] },
  Autre:         { color: "#6B7280", bg: "#F9FAFB", icon: "📎", tags: ["#divers","#document"] },
};

const PALETTE_COLORS = [
  { hex:"#2563EB", bg:"#EFF6FF" }, { hex:"#10B981", bg:"#ECFDF5" },
  { hex:"#F59E0B", bg:"#FFFBEB" }, { hex:"#8B5CF6", bg:"#F5F3FF" },
  { hex:"#EF4444", bg:"#FEF2F2" }, { hex:"#EC4899", bg:"#FDF2F8" },
  { hex:"#06B6D4", bg:"#ECFEFF" }, { hex:"#F97316", bg:"#FFF7ED" },
  { hex:"#6B7280", bg:"#F9FAFB" }, { hex:"#c8f135", bg:"#F7FFE5" },
];
const EMOJI_LIST = ["📁","🪪","🏥","💶","🗂️","📎","🏠","🚗","✈️","🎓","💼","📜","🔑","🧾","📸","🩺","⚖️","🌍","🤝","🏆"];

const INIT_DOCS = [
  { id:1, name:"Carte Identité Nationale", category:"Identité",      size:"1.2 MB", date:"2026-06-27", tags:["#CNI","#identité","#officiel"],       aiScore:98 },
  { id:2, name:"Passeport Biométrique",    category:"Identité",      size:"2.1 MB", date:"2026-06-25", tags:["#passeport","#voyage","#identité"],    aiScore:97 },
  { id:3, name:"Ordonnance Dr. Koné",      category:"Santé",         size:"540 KB", date:"2026-06-22", tags:["#ordonnance","#médical","#santé"],     aiScore:94 },
  { id:4, name:"Relevé Compte Juin",       category:"Finance",       size:"890 KB", date:"2026-06-18", tags:["#relevé","#banque","#finance"],        aiScore:96 },
  { id:5, name:"Attestation CAF 2026",     category:"Administratif", size:"420 KB", date:"2026-06-15", tags:["#CAF","#attestation","#admin"],        aiScore:91 },
  { id:6, name:"Facture EDF Juin",         category:"Finance",       size:"310 KB", date:"2026-06-10", tags:["#facture","#énergie","#finance"],      aiScore:95 },
  { id:7, name:"Résultat Analyse Sang",    category:"Santé",         size:"650 KB", date:"2026-06-05", tags:["#analyse","#labo","#santé"],           aiScore:93 },
  { id:8, name:"Certificat Scolarité",     category:"Administratif", size:"380 KB", date:"2026-05-28", tags:["#école","#certificat","#admin"],       aiScore:89 },
  { id:9, name:"Logo WÉMAN",               category:"Autre",         size:"210 KB", date:"2026-06-27", tags:["#Wéman","#marque","#design"],          aiScore:72, preview:"logo" },
];

const CONTACTS = [
  { id:1, name:"Jean Dupont",   email:"j.dupont@cabinet.fr",     company:"Cabinet Dupont", initials:"JD", color:"#2563EB" },
  { id:2, name:"Marie Laurent", email:"m.laurent@conseil.fr",    company:"Conseil & Co",   initials:"ML", color:"#8B5CF6" },
  { id:3, name:"Paul Bernard",  email:"p.bernard@entreprise.com",company:"Entreprise B",   initials:"PB", color:"#10B981" },
  { id:4, name:"Sophie Martin", email:"s.martin@agence.fr",      company:"Agence Martin",  initials:"SM", color:"#F59E0B" },
  { id:5, name:"Thomas Petit",  email:"t.petit@partner.com",     company:"Partner SA",     initials:"TP", color:"#EF4444" },
];

const HISTORY = [
  { id:1, action:"Envoi",    file:"Carte Identité Nationale", to:"Jean Dupont",   date:"27/06/2026 14:32", secured:true  },
  { id:2, action:"Ouverture",file:"Attestation CAF 2026",     to:"Paul Bernard",  date:"27/06/2026 11:20", secured:false },
  { id:3, action:"Import",   file:"Logo WÉMAN",               to:"—",             date:"27/06/2026 09:05", secured:false },
  { id:4, action:"Scan",     file:"Ordonnance Dr. Koné",      to:"—",             date:"26/06/2026 16:44", secured:false },
  { id:5, action:"Envoi",    file:"Relevé Compte Juin",       to:"Marie Laurent", date:"25/06/2026 10:11", secured:true  },
];

const AI_LABELS = ["Analyse du document…","Détection du type…","Extraction des métadonnées…","Classification IA…","Attribution de la catégorie…"];
const GEN_MSGS  = [
  "Bonjour,\n\nVeuillez trouver ci-joint le document mentionné lors de notre échange.\nN'hésitez pas à me contacter pour toute question.\n\nCordialement,",
  "Bonjour,\n\nJe vous transmets le fichier demandé. Merci d'en accuser réception.\n\nBien à vous,",
  "Bonjour,\n\nSuite à notre conversation, vous trouverez en pièce jointe le document concerné.\n\nCordialement,",
];

// ─── HELPERS ──────────────────────────────────────────────────────
const today = () => new Date().toISOString().slice(0,10);
const fmtDate = (d) => new Date(d).toLocaleDateString("fr-FR",{day:"2-digit",month:"long",year:"numeric"});
const fmtSize = (b) => b < 1024 ? b+"B" : b < 1048576 ? (b/1024).toFixed(0)+"KB" : (b/1048576).toFixed(1)+"MB";
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const SCAN_IDLE=0, SCAN_PREVIEW=1, SCAN_PROC=2, SCAN_DONE=3;

// ─── MICRO-COMPONENTS ─────────────────────────────────────────────
function Avatar({ name, color, size=38 }) {
  return <div style={{ width:size, height:size, borderRadius:"50%", background:color||C.primary, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:800, fontSize:size*0.35, color:"#fff", flexShrink:0, letterSpacing:-0.5 }}>{name?.slice(0,2).toUpperCase()}</div>;
}

function Badge({ children, color="#2563EB" }) {
  return <span style={{ background:color+"18", color, fontSize:10, fontWeight:700, padding:"2px 8px", borderRadius:999, letterSpacing:0.5, whiteSpace:"nowrap" }}>{children}</span>;
}

function Tag({ children }) {
  return <span style={{ background:C.light, color:C.muted, fontSize:11, fontWeight:500, padding:"2px 7px", borderRadius:4 }}>{children}</span>;
}

function DocPreview({ doc }) {
  if (doc?.preview === "logo") return (
    <div style={{ width:"100%", height:"100%", background:"#0a0a08", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:6 }}>
      <div style={{ width:44, height:44, border:`2px solid ${C.accent}`, borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20 }}>🛡️</div>
      <span style={{ color:C.accent, fontWeight:800, fontSize:13, letterSpacing:2 }}>WÉMAN</span>
    </div>
  );
  const m = catMeta[doc?.category] || catMeta["Autre"];
  return (
    <div style={{ width:"100%", height:"100%", background:m.bg, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
      <svg width="44" height="54" viewBox="0 0 44 54"><rect x="1" y="1" width="42" height="52" rx="5" fill="white" stroke={m.color} strokeWidth="1.5" opacity="0.5"/><path d="M27 1 L43 17" stroke={m.color} strokeWidth="1.5" opacity="0.4"/><text x="22" y="38" textAnchor="middle" fontSize="9" fontWeight="700" fill={m.color} fontFamily="Inter,sans-serif">{doc?.category?.slice(0,3).toUpperCase()}</text></svg>
    </div>
  );
}

// ─── AUTH SCREEN ──────────────────────────────────────────────────
function AuthScreen({ onLogin }) {
  const [mode, setMode]     = useState("choose"); // choose | phone | otp
  const [profile, setProfile] = useState(null);   // "particulier" | "pro"
  const [phone, setPhone]   = useState("");
  const [otp, setOtp]       = useState(["","","","","",""]);
  const [loading, setLoading] = useState(false);
  const [shaking, setShaking] = useState(false);
  const otpRefs = useRef([]);

  const shake = () => { setShaking(true); setTimeout(() => setShaking(false), 500); };

  const handlePhoneSubmit = () => {
    const clean = phone.replace(/\s/g,"");
    if (clean.length < 8) { shake(); return; }
    setLoading(true);
    setTimeout(() => { setLoading(false); setMode("otp"); }, 1200);
  };

  const handleOtpChange = (i, val) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...otp]; next[i] = val;
    setOtp(next);
    if (val && i < 5) otpRefs.current[i+1]?.focus();
    if (next.every(d => d !== "")) {
      setLoading(true);
      setTimeout(() => onLogin(profile), 1000);
    }
  };

  const handleOtpKey = (i, e) => {
    if (e.key === "Backspace" && !otp[i] && i > 0) otpRefs.current[i-1]?.focus();
  };

  return (
    <div style={{ minHeight:"100vh", background:C.sidebar, display:"flex", alignItems:"center", justifyContent:"center", position:"relative", overflow:"hidden" }}>
      {/* Background decoration */}
      <div style={{ position:"absolute", top:-120, right:-120, width:400, height:400, borderRadius:"50%", background:`${C.accent}08`, border:`1px solid ${C.accent}15` }} />
      <div style={{ position:"absolute", bottom:-80, left:-80, width:260, height:260, borderRadius:"50%", background:`${C.primary}12`, border:`1px solid ${C.primary}20` }} />

      <div style={{ width:"100%", maxWidth:440, padding:"0 24px", position:"relative", zIndex:1 }}>
        {/* Logo */}
        <div style={{ textAlign:"center", marginBottom:40 }}>
          <div style={{ display:"inline-flex", alignItems:"center", gap:12, marginBottom:12 }}>
            <div style={{ width:48, height:48, background:`linear-gradient(135deg,${C.primary},#60A5FA)`, borderRadius:14, display:"flex", alignItems:"center", justifyContent:"center", fontSize:24 }}>🛡️</div>
            <div style={{ textAlign:"left" }}>
              <div style={{ fontFamily:"Syne,sans-serif", fontWeight:800, fontSize:26, color:"#fff", letterSpacing:-0.5 }}>WÉMAN</div>
              <div style={{ fontSize:11, color:"#6B7280", letterSpacing:1 }}>COFFRE-FORT INTELLIGENT</div>
            </div>
          </div>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:6 }}>
            <div style={{ width:7, height:7, borderRadius:"50%", background:C.success }} className="pulse" />
            <span style={{ fontSize:11, color:C.success, fontWeight:600, letterSpacing:0.5 }}>AFRICA · DIASPORA · EUROPE</span>
          </div>
        </div>

        <div style={{ background:"#1A1D27", borderRadius:20, padding:32, border:"1px solid #2E3347", boxShadow:"0 32px 80px rgba(0,0,0,.5)" }}>
          {/* CHOOSE PROFILE */}
          {mode === "choose" && (
            <>
              <div style={{ textAlign:"center", marginBottom:28 }}>
                <div style={{ fontFamily:"Syne,sans-serif", fontWeight:800, fontSize:22, color:"#fff", marginBottom:8 }}>Bienvenue</div>
                <div style={{ fontSize:14, color:"#6B7280" }}>Choisissez votre profil pour continuer</div>
              </div>
              <div style={{ display:"grid", gap:14 }}>
                <button onClick={() => { setProfile("particulier"); setMode("phone"); }} style={{ background:"none", border:"1.5px solid #2E3347", borderRadius:14, padding:"20px 18px", cursor:"pointer", textAlign:"left", transition:"all .2s", color:"#fff", fontFamily:"Inter,sans-serif" }}
                  onMouseOver={e => { e.currentTarget.style.borderColor = C.primary; e.currentTarget.style.background = `${C.primary}12`; }}
                  onMouseOut={e => { e.currentTarget.style.borderColor = "#2E3347"; e.currentTarget.style.background = "none"; }}>
                  <div style={{ display:"flex", alignItems:"center", gap:14 }}>
                    <div style={{ fontSize:28 }}>👤</div>
                    <div>
                      <div style={{ fontWeight:700, fontSize:15, marginBottom:3 }}>Particulier</div>
                      <div style={{ fontSize:12, color:"#6B7280" }}>Gérez vos documents personnels — CNI, santé, finance…</div>
                    </div>
                    <div style={{ marginLeft:"auto", color:"#2E3347", fontSize:18 }}>›</div>
                  </div>
                </button>
                <button onClick={() => { setProfile("pro"); setMode("phone"); }} style={{ background:"none", border:"1.5px solid #2E3347", borderRadius:14, padding:"20px 18px", cursor:"pointer", textAlign:"left", transition:"all .2s", color:"#fff", fontFamily:"Inter,sans-serif" }}
                  onMouseOver={e => { e.currentTarget.style.borderColor = C.accent; e.currentTarget.style.background = `${C.accent}08`; }}
                  onMouseOut={e => { e.currentTarget.style.borderColor = "#2E3347"; e.currentTarget.style.background = "none"; }}>
                  <div style={{ display:"flex", alignItems:"center", gap:14 }}>
                    <div style={{ fontSize:28 }}>🏢</div>
                    <div>
                      <div style={{ fontWeight:700, fontSize:15, marginBottom:3 }}>Professionnel / Entreprise</div>
                      <div style={{ fontSize:12, color:"#6B7280" }}>Équipe, partage multi-utilisateurs, signature…</div>
                    </div>
                    <div style={{ marginLeft:"auto", color:"#2E3347", fontSize:18 }}>›</div>
                  </div>
                </button>
              </div>
            </>
          )}

          {/* PHONE */}
          {mode === "phone" && (
            <>
              <button onClick={() => setMode("choose")} style={{ background:"none", border:"none", color:"#6B7280", cursor:"pointer", fontSize:13, marginBottom:20, padding:0, display:"flex", alignItems:"center", gap:6, fontFamily:"inherit" }}>
                ← Retour
              </button>
              <div style={{ textAlign:"center", marginBottom:28 }}>
                <div style={{ fontSize:40, marginBottom:10 }}>{profile === "pro" ? "🏢" : "👤"}</div>
                <div style={{ fontFamily:"Syne,sans-serif", fontWeight:800, fontSize:20, color:"#fff", marginBottom:6 }}>
                  {profile === "pro" ? "Espace Professionnel" : "Espace Particulier"}
                </div>
                <div style={{ fontSize:13, color:"#6B7280" }}>Entrez votre numéro de téléphone</div>
              </div>
              <div style={{ marginBottom:16 }}>
                <div style={{ fontSize:12, fontWeight:600, color:"#9CA3AF", marginBottom:8, letterSpacing:0.5 }}>NUMÉRO DE TÉLÉPHONE</div>
                <div style={{ display:"flex", gap:0, border:"1.5px solid #2E3347", borderRadius:10, overflow:"hidden", transition:"border-color .2s" }}
                  onFocus={e => e.currentTarget.style.borderColor = C.primary}
                  onBlur={e => e.currentTarget.style.borderColor = "#2E3347"}>
                  <div style={{ background:"#0F1117", padding:"12px 14px", fontSize:14, color:"#fff", borderRight:"1px solid #2E3347", display:"flex", alignItems:"center", gap:6, flexShrink:0 }}>
                    <span>🌍</span><span style={{ color:"#6B7280" }}>+33</span>
                  </div>
                  <input value={phone} onChange={e => setPhone(e.target.value)} onKeyDown={e => e.key === "Enter" && handlePhoneSubmit()}
                    placeholder="6 12 34 56 78" maxLength={14}
                    style={{ flex:1, background:"transparent", border:"none", outline:"none", color:"#fff", fontSize:16, padding:"12px 14px", fontFamily:"inherit", letterSpacing:1 }} />
                </div>
                {shaking && <div style={{ color:C.danger, fontSize:12, marginTop:6 }}>Numéro invalide — vérifiez le format</div>}
              </div>
              <button onClick={handlePhoneSubmit} disabled={loading}
                style={{ width:"100%", background:C.primary, border:"none", borderRadius:10, padding:"13px", color:"#fff", fontSize:15, fontWeight:700, cursor:"pointer", fontFamily:"inherit", opacity:loading?0.7:1, transition:"all .2s" }}>
                {loading ? "Envoi du code…" : "Recevoir le code par SMS →"}
              </button>
              <div style={{ textAlign:"center", marginTop:14, fontSize:12, color:"#4B5563" }}>
                Aucun email requis · Vos données restent chiffrées
              </div>
            </>
          )}

          {/* OTP */}
          {mode === "otp" && (
            <>
              <div style={{ textAlign:"center", marginBottom:28 }}>
                <div style={{ fontSize:36, marginBottom:10 }}>📱</div>
                <div style={{ fontFamily:"Syne,sans-serif", fontWeight:800, fontSize:20, color:"#fff", marginBottom:6 }}>Code de vérification</div>
                <div style={{ fontSize:13, color:"#6B7280" }}>SMS envoyé au <strong style={{ color:"#9CA3AF" }}>{phone}</strong></div>
              </div>
              <div style={{ display:"flex", gap:8, justifyContent:"center", marginBottom:24 }}>
                {otp.map((d, i) => (
                  <input key={i} ref={el => otpRefs.current[i] = el} value={d}
                    onChange={e => handleOtpChange(i, e.target.value)}
                    onKeyDown={e => handleOtpKey(i, e)}
                    maxLength={1} inputMode="numeric"
                    style={{ width:46, height:54, textAlign:"center", fontSize:22, fontWeight:800, background:"#0F1117", border:`2px solid ${d ? C.primary : "#2E3347"}`, borderRadius:10, color:"#fff", outline:"none", fontFamily:"inherit", transition:"border-color .15s" }} />
                ))}
              </div>
              {loading && (
                <div style={{ textAlign:"center", marginBottom:16 }}>
                  <div style={{ fontSize:13, color:C.primary, fontWeight:600 }}>Vérification…</div>
                </div>
              )}
              <button onClick={() => setMode("phone")} style={{ width:"100%", background:"none", border:"none", color:"#6B7280", fontSize:13, cursor:"pointer", fontFamily:"inherit", padding:"8px 0" }}>
                ← Renvoyer le code
              </button>
              <div style={{ marginTop:12, background:"#0F1117", borderRadius:10, padding:"10px 14px", textAlign:"center" }}>
                <span style={{ fontSize:11, color:"#4B5563" }}>💡 Pour ce prototype, entrez </span>
                <span style={{ fontSize:11, color:C.accent, fontWeight:700 }}>1 2 3 4 5 6</span>
              </div>
            </>
          )}
        </div>

        <div style={{ textAlign:"center", marginTop:20, fontSize:11, color:"#374151" }}>
          Données hébergées en Europe · RGPD conforme · Chiffrement AES-256
        </div>
      </div>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Syne:wght@700;800&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        @keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.5;transform:scale(1.4)}}
        .pulse{animation:pulse 2s ease-in-out infinite}
      `}</style>
    </div>
  );
}

// ─── APP SHELL ────────────────────────────────────────────────────
export default function WemanApp() {
  const [authed, setAuthed]     = useState(false);
  const [profile, setProfile]   = useState(null);
  const [view, setView]         = useState("documents");

  // Categories (dynamic)
  const [catMeta, setCatMeta]   = useState(INIT_CAT_META);
  const cats = ["Tous", ...Object.keys(catMeta)];

  // New category modal
  const [newCatModal, setNewCatModal] = useState(false);
  const [newCatName, setNewCatName]   = useState("");
  const [newCatIcon, setNewCatIcon]   = useState("📁");
  const [newCatColor, setNewCatColor] = useState(PALETTE_COLORS[0]);
  const [newCatTag, setNewCatTag]     = useState("");
  const [newCatError, setNewCatError] = useState("");

  // Docs state
  const [docs, setDocs]         = useState(INIT_DOCS);
  const [activeCat, setActiveCat] = useState("Tous");
  const [searchQ, setSearchQ]   = useState("");

  // Upload / AI modal
  const [uploadModal, setUploadModal]   = useState(false);
  const [dropFiles, setDropFiles]       = useState([]);
  const [dragging, setDragging]         = useState(false);
  const [aiPhase, setAiPhase]           = useState(null); // null | "processing" | "done"
  const [aiResults, setAiResults]       = useState([]);
  const fileInputRef = useRef();

  // Scanner
  const [scanModal, setScanModal]   = useState(false);
  const [scanStep, setScanStep]     = useState(SCAN_IDLE);
  const [scanProg, setScanProg]     = useState(0);
  const [scanName, setScanName]     = useState("");
  const [scanCat, setScanCat]       = useState("Identité");
  const [scanPages, setScanPages]   = useState(1);
  const [aiLabel, setAiLabel]       = useState("");
  const videoRef = useRef();

  // Send modal (3 clics)
  const [sendModal, setSendModal]   = useState(false);
  const [sendDoc, setSendDoc]       = useState(null);
  const [sendStep, setSendStep]     = useState(1);
  const [sendDest, setSendDest]     = useState(null);
  const [sendSearch, setSendSearch] = useState("");
  const [useExpiry, setUseExpiry]   = useState(false);
  const [expiry, setExpiry]         = useState("7");
  const [usePass, setUsePass]       = useState(false);
  const [pass, setPass]             = useState("");
  const [sendMsg, setSendMsg]       = useState("");

  // Notifs
  const [notifOpen, setNotifOpen]   = useState(false);
  const [notifs, setNotifs]         = useState([
    { id:1, text:"Jean Dupont a ouvert votre document", time:"il y a 3 min", read:false },
    { id:2, text:"Paul Bernard a consulté l'Attestation CAF", time:"il y a 1h", read:false },
  ]);

  const unread = notifs.filter(n => !n.read).length;

  const filtered = docs.filter(d =>
    (activeCat==="Tous" || d.category===activeCat) &&
    (d.name.toLowerCase().includes(searchQ.toLowerCase()) || d.tags.some(t => t.toLowerCase().includes(searchQ.toLowerCase())))
  );

  const addCategory = () => {
    const name = newCatName.trim();
    if (!name) { setNewCatError("Nom requis"); return; }
    if (catMeta[name]) { setNewCatError("Cette catégorie existe déjà"); return; }
    setCatMeta(prev => ({
      ...prev,
      [name]: { color: newCatColor.hex, bg: newCatColor.bg, icon: newCatIcon, tags: newCatTag ? [`#${newCatTag.replace(/^#/,"")}`] : ["#document"] }
    }));
    setNewCatModal(false);
    setNewCatName(""); setNewCatIcon("📁"); setNewCatColor(PALETTE_COLORS[0]); setNewCatTag(""); setNewCatError("");
  };

  const deleteCategory = (cat) => {
    if (Object.keys(INIT_CAT_META).includes(cat)) return; // protect defaults
    setCatMeta(prev => { const n = {...prev}; delete n[cat]; return n; });
    setDocs(prev => prev.map(d => d.category===cat ? {...d, category:"Autre"} : d));
    if (activeCat === cat) setActiveCat("Tous");
  };

  // ── UPLOAD + IA ──
  const handleDrop = useCallback((e) => {
    e.preventDefault(); setDragging(false);
    setDropFiles(prev => [...prev, ...Array.from(e.dataTransfer.files).map(f => ({ name:f.name, size:f.size, rawCat:null }))]);
  }, []);
  const handleFileInput = (e) => setDropFiles(prev => [...prev, ...Array.from(e.target.files).map(f => ({ name:f.name, size:f.size, rawCat:null }))]);

  const runAiClassification = () => {
    if (!dropFiles.length) return;
    setAiPhase("processing");
    const catKeys = Object.keys(catMeta);
    // Simulate classification per file with staggered timing
    dropFiles.forEach((f, i) => {
      setTimeout(() => {
        const guessedCat = catKeys[Math.floor(Math.random() * catKeys.length)];
        const score = Math.floor(Math.random() * 15) + 83;
        setAiResults(prev => [...prev, { ...f, suggestedCat: guessedCat, aiScore: score, approved: true }]);
        if (i === dropFiles.length - 1) {
          setTimeout(() => setAiPhase("done"), 400);
        }
      }, i * 600 + 800);
    });
  };

  const confirmUpload = () => {
    const newDocs = aiResults.filter(r => r.approved).map((r, i) => ({
      id: Date.now() + i,
      name: r.name.replace(/\.[^.]+$/, ""),
      category: r.suggestedCat,
      size: fmtSize(r.size || 0),
      date: today(),
      tags: catMeta[r.suggestedCat]?.tags.slice(0, 2) || ["#document"],
      aiScore: r.aiScore,
    }));
    setDocs(prev => [...newDocs, ...prev]);
    setUploadModal(false);
    setDropFiles([]);
    setAiResults([]);
    setAiPhase(null);
  };

  // ── SCANNER ──
  const startScan = async () => {
    setScanStep(SCAN_PREVIEW);
    try { const s = await navigator.mediaDevices.getUserMedia({video:true}); if (videoRef.current) { videoRef.current.srcObject=s; videoRef.current.play(); } } catch {}
  };
  const captureScan = () => {
    if (videoRef.current?.srcObject) videoRef.current.srcObject.getTracks().forEach(t => t.stop());
    setScanStep(SCAN_PROC);
    let p = 0, li = 0;
    setAiLabel(AI_LABELS[0]);
    const iv = setInterval(() => {
      p += Math.random()*18+7;
      const nli = Math.floor((Math.min(p,100)/100) * AI_LABELS.length);
      if (nli !== li && nli < AI_LABELS.length) { li = nli; setAiLabel(AI_LABELS[li]); }
      if (p >= 100) { clearInterval(iv); setScanProg(100); setTimeout(() => setScanStep(SCAN_DONE), 300); }
      else setScanProg(Math.min(p,100));
    }, 160);
  };
  const confirmScan = () => {
    const name = (scanName.trim() || "Document_Scanné") + (scanPages > 1 ? `_${scanPages}p` : "");
    setDocs(prev => [{ id:Date.now(), name, category:scanCat, size:`${(Math.random()*1.5+0.3).toFixed(1)} MB`, date:today(), tags:catMeta[scanCat]?.tags.slice(0,2)||["#scan"], aiScore:Math.floor(Math.random()*10)+88 }, ...prev]);
    closeScan();
  };
  const closeScan = () => {
    if (videoRef.current?.srcObject) videoRef.current.srcObject.getTracks().forEach(t => t.stop());
    setScanModal(false); setScanStep(SCAN_IDLE); setScanProg(0); setScanName(""); setScanCat("Identité"); setScanPages(1); setAiLabel("");
  };

  // ── SEND ──
  const openSend = (doc) => { setSendDoc(doc); setSendModal(true); setSendStep(1); setSendDest(null); setSendSearch(""); setUseExpiry(false); setUsePass(false); setPass(""); setExpiry("7"); setSendMsg(""); };
  const closeSendModal = () => { setSendModal(false); setSendStep(1); };

  if (!authed) return <AuthScreen onLogin={(p) => { setAuthed(true); setProfile(p); }} />;

  return (
    <div style={{ display:"flex", height:"100vh", fontFamily:"'Inter','Helvetica Neue',sans-serif", background:C.bg, color:C.dark, overflow:"hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Syne:wght@700;800&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{width:5px}::-webkit-scrollbar-thumb{background:#D1D5DB;border-radius:3px}
        .nav-btn{display:flex;align-items:center;gap:11px;padding:11px 14px;border-radius:10px;cursor:pointer;font-size:14px;font-weight:500;color:#6B7280;border:none;background:none;font-family:inherit;width:100%;text-align:left;transition:all .18s}
        .nav-btn:hover{background:rgba(255,255,255,.06);color:#E5E7EB}
        .nav-btn.active{background:#2563EB;color:#fff;font-weight:700}
        .pill{padding:7px 16px;border-radius:999px;font-size:13px;font-weight:500;cursor:pointer;border:1.5px solid ${C.border};background:${C.card};color:${C.muted};transition:all .18s;font-family:inherit}
        .pill:hover{border-color:#93C5FD;color:${C.primary}}
        .pill.on{background:${C.primary};color:#fff;border-color:${C.primary}}
        .btn-p{background:${C.primary};color:#fff;border:none;border-radius:10px;padding:10px 20px;font-family:inherit;font-size:14px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:8px;transition:all .18s}
        .btn-p:hover{background:#1D4ED8;box-shadow:0 4px 16px rgba(37,99,235,.3);transform:translateY(-1px)}
        .btn-g{background:${C.card};color:#374151;border:1.5px solid ${C.border};border-radius:10px;padding:10px 16px;font-family:inherit;font-size:14px;font-weight:500;cursor:pointer;display:inline-flex;align-items:center;gap:8px;transition:all .18s}
        .btn-g:hover{border-color:#93C5FD;color:${C.primary}}
        .btn-send{background:${C.primary};color:#fff;border:none;border-radius:9px;padding:11px;font-family:inherit;font-size:13px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:7px;width:100%;transition:all .18s}
        .btn-send:hover{background:#1D4ED8}
        .doc-card{background:${C.card};border-radius:16px;overflow:hidden;border:1.5px solid #F3F4F6;transition:all .22s;box-shadow:0 1px 4px rgba(0,0,0,.04)}
        .doc-card:hover{border-color:#BFDBFE;box-shadow:0 6px 24px rgba(37,99,235,.1);transform:translateY(-2px)}
        .inp{background:${C.card};border:1.5px solid ${C.border};border-radius:10px;padding:10px 14px;color:${C.dark};font-family:inherit;font-size:14px;outline:none;width:100%;transition:border-color .2s}
        .inp:focus{border-color:${C.primary};box-shadow:0 0 0 3px rgba(37,99,235,.1)}
        textarea.inp{resize:vertical;min-height:110px}
        .overlay{position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;z-index:200;backdrop-filter:blur(5px)}
        .modal{background:${C.card};border-radius:22px;padding:32px;width:540px;max-width:96vw;max-height:92vh;overflow-y:auto;box-shadow:0 32px 80px rgba(0,0,0,.2)}
        .tgl{position:relative;display:inline-block;width:40px;height:22px}
        .tgl input{opacity:0;width:0;height:0}
        .sl{position:absolute;cursor:pointer;inset:0;background:#D1D5DB;border-radius:22px;transition:.3s}
        .sl:before{position:absolute;content:"";height:16px;width:16px;left:3px;bottom:3px;background:#fff;border-radius:50%;transition:.3s;box-shadow:0 1px 3px rgba(0,0,0,.2)}
        input:checked+.sl{background:${C.primary}}
        input:checked+.sl:before{transform:translateX(18px)}
        .sdot{width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800;transition:all .3s}
        .drop-z{border:2px dashed ${C.border};border-radius:14px;padding:40px 20px;text-align:center;cursor:pointer;transition:all .2s;background:#FAFAFA}
        .drop-z.drag{border-color:${C.primary};background:#EFF6FF}
        .drop-z:hover{border-color:#93C5FD}
        .vf{position:relative;background:#0f172a;border-radius:14px;overflow:hidden;width:100%;aspect-ratio:4/3;display:flex;align-items:center;justify-content:center}
        .sc{position:absolute;width:28px;height:28px;border-color:${C.primary};border-style:solid}
        .pb{height:8px;background:#E5E7EB;border-radius:4px;overflow:hidden}
        .pf{height:100%;background:linear-gradient(90deg,${C.primary},#60A5FA);border-radius:4px;transition:width .12s}
        @keyframes sl2{0%{top:6%}100%{top:88%}}
        .scanline{position:absolute;left:0;right:0;height:2px;background:linear-gradient(90deg,transparent,#60A5FA,transparent);animation:sl2 1.8s linear infinite}
        @keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.5;transform:scale(1.4)}}
        .pulse{animation:pulse 2s ease-in-out infinite}
        @keyframes spin{to{transform:rotate(360deg)}}
        .spin{animation:spin .8s linear infinite;display:inline-block}
        @keyframes fadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
        .fadein{animation:fadeIn .3s ease forwards}
        @keyframes aiBar{0%{width:0%}100%{width:var(--w)}}
        .ai-row{animation:fadeIn .4s ease forwards}
        .cr{display:flex;align-items:center;gap:12px;padding:11px 14px;border-radius:12px;border:1.5px solid #F3F4F6;background:#FAFAFA;transition:all .18s;cursor:pointer}
        .cr:hover{border-color:#93C5FD;background:#EFF6FF}
        .cr.on{border-color:${C.primary};background:#EFF6FF}
        .hist-row{background:${C.card};border-radius:14px;padding:15px 18px;border:1.5px solid #F3F4F6;display:flex;align-items:center;gap:14px;box-shadow:0 1px 4px rgba(0,0,0,.03)}
      `}</style>

      {/* ══════════ SIDEBAR ══════════ */}
      <aside style={{ width:224, background:C.sidebar, display:"flex", flexDirection:"column", padding:"22px 12px", flexShrink:0 }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, padding:"0 6px", marginBottom:32 }}>
          <div style={{ width:36, height:36, background:`linear-gradient(135deg,${C.primary},#60A5FA)`, borderRadius:10, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>🛡️</div>
          <div>
            <div style={{ fontFamily:"Syne,sans-serif", fontWeight:800, fontSize:16, color:"#fff", letterSpacing:-0.3 }}>WÉMAN</div>
            <div style={{ fontSize:9, color:"#4B5563", letterSpacing:0.8 }}>COFFRE-FORT</div>
          </div>
          {profile === "pro" && <Badge color={C.accent} style={{ marginLeft:"auto" }}>PRO</Badge>}
        </div>

        <nav style={{ display:"flex", flexDirection:"column", gap:3 }}>
          {[
            { id:"documents", icon:<svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>, label:"Mes Documents" },
            { id:"contacts",  icon:<svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>, label:"Destinataires" },
            { id:"history",   icon:<svg width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="3" cy="6" r="1" fill="currentColor"/><circle cx="3" cy="12" r="1" fill="currentColor"/><circle cx="3" cy="18" r="1" fill="currentColor"/></svg>, label:"Historique" },
          ].map(item => (
            <button key={item.id} className={`nav-btn${view===item.id?" active":""}`} onClick={() => setView(item.id)}>
              {item.icon} {item.label}
            </button>
          ))}
        </nav>

        <div style={{ margin:"20px 0 8px 14px", fontSize:10, color:"#374151", fontWeight:700, letterSpacing:1 }}>CATÉGORIES</div>
        {Object.entries(catMeta).map(([cat, m]) => (
          <div key={cat} style={{ display:"flex", alignItems:"center", gap:2 }}>
            <button className={`nav-btn${activeCat===cat&&view==="documents"?" active":""}`}
              onClick={() => { setActiveCat(cat); setView("documents"); }}
              style={{ fontSize:13, flex:1 }}>
              <span>{m.icon}</span> {cat}
            </button>
            {!Object.keys(INIT_CAT_META).includes(cat) && (
              <button onClick={() => deleteCategory(cat)}
                title="Supprimer"
                style={{ background:"none", border:"none", cursor:"pointer", color:"#374151", fontSize:13, padding:"4px 6px", borderRadius:6, flexShrink:0, transition:"color .15s" }}
                onMouseOver={e => e.currentTarget.style.color="#EF4444"}
                onMouseOut={e => e.currentTarget.style.color="#374151"}>✕</button>
            )}
          </div>
        ))}
        <button className="nav-btn" onClick={() => { setNewCatModal(true); setNewCatName(""); setNewCatIcon("📁"); setNewCatColor(PALETTE_COLORS[0]); setNewCatTag(""); setNewCatError(""); }}
          style={{ fontSize:13, color:"#4B5563", border:"1px dashed #2E3347", borderRadius:10, marginTop:4 }}>
          <span>＋</span> Nouvelle catégorie
        </button>

        <div style={{ flex:1 }} />

        {/* Profile pill */}
        <div style={{ background:"#1A1D27", borderRadius:12, padding:"12px 14px", border:"1px solid #2E3347" }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <Avatar name={profile==="pro"?"PR":"ME"} color={profile==="pro"?C.accent:C.primary} size={34} />
            <div>
              <div style={{ fontWeight:600, fontSize:13, color:"#E5E7EB" }}>{profile==="pro"?"Professionnel":"Particulier"}</div>
              <div style={{ display:"flex", alignItems:"center", gap:5, marginTop:3 }}>
                <div className="pulse" style={{ width:6, height:6, borderRadius:"50%", background:C.success }} />
                <span style={{ fontSize:10, color:C.success }}>Coffre sécurisé</span>
              </div>
            </div>
          </div>
          <button onClick={() => setAuthed(false)} style={{ marginTop:10, width:"100%", background:"none", border:"1px solid #2E3347", borderRadius:8, padding:"7px", color:"#6B7280", fontSize:12, cursor:"pointer", fontFamily:"inherit", transition:"all .18s" }}
            onMouseOver={e => e.currentTarget.style.color="#EF4444"}
            onMouseOut={e => e.currentTarget.style.color="#6B7280"}>
            Déconnexion
          </button>
        </div>
      </aside>

      {/* ══════════ MAIN ══════════ */}
      <main style={{ flex:1, overflowY:"auto", padding:"30px 36px" }}>

        {/* ─── VUE DOCUMENTS ─── */}
        {view === "documents" && (<>
          {/* Header */}
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:28, flexWrap:"wrap", gap:14 }}>
            <div style={{ display:"flex", alignItems:"center", gap:18 }}>
              <div style={{ width:62, height:62, background:C.primary, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, fontWeight:800, color:"#fff", flexShrink:0 }}>{filtered.length}</div>
              <div>
                <h1 style={{ fontFamily:"Syne,sans-serif", fontSize:27, fontWeight:800, letterSpacing:"-0.5px", lineHeight:1.15 }}>Mes Documents</h1>
                <div style={{ display:"flex", alignItems:"center", gap:6, marginTop:5 }}>
                  <div className="pulse" style={{ width:7, height:7, borderRadius:"50%", background:C.success }} />
                  <span style={{ fontSize:11, color:C.muted, fontWeight:600, letterSpacing:0.5 }}>COFFRE-FORT WÉMAN CHIFFRÉ · AES-256</span>
                </div>
              </div>
            </div>
            <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
              <button className="btn-g" onClick={() => setScanModal(true)}>
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/><circle cx="12" cy="13" r="4"/></svg>
                Scanner
              </button>
              <button className="btn-g">
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                Sync Gmail
              </button>
              <button className="btn-p" onClick={() => { setUploadModal(true); setDropFiles([]); setAiPhase(null); setAiResults([]); }}>
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/><path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3"/></svg>
                Importer
              </button>
              {/* Notif bell */}
              <div style={{ position:"relative" }}>
                <button className="btn-g" style={{ padding:"10px 12px" }} onClick={() => { setNotifOpen(!notifOpen); if (!notifOpen) setNotifs(n => n.map(x => ({...x,read:true}))); }}>
                  <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0"/></svg>
                  {unread > 0 && <span style={{ position:"absolute", top:-4, right:-4, background:C.danger, color:"#fff", borderRadius:"50%", width:16, height:16, fontSize:10, fontWeight:700, display:"flex", alignItems:"center", justifyContent:"center" }}>{unread}</span>}
                </button>
                {notifOpen && (
                  <div style={{ position:"absolute", right:0, top:48, width:300, background:"#fff", border:`1.5px solid ${C.border}`, borderRadius:14, padding:16, zIndex:300, boxShadow:"0 16px 48px rgba(0,0,0,.15)" }}>
                    <div style={{ fontWeight:700, fontSize:14, marginBottom:12 }}>Notifications</div>
                    {notifs.map(n => (
                      <div key={n.id} style={{ padding:"10px 0", borderBottom:`1px solid ${C.light}`, display:"flex", gap:10, opacity:n.read?.5:1 }}>
                        <div style={{ width:8, height:8, borderRadius:"50%", background:n.read?C.border:C.primary, marginTop:5, flexShrink:0 }} />
                        <div><div style={{ fontSize:13 }}>{n.text}</div><div style={{ fontSize:11, color:C.muted, marginTop:2 }}>{n.time}</div></div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Search + filters */}
          <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:26, flexWrap:"wrap" }}>
            <div style={{ position:"relative", flex:"1 1 260px", maxWidth:380 }}>
              <svg style={{ position:"absolute", left:13, top:"50%", transform:"translateY(-50%)", color:C.muted }} width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input className="inp" style={{ paddingLeft:36 }} placeholder="Rechercher 'CNI', 'ordonnance'…" value={searchQ} onChange={e => setSearchQ(e.target.value)} />
            </div>
            <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
              {cats.map(c => <button key={c} className={`pill${activeCat===c?" on":""}`} onClick={() => setActiveCat(c)}>{c}</button>)}
            </div>
          </div>

          {/* Stats bar */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(5,1fr)", gap:10, marginBottom:26 }}>
            {Object.entries(catMeta).map(([cat, m]) => {
              const cnt = docs.filter(d => d.category === cat).length;
              return (
                <div key={cat} onClick={() => setActiveCat(cat)} style={{ background:C.card, borderRadius:12, padding:"14px 16px", border:`1.5px solid ${activeCat===cat?m.color:C.border}`, cursor:"pointer", transition:"all .18s", boxShadow:"0 1px 3px rgba(0,0,0,.04)" }}>
                  <div style={{ fontSize:18, marginBottom:6 }}>{m.icon}</div>
                  <div style={{ fontSize:20, fontWeight:800, fontFamily:"Syne,sans-serif" }}>{cnt}</div>
                  <div style={{ fontSize:11, color:C.muted, marginTop:1 }}>{cat}</div>
                  <div style={{ height:3, background:m.color, borderRadius:2, marginTop:8, width:`${Math.min(cnt*20,100)}%`, opacity:.7 }} />
                </div>
              );
            })}
          </div>

          {/* Grid */}
          {filtered.length === 0 ? (
            <div style={{ textAlign:"center", padding:"80px 0", color:C.muted }}>
              <div style={{ fontSize:52, marginBottom:16 }}>🗂️</div>
              <div style={{ fontWeight:700, fontSize:16 }}>Aucun document trouvé</div>
              <div style={{ fontSize:14, marginTop:6 }}>Importez ou scannez votre premier document</div>
              <button className="btn-p" style={{ margin:"20px auto 0", justifyContent:"center" }} onClick={() => { setUploadModal(true); setDropFiles([]); setAiPhase(null); setAiResults([]); }}>
                + Ajouter un document
              </button>
            </div>
          ) : (
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))", gap:18 }}>
              {filtered.map(doc => {
                const m = catMeta[doc.category] || catMeta["Autre"];
                return (
                  <div key={doc.id} className="doc-card fadein">
                    <div style={{ position:"relative", height:158, background:m.bg, borderBottom:`1px solid ${C.border}` }}>
                      <DocPreview doc={doc} />
                      <div style={{ position:"absolute", top:11, left:11, background:"#fff", border:`1.5px solid ${m.color}22`, borderRadius:6, padding:"3px 9px", fontSize:10, fontWeight:700, color:m.color, letterSpacing:.5 }}>
                        {doc.category.toUpperCase()}
                      </div>
                      {doc.aiScore && (
                        <div style={{ position:"absolute", top:11, right:38, background:`${C.accent}`, borderRadius:6, padding:"3px 7px", fontSize:10, fontWeight:700, color:"#0a0a08" }}>
                          IA {doc.aiScore}%
                        </div>
                      )}
                      <button onClick={() => setDocs(prev => prev.filter(d => d.id !== doc.id))}
                        style={{ position:"absolute", top:9, right:9, background:"#fff", border:`1px solid ${C.border}`, borderRadius:7, width:28, height:28, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", transition:"all .15s", color:C.muted }}
                        onMouseOver={e => { e.currentTarget.style.background="#FEF2F2"; e.currentTarget.style.color=C.danger; }}
                        onMouseOut={e => { e.currentTarget.style.background="#fff"; e.currentTarget.style.color=C.muted; }}>
                        <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>
                      </button>
                    </div>
                    <div style={{ padding:"14px 15px 16px" }}>
                      <div style={{ fontWeight:700, fontSize:14, marginBottom:3, lineHeight:1.3, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{doc.name}</div>
                      <div style={{ fontSize:11, color:C.muted, marginBottom:10 }}>Ajouté le {fmtDate(doc.date)} · {doc.size}</div>
                      <div style={{ display:"flex", gap:5, flexWrap:"wrap", marginBottom:13 }}>
                        {doc.tags.map(t => <Tag key={t}>{t}</Tag>)}
                      </div>
                      <button className="btn-send" onClick={() => openSend(doc)}>
                        <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                        Envoyer
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>)}

        {/* ─── VUE CONTACTS ─── */}
        {view === "contacts" && (<>
          <div style={{ marginBottom:26 }}>
            <h1 style={{ fontFamily:"Syne,sans-serif", fontSize:26, fontWeight:800, letterSpacing:"-0.4px" }}>Destinataires</h1>
            <div style={{ color:C.muted, fontSize:14, marginTop:4 }}>{CONTACTS.length} contacts · importés depuis votre boîte mail</div>
          </div>
          <div style={{ display:"grid", gap:12 }}>
            {CONTACTS.map(c => (
              <div key={c.id} style={{ background:C.card, borderRadius:14, padding:"16px 20px", border:`1.5px solid ${C.border}`, display:"flex", alignItems:"center", gap:16, boxShadow:"0 1px 4px rgba(0,0,0,.04)" }}>
                <Avatar name={c.initials} color={c.color} size={44} />
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:700, fontSize:15 }}>{c.name}</div>
                  <div style={{ fontSize:13, color:C.muted }}>{c.email}</div>
                  <div style={{ fontSize:12, color:"#9CA3AF" }}>{c.company}</div>
                </div>
                <button className="btn-p" style={{ fontSize:13, padding:"8px 16px" }} onClick={() => { setSendDest(c); setSendDoc(null); setSendModal(true); setSendStep(1); setSendSearch(""); }}>
                  Envoyer →
                </button>
              </div>
            ))}
          </div>
        </>)}

        {/* ─── VUE HISTORY ─── */}
        {view === "history" && (<>
          <div style={{ marginBottom:26 }}>
            <h1 style={{ fontFamily:"Syne,sans-serif", fontSize:26, fontWeight:800, letterSpacing:"-0.4px" }}>Historique</h1>
            <div style={{ color:C.muted, fontSize:14, marginTop:4 }}>Toutes vos actions sur les documents</div>
          </div>
          <div style={{ display:"grid", gap:10 }}>
            {HISTORY.map(h => (
              <div key={h.id} className="hist-row">
                <div style={{ width:42, height:42, borderRadius:12, background:h.action==="Envoi"?"#EFF6FF":h.action==="Scan"?"#ECFDF5":"#F9FAFB", display:"flex", alignItems:"center", justifyContent:"center", fontSize:19, flexShrink:0 }}>
                  {h.action==="Envoi"?"📤":h.action==="Ouverture"?"👁️":h.action==="Scan"?"📷":"📥"}
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:600, fontSize:14 }}>{h.action} — <span style={{ color:C.primary }}>{h.file}</span></div>
                  <div style={{ fontSize:12, color:C.muted, marginTop:2 }}>{h.to!=="—"&&`→ ${h.to} · `}{h.date}</div>
                </div>
                {h.secured && <Badge color={C.success}>🔐 Sécurisé</Badge>}
                <span style={{ fontSize:12, fontWeight:600, color:h.action==="Envoi"?C.primary:h.action==="Scan"?C.success:C.muted, background:h.action==="Envoi"?"#EFF6FF":h.action==="Scan"?"#ECFDF5":C.light, padding:"4px 12px", borderRadius:999 }}>
                  {h.action}
                </span>
              </div>
            ))}
          </div>
        </>)}
      </main>

      {/* ════════════════════════════
          MODAL : UPLOAD + IA
      ════════════════════════════ */}
      {uploadModal && (
        <div className="overlay" onClick={() => !aiPhase && (setUploadModal(false), setDropFiles([]), setAiResults([]))}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            {!aiPhase && (
              <>
                <div style={{ fontFamily:"Syne,sans-serif", fontWeight:800, fontSize:22, marginBottom:4 }}>Importer des documents</div>
                <div style={{ color:C.muted, fontSize:13, marginBottom:22 }}>L'IA WÉMAN classifie automatiquement vos fichiers</div>
                <div className={`drop-z${dragging?" drag":""}`}
                  onDragOver={e => { e.preventDefault(); setDragging(true); }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}>
                  <input ref={fileInputRef} type="file" multiple style={{ display:"none" }} onChange={handleFileInput} />
                  <div style={{ fontSize:38, marginBottom:12 }}>📂</div>
                  <div style={{ fontWeight:700, fontSize:15, marginBottom:6 }}>Glissez vos fichiers ici</div>
                  <div style={{ fontSize:13, color:C.muted }}>ou <span style={{ color:C.primary, fontWeight:600 }}>cliquez pour parcourir</span></div>
                  <div style={{ fontSize:11, color:"#D1D5DB", marginTop:8 }}>PDF · JPG · PNG · DOCX · Plusieurs fichiers</div>
                </div>
                {dropFiles.length > 0 && (
                  <div style={{ marginTop:14, display:"grid", gap:6, maxHeight:160, overflowY:"auto" }}>
                    {dropFiles.map((f, i) => (
                      <div key={i} style={{ display:"flex", alignItems:"center", gap:10, padding:"9px 12px", background:"#FAFAFA", borderRadius:10, border:`1.5px solid ${C.border}` }}>
                        <span style={{ fontSize:17 }}>📄</span>
                        <span style={{ flex:1, fontSize:13, fontWeight:500, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{f.name}</span>
                        <span style={{ fontSize:11, color:C.muted, flexShrink:0 }}>{fmtSize(f.size||0)}</span>
                        <button onClick={() => setDropFiles(prev => prev.filter((_,j) => j!==i))} style={{ background:"none", border:"none", cursor:"pointer", color:C.muted, fontSize:15, lineHeight:1 }}>✕</button>
                      </div>
                    ))}
                  </div>
                )}
                <div style={{ display:"flex", justifyContent:"space-between", marginTop:24, gap:10 }}>
                  <button className="btn-g" onClick={() => { setUploadModal(false); setDropFiles([]); }}>Annuler</button>
                  <button className="btn-p" disabled={!dropFiles.length} onClick={runAiClassification} style={{ opacity:dropFiles.length?1:.4 }}>
                    ✨ Classifier avec l'IA {dropFiles.length > 0 && `(${dropFiles.length})`}
                  </button>
                </div>
              </>
            )}

            {aiPhase === "processing" && (
              <div style={{ textAlign:"center" }}>
                <div style={{ fontFamily:"Syne,sans-serif", fontWeight:800, fontSize:22, marginBottom:6 }}>Classification IA en cours</div>
                <div style={{ fontSize:13, color:C.muted, marginBottom:28 }}>Le moteur WÉMAN analyse et classe vos documents</div>
                <div style={{ display:"grid", gap:12 }}>
                  {dropFiles.map((f, i) => {
                    const r = aiResults[i];
                    const m = r ? catMeta[r.suggestedCat] : null;
                    return (
                      <div key={i} className="ai-row" style={{ background:"#FAFAFA", borderRadius:12, padding:"14px 16px", border:`1.5px solid ${r ? m?.color+"44" : C.border}`, textAlign:"left", transition:"all .3s" }}>
                        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:r?8:0 }}>
                          <span style={{ fontSize:16 }}>📄</span>
                          <span style={{ fontSize:13, fontWeight:600, flex:1, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{f.name}</span>
                          {!r && <span className="spin" style={{ fontSize:16 }}>⚙️</span>}
                          {r && <Badge color={m?.color}>{r.suggestedCat}</Badge>}
                          {r && <span style={{ fontSize:12, fontWeight:700, color:C.accent, background:"#0a0a08", padding:"2px 7px", borderRadius:5 }}>{r.aiScore}%</span>}
                        </div>
                        {r && (
                          <div className="pb" style={{ marginTop:4 }}>
                            <div className="pf" style={{ width:`${r.aiScore}%` }} />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {aiPhase === "done" && (
              <>
                <div style={{ fontFamily:"Syne,sans-serif", fontWeight:800, fontSize:22, marginBottom:4 }}>Résultats IA</div>
                <div style={{ fontSize:13, color:C.muted, marginBottom:20 }}>Vérifiez et confirmez la classification</div>
                <div style={{ display:"grid", gap:10, maxHeight:320, overflowY:"auto" }}>
                  {aiResults.map((r, i) => {
                    const m = catMeta[r.suggestedCat];
                    return (
                      <div key={i} style={{ background:"#FAFAFA", borderRadius:12, padding:"14px 16px", border:`1.5px solid ${r.approved?m?.color+"55":C.border}` }}>
                        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                          <span style={{ fontSize:18 }}>{m?.icon||"📄"}</span>
                          <div style={{ flex:1 }}>
                            <div style={{ fontSize:13, fontWeight:600, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{r.name}</div>
                            <div style={{ fontSize:11, color:C.muted, marginTop:2 }}>{fmtSize(r.size||0)}</div>
                          </div>
                          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                            <select value={r.suggestedCat}
                              onChange={e => setAiResults(prev => prev.map((x,j) => j===i?{...x,suggestedCat:e.target.value}:x))}
                              style={{ border:`1.5px solid ${m?.color}`, borderRadius:7, background:m?.bg, color:m?.color, fontWeight:700, fontSize:12, padding:"4px 8px", outline:"none", cursor:"pointer", fontFamily:"inherit" }}>
                              {Object.keys(catMeta).map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                            <span style={{ fontSize:11, fontWeight:700, color:C.accent, background:"#0a0a08", padding:"3px 8px", borderRadius:5 }}>{r.aiScore}%</span>
                            <label className="tgl"><input type="checkbox" checked={r.approved} onChange={e => setAiResults(prev => prev.map((x,j) => j===i?{...x,approved:e.target.checked}:x))} /><span className="sl" /></label>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div style={{ display:"flex", justifyContent:"space-between", marginTop:22, gap:10 }}>
                  <button className="btn-g" onClick={() => { setAiPhase(null); setAiResults([]); }}>← Modifier</button>
                  <button className="btn-p" onClick={confirmUpload}>
                    ✅ Enregistrer {aiResults.filter(r=>r.approved).length} document{aiResults.filter(r=>r.approved).length>1?"s":""}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ════════════════════════════
          MODAL : SCANNER
      ════════════════════════════ */}
      {scanModal && (
        <div className="overlay" onClick={closeScan}>
          <div className="modal" style={{ width:480 }} onClick={e => e.stopPropagation()}>
            {scanStep === SCAN_IDLE && (<>
              <div style={{ fontFamily:"Syne,sans-serif", fontWeight:800, fontSize:22, marginBottom:6 }}>Scanner un document</div>
              <div style={{ color:C.muted, fontSize:13, marginBottom:24 }}>Numérisez un document papier — converti en PDF + classifié par l'IA</div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:22 }}>
                {[{icon:"🪪",label:"CNI / Passeport"},{icon:"🏥",label:"Ordonnance"},{icon:"💶",label:"Facture / Reçu"},{icon:"🗂️",label:"Courrier admin."}].map(item => (
                  <div key={item.label} onClick={() => { setScanName(item.label); startScan(); }}
                    style={{ padding:"18px 14px", background:"#FAFAFA", border:`1.5px solid ${C.border}`, borderRadius:14, cursor:"pointer", textAlign:"center", transition:"all .2s" }}
                    onMouseOver={e => { e.currentTarget.style.borderColor = "#93C5FD"; e.currentTarget.style.background = "#EFF6FF"; }}
                    onMouseOut={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.background = "#FAFAFA"; }}>
                    <div style={{ fontSize:28, marginBottom:8 }}>{item.icon}</div>
                    <div style={{ fontWeight:600, fontSize:14 }}>{item.label}</div>
                  </div>
                ))}
              </div>
              <button className="btn-p" style={{ width:"100%", justifyContent:"center" }} onClick={() => { setScanName("Document"); startScan(); }}>
                📷 Lancer le scanner
              </button>
              <button className="btn-g" style={{ width:"100%", marginTop:10, justifyContent:"center" }} onClick={closeScan}>Annuler</button>
            </>)}

            {scanStep === SCAN_PREVIEW && (<>
              <div style={{ fontFamily:"Syne,sans-serif", fontWeight:800, fontSize:20, marginBottom:16 }}>Cadrer le document</div>
              <div className="vf">
                <video ref={videoRef} style={{ width:"100%", height:"100%", objectFit:"cover", position:"absolute" }} playsInline muted />
                <div className="sc" style={{ top:14,left:14,borderTopWidth:3,borderLeftWidth:3,borderBottomWidth:0,borderRightWidth:0 }} />
                <div className="sc" style={{ top:14,right:14,borderTopWidth:3,borderRightWidth:3,borderBottomWidth:0,borderLeftWidth:0 }} />
                <div className="sc" style={{ bottom:14,left:14,borderBottomWidth:3,borderLeftWidth:3,borderTopWidth:0,borderRightWidth:0 }} />
                <div className="sc" style={{ bottom:14,right:14,borderBottomWidth:3,borderRightWidth:3,borderTopWidth:0,borderLeftWidth:0 }} />
                <div className="scanline" />
                <div style={{ position:"absolute", inset:0, background:"#0f172a", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
                  <div style={{ fontSize:42 }}>📄</div>
                  <div style={{ fontSize:13, color:"#94A3B8", textAlign:"center" }}>Placez le document dans le cadre</div>
                </div>
              </div>
              <div style={{ display:"flex", alignItems:"center", gap:10, margin:"16px 0" }}>
                <span style={{ fontSize:13, color:C.muted }}>Pages :</span>
                {[1,2,3].map(n => <button key={n} onClick={() => setScanPages(n)} style={{ width:36,height:36,borderRadius:8,border:`1.5px solid ${scanPages===n?C.primary:C.border}`,background:scanPages===n?"#EFF6FF":"#fff",color:scanPages===n?C.primary:C.muted,cursor:"pointer",fontFamily:"inherit",fontWeight:700 }}>{n}</button>)}
              </div>
              <div style={{ display:"flex", gap:10 }}>
                <button className="btn-g" onClick={closeScan} style={{ flex:1 }}>Annuler</button>
                <button className="btn-p" onClick={captureScan} style={{ flex:2, justifyContent:"center" }}>📸 Capturer</button>
              </div>
            </>)}

            {scanStep === SCAN_PROC && (
              <div style={{ textAlign:"center", padding:"20px 0" }}>
                <div style={{ fontSize:48, marginBottom:18 }}>🤖</div>
                <div style={{ fontFamily:"Syne,sans-serif", fontWeight:800, fontSize:20, marginBottom:6 }}>IA en cours d'analyse…</div>
                <div style={{ fontSize:13, color:C.primary, marginBottom:24, minHeight:20, fontWeight:600 }}>{aiLabel}</div>
                <div className="pb" style={{ margin:"0 20px 12px" }}>
                  <div className="pf" style={{ width:`${scanProg}%` }} />
                </div>
                <div style={{ fontSize:13, color:C.primary, fontWeight:700 }}>{Math.round(scanProg)}%</div>
              </div>
            )}

            {scanStep === SCAN_DONE && (<>
              <div style={{ textAlign:"center", marginBottom:24 }}>
                <div style={{ width:64, height:64, background:"#ECFDF5", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:28, margin:"0 auto 14px" }}>✨</div>
                <div style={{ fontFamily:"Syne,sans-serif", fontWeight:800, fontSize:22, marginBottom:4 }}>Scan + Classif. réussis !</div>
                <div style={{ fontSize:13, color:C.muted }}>{scanPages} page{scanPages>1?"s":""} · classifié par l'IA WÉMAN</div>
              </div>
              <div style={{ marginBottom:16 }}>
                <div style={{ fontSize:13, fontWeight:600, color:C.muted, marginBottom:8 }}>Nom du document</div>
                <input className="inp" placeholder="ex. Ordonnance Dr Koné" value={scanName} onChange={e => setScanName(e.target.value)} />
              </div>
              <div style={{ marginBottom:22 }}>
                <div style={{ fontSize:13, fontWeight:600, color:C.muted, marginBottom:10 }}>Catégorie</div>
                <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                  {Object.entries(catMeta).map(([cat, m]) => (
                    <button key={cat} onClick={() => setScanCat(cat)} style={{ padding:"7px 13px", borderRadius:20, border:`1.5px solid ${scanCat===cat?m.color:C.border}`, background:scanCat===cat?m.bg:"#fff", color:scanCat===cat?m.color:C.muted, cursor:"pointer", fontFamily:"inherit", fontSize:13, fontWeight:scanCat===cat?700:400 }}>
                      {m.icon} {cat}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ display:"flex", gap:10 }}>
                <button className="btn-g" onClick={() => setScanStep(SCAN_PREVIEW)} style={{ flex:1 }}>↩ Rescanner</button>
                <button className="btn-p" onClick={confirmScan} style={{ flex:2, justifyContent:"center" }}>Enregistrer →</button>
              </div>
            </>)}
          </div>
        </div>
      )}

      {/* ════════════════════════════
          MODAL : ENVOI 3 CLICS
      ════════════════════════════ */}
      {sendModal && (
        <div className="overlay" onClick={closeSendModal}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            {/* Steps */}
            <div style={{ display:"flex", alignItems:"center", marginBottom:26 }}>
              {["Destinataire","Sécurité","Message"].map((label, i) => {
                const s = i + 1;
                return (
                  <span key={s} style={{ display:"contents" }}>
                    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
                      <div className="sdot" style={{ background:sendStep>=s?C.primary:"#F3F4F6", color:sendStep>=s?"#fff":"#9CA3AF", border:sendStep===s?`2px solid ${C.primary}`:"none" }}>
                        {sendStep > s ? "✓" : s}
                      </div>
                      <span style={{ fontSize:10, fontWeight:600, color:sendStep>=s?C.primary:C.muted, letterSpacing:.5, whiteSpace:"nowrap" }}>{label.toUpperCase()}</span>
                    </div>
                    {i < 2 && <div style={{ flex:1, height:2, background:sendStep>s?C.primary:C.border, margin:"0 8px", marginBottom:18 }} />}
                  </span>
                );
              })}
            </div>

            {/* CLIC 1 — Destinataire */}
            {sendStep === 1 && (<>
              <div style={{ fontFamily:"Syne,sans-serif", fontWeight:800, fontSize:20, marginBottom:18 }}>
                {sendDoc ? `Envoyer « ${sendDoc.name} »` : "Choisir un document"}
              </div>
              {!sendDoc && (
                <div style={{ marginBottom:18 }}>
                  <div style={{ fontSize:13, fontWeight:600, color:C.muted, marginBottom:8 }}>Document</div>
                  <div style={{ display:"grid", gap:6, maxHeight:150, overflowY:"auto" }}>
                    {docs.map(d => (
                      <div key={d.id} onClick={() => setSendDoc(d)} style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 13px", borderRadius:10, border:`1.5px solid ${sendDoc?.id===d.id?C.primary:C.border}`, background:sendDoc?.id===d.id?"#EFF6FF":"#FAFAFA", cursor:"pointer" }}>
                        <span style={{ fontSize:16 }}>{catMeta[d.category]?.icon||"📄"}</span>
                        <span style={{ flex:1, fontSize:13, fontWeight:500, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{d.name}</span>
                        <Badge color={catMeta[d.category]?.color||C.muted}>{d.category}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {sendDoc && (
                <div style={{ background:"#EFF6FF", borderRadius:12, padding:"12px 14px", marginBottom:16, display:"flex", alignItems:"center", gap:10, border:`1.5px solid ${C.primary}33` }}>
                  <span style={{ fontSize:20 }}>{catMeta[sendDoc.category]?.icon}</span>
                  <div style={{ flex:1 }}><div style={{ fontWeight:600, fontSize:14 }}>{sendDoc.name}</div><div style={{ fontSize:12, color:C.muted }}>{sendDoc.size}</div></div>
                  <button onClick={() => setSendDoc(null)} style={{ background:"none", border:"none", color:C.muted, cursor:"pointer", fontSize:16 }}>✕</button>
                </div>
              )}
              <div style={{ fontSize:13, fontWeight:600, color:C.muted, marginBottom:8 }}>Destinataire</div>
              <input className="inp" placeholder="Rechercher un contact…" value={sendSearch} onChange={e => setSendSearch(e.target.value)} style={{ marginBottom:10 }} />
              <div style={{ display:"grid", gap:8, maxHeight:200, overflowY:"auto" }}>
                {CONTACTS.filter(c => c.name.toLowerCase().includes(sendSearch.toLowerCase()) || c.email.toLowerCase().includes(sendSearch.toLowerCase())).map(c => (
                  <div key={c.id} className={`cr${sendDest?.id===c.id?" on":""}`} onClick={() => setSendDest(c)}>
                    <Avatar name={c.initials} color={c.color} size={36} />
                    <div style={{ flex:1 }}><div style={{ fontSize:14, fontWeight:600 }}>{c.name}</div><div style={{ fontSize:12, color:C.muted }}>{c.email}</div></div>
                    {sendDest?.id===c.id && <div style={{ width:20, height:20, background:C.primary, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontSize:11, fontWeight:700 }}>✓</div>}
                  </div>
                ))}
              </div>
              <div style={{ display:"flex", gap:10, justifyContent:"flex-end", marginTop:22 }}>
                <button className="btn-g" onClick={closeSendModal}>Annuler</button>
                <button className="btn-p" disabled={!sendDest||!sendDoc} onClick={() => setSendStep(2)} style={{ opacity:(!sendDest||!sendDoc)?.4:1 }}>Suivant →</button>
              </div>
            </>)}

            {/* CLIC 2 — Sécurité */}
            {sendStep === 2 && (<>
              <div style={{ fontFamily:"Syne,sans-serif", fontWeight:800, fontSize:20, marginBottom:6 }}>Sécuriser l'envoi</div>
              <div style={{ fontSize:13, color:C.muted, marginBottom:22 }}>Choisissez les protections pour ce document</div>
              <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
                <div style={{ background:"#FAFAFA", border:`1.5px solid ${useExpiry?C.primary:C.border}`, borderRadius:14, padding:18 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:useExpiry?14:0 }}>
                    <div><div style={{ fontWeight:600, fontSize:14 }}>⏱️ Lien temporaire</div><div style={{ fontSize:12, color:C.muted, marginTop:3 }}>Accès révoqué après expiration</div></div>
                    <label className="tgl"><input type="checkbox" checked={useExpiry} onChange={e => setUseExpiry(e.target.checked)} /><span className="sl" /></label>
                  </div>
                  {useExpiry && (
                    <div style={{ display:"flex", gap:8 }}>
                      {["1","3","7","30"].map(d => <button key={d} onClick={() => setExpiry(d)} style={{ flex:1, padding:"9px 0", borderRadius:9, border:`1.5px solid ${expiry===d?C.primary:C.border}`, background:expiry===d?"#EFF6FF":"#fff", color:expiry===d?C.primary:C.muted, cursor:"pointer", fontFamily:"inherit", fontWeight:700, fontSize:13 }}>{d}j</button>)}
                    </div>
                  )}
                </div>
                <div style={{ background:"#FAFAFA", border:`1.5px solid ${usePass?C.primary:C.border}`, borderRadius:14, padding:18 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:usePass?14:0 }}>
                    <div><div style={{ fontWeight:600, fontSize:14 }}>🔐 Mot de passe</div><div style={{ fontSize:12, color:C.muted, marginTop:3 }}>Code requis pour ouvrir le document</div></div>
                    <label className="tgl"><input type="checkbox" checked={usePass} onChange={e => setUsePass(e.target.checked)} /><span className="sl" /></label>
                  </div>
                  {usePass && <div><input className="inp" type="password" placeholder="Définir un mot de passe…" value={pass} onChange={e => setPass(e.target.value)} /><div style={{ fontSize:11, color:C.muted, marginTop:6 }}>Transmis séparément au destinataire</div></div>}
                </div>
                <div style={{ background:"#ECFDF5", border:"1.5px solid #A7F3D0", borderRadius:14, padding:14, display:"flex", gap:12 }}>
                  <span style={{ fontSize:18 }}>🔔</span>
                  <div><div style={{ fontWeight:600, fontSize:13, color:"#065F46" }}>Notification à l'ouverture activée</div><div style={{ fontSize:12, color:C.muted, marginTop:2 }}>Vous serez alerté dans l'app quand {sendDest?.name} ouvre le fichier</div></div>
                </div>
              </div>
              <div style={{ display:"flex", gap:10, justifyContent:"space-between", marginTop:22 }}>
                <button className="btn-g" onClick={() => setSendStep(1)}>← Retour</button>
                <button className="btn-p" onClick={() => { setSendStep(3); setSendMsg(pick(GEN_MSGS)); }}>Suivant →</button>
              </div>
            </>)}

            {/* CLIC 3 — Message */}
            {sendStep === 3 && (<>
              <div style={{ fontFamily:"Syne,sans-serif", fontWeight:800, fontSize:20, marginBottom:6 }}>Message d'accompagnement</div>
              <div style={{ fontSize:13, color:C.muted, marginBottom:18 }}>Ajoutez un message ou générez-en un automatiquement</div>
              <div style={{ background:"#FAFAFA", borderRadius:12, padding:"13px 15px", marginBottom:14, display:"flex", gap:12, alignItems:"center", border:`1.5px solid ${C.border}` }}>
                <Avatar name={sendDest?.initials} color={sendDest ? CONTACTS.find(c=>c.id===sendDest.id)?.color : C.primary} size={36} />
                <div style={{ flex:1 }}><div style={{ fontWeight:600, fontSize:13 }}>{sendDest?.name}</div><div style={{ fontSize:12, color:C.muted }}>{sendDest?.email}</div></div>
                {sendDoc && <div style={{ fontSize:12, color:C.muted, maxWidth:140, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{catMeta[sendDoc.category]?.icon} {sendDoc.name}</div>}
              </div>
              {(useExpiry || usePass) && (
                <div style={{ display:"flex", gap:8, marginBottom:14 }}>
                  {useExpiry && <span style={{ background:"#EFF6FF", color:C.primary, fontSize:12, fontWeight:600, padding:"4px 12px", borderRadius:999 }}>⏱️ {expiry}j</span>}
                  {usePass && <span style={{ background:C.light, color:C.muted, fontSize:12, fontWeight:600, padding:"4px 12px", borderRadius:999 }}>🔐 Mot de passe</span>}
                </div>
              )}
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
                <div style={{ fontSize:13, fontWeight:600, color:C.muted }}>Message</div>
                <button className="btn-g" style={{ fontSize:12, padding:"6px 12px" }} onClick={() => setSendMsg(pick(GEN_MSGS))}>✨ Régénérer</button>
              </div>
              <textarea className="inp" value={sendMsg} onChange={e => setSendMsg(e.target.value)} />
              <div style={{ display:"flex", gap:10, justifyContent:"space-between", marginTop:22 }}>
                <button className="btn-g" onClick={() => setSendStep(2)}>← Retour</button>
                <button className="btn-p" onClick={() => setSendStep(4)}>
                  <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                  Envoyer
                </button>
              </div>
            </>)}

            {/* CONFIRMÉ */}
            {sendStep === 4 && (
              <div style={{ textAlign:"center", padding:"24px 0" }}>
                <div style={{ width:72, height:72, background:"#ECFDF5", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:34, margin:"0 auto 20px" }}>✅</div>
                <div style={{ fontFamily:"Syne,sans-serif", fontWeight:800, fontSize:24, marginBottom:10 }}>Document envoyé !</div>
                <div style={{ fontSize:14, color:C.muted, lineHeight:1.8 }}>
                  <strong style={{ color:C.dark }}>{sendDoc?.name}</strong> envoyé à <strong style={{ color:C.primary }}>{sendDest?.name}</strong>.
                  {useExpiry && <><br /><span style={{ color:C.primary }}>Lien valide {expiry} jour{+expiry>1?"s":""}.</span></>}
                  {usePass && <><br /><span style={{ color:C.muted }}>🔐 Protégé par mot de passe.</span></>}
                  <br />Vous serez notifié à l'ouverture.
                </div>
                <button className="btn-p" style={{ margin:"28px auto 0", justifyContent:"center" }} onClick={closeSendModal}>Fermer</button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ════════════════════════════
          MODAL : NOUVELLE CATÉGORIE
      ════════════════════════════ */}
      {newCatModal && (
        <div className="overlay" onClick={() => setNewCatModal(false)}>
          <div className="modal" style={{ width:460 }} onClick={e => e.stopPropagation()}>
            <div style={{ fontFamily:"Syne,sans-serif", fontWeight:800, fontSize:22, marginBottom:4 }}>Nouvelle catégorie</div>
            <div style={{ color:C.muted, fontSize:13, marginBottom:24 }}>Créez une catégorie personnalisée pour vos documents</div>

            {/* Preview */}
            <div style={{ background:newCatColor.bg, borderRadius:14, padding:"16px 18px", marginBottom:22, display:"flex", alignItems:"center", gap:14, border:`1.5px solid ${newCatColor.hex}44` }}>
              <div style={{ width:46, height:46, background:newCatColor.hex+"22", borderRadius:12, display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, border:`1.5px solid ${newCatColor.hex}44`, flexShrink:0 }}>
                {newCatIcon}
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontWeight:700, fontSize:15, color:newCatColor.hex, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
                  {newCatName || "Nom de la catégorie"}
                </div>
                <div style={{ fontSize:12, color:C.muted, marginTop:2 }}>
                  {newCatTag ? `#${newCatTag.replace(/^#/,"")}` : "Tag principal"}
                </div>
              </div>
              <span style={{ background:newCatColor.hex+"18", color:newCatColor.hex, fontSize:10, fontWeight:700, padding:"3px 10px", borderRadius:999, flexShrink:0 }}>
                {(newCatName||"NOUVELLE").toUpperCase().slice(0,10)}
              </span>
            </div>

            {/* Nom */}
            <div style={{ marginBottom:16 }}>
              <div style={{ fontSize:13, fontWeight:600, color:C.muted, marginBottom:7 }}>Nom *</div>
              <input className="inp" placeholder="ex. Immobilier, Véhicule, Voyages…"
                value={newCatName}
                onChange={e => { setNewCatName(e.target.value); setNewCatError(""); }}
                onKeyDown={e => e.key==="Enter" && addCategory()} />
              {newCatError && <div style={{ color:C.danger, fontSize:12, marginTop:5 }}>⚠️ {newCatError}</div>}
            </div>

            {/* Icône */}
            <div style={{ marginBottom:16 }}>
              <div style={{ fontSize:13, fontWeight:600, color:C.muted, marginBottom:8 }}>Icône</div>
              <div style={{ display:"flex", flexWrap:"wrap", gap:7 }}>
                {EMOJI_LIST.map(em => (
                  <button key={em} onClick={() => setNewCatIcon(em)}
                    style={{ width:36, height:36, fontSize:18, borderRadius:9, border:`1.5px solid ${newCatIcon===em?newCatColor.hex:C.border}`, background:newCatIcon===em?newCatColor.bg:"#FAFAFA", cursor:"pointer", transition:"all .15s", display:"flex", alignItems:"center", justifyContent:"center" }}>
                    {em}
                  </button>
                ))}
              </div>
            </div>

            {/* Couleur */}
            <div style={{ marginBottom:16 }}>
              <div style={{ fontSize:13, fontWeight:600, color:C.muted, marginBottom:8 }}>Couleur</div>
              <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                {PALETTE_COLORS.map((p, i) => (
                  <button key={i} onClick={() => setNewCatColor(p)}
                    style={{ width:28, height:28, borderRadius:"50%", background:p.hex, border:`3px solid ${newCatColor.hex===p.hex?"#fff":"transparent"}`, outline:newCatColor.hex===p.hex?`2px solid ${p.hex}`:"none", cursor:"pointer", transition:"all .15s" }} />
                ))}
              </div>
            </div>

            {/* Tag */}
            <div style={{ marginBottom:22 }}>
              <div style={{ fontSize:13, fontWeight:600, color:C.muted, marginBottom:7 }}>Tag principal <span style={{ fontWeight:400, color:"#9CA3AF" }}>(optionnel)</span></div>
              <div style={{ position:"relative" }}>
                <span style={{ position:"absolute", left:13, top:"50%", transform:"translateY(-50%)", color:C.muted, fontWeight:700, fontSize:14 }}>#</span>
                <input className="inp" style={{ paddingLeft:26 }} placeholder="immobilier"
                  value={newCatTag} onChange={e => setNewCatTag(e.target.value.replace(/^#/,""))} />
              </div>
            </div>

            <div style={{ display:"flex", gap:10, justifyContent:"space-between" }}>
              <button className="btn-g" onClick={() => setNewCatModal(false)}>Annuler</button>
              <button className="btn-p" onClick={addCategory} disabled={!newCatName.trim()} style={{ opacity:newCatName.trim()?1:.4 }}>
                ✅ Créer la catégorie
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
