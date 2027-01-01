#!/usr/bin/env python3
"""Generate 100 ultra-lightweight, text-free, warm-storybook flat-vector SVGs for v6 High-School vocab."""
from pathlib import Path

OUT_DIR = Path("/home/antigravity/junior-high-vocab/images")
OUT_DIR.mkdir(parents=True, exist_ok=True)

def wrap_svg(bg: str, body: str) -> str:
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">'
        f'<rect width="120" height="120" rx="22" fill="{bg}"/>'
        f'{body}</svg>'
    )

SVGS = {
    # --- Nature / Weather / Space / Geology (28) ---
    "volcano": ("#FEF2F2",
        '<polygon points="14,98 46,42 74,42 106,98" fill="#57534E" stroke="#292524" stroke-width="2.5"/>'
        '<path d="M46 42h28l-6 18-8-8-8 10z" fill="#EF4444"/><path d="M52 42h16l-4 10-4-4-4 6z" fill="#FACC15"/>'
        '<circle cx="48" cy="26" r="10" fill="#94A3B8"/><circle cx="64" cy="22" r="12" fill="#CBD5E1"/><circle cx="76" cy="28" r="8" fill="#94A3B8"/>'),
    "glacier": ("#ECFEFF",
        '<rect x="10" y="76" width="100" height="28" rx="6" fill="#0284C7"/>'
        '<polygon points="18,78 44,24 68,52 84,32 104,78" fill="#E0F2FE" stroke="#38BDF8" stroke-width="2.5"/>'
        '<polygon points="44,24 68,52 54,78 30,78" fill="#BAE6FD"/><polygon points="22,78 98,78 86,98 34,98" fill="#7DD3FC" opacity="0.5"/>'),
    "iceberg": ("#E0F2FE",
        '<rect x="10" y="54" width="100" height="52" rx="8" fill="#0369A1"/>'
        '<polygon points="34,54 56,22 84,54" fill="#FFFFFF" stroke="#7DD3FC" stroke-width="2"/>'
        '<polygon points="26,54 92,54 78,96 42,92" fill="#38BDF8" opacity="0.65"/>'
        '<path d="M14 54h92" stroke="#BAE6FD" stroke-width="3"/>'),
    "tornado": ("#F1F5F9",
        '<ellipse cx="60" cy="28" rx="38" ry="9" fill="#64748B"/><ellipse cx="60" cy="44" rx="28" ry="7" fill="#475569"/>'
        '<ellipse cx="58" cy="58" rx="20" ry="6" fill="#64748B"/><ellipse cx="62" cy="72" rx="13" ry="5" fill="#475569"/>'
        '<ellipse cx="58" cy="85" rx="8" ry="4" fill="#64748B"/><path d="M56 89l4 13" stroke="#334155" stroke-width="5" stroke-linecap="round"/>'),
    "hurricane": ("#EFF6FF",
        '<path d="M60 36c20 0 34 14 34 32 0 12-10 22-22 26" fill="none" stroke="#2563EB" stroke-width="7" stroke-linecap="round"/>'
        '<path d="M60 84c-20 0-34-14-34-32 0-12 10-22 22-26" fill="none" stroke="#3B82F6" stroke-width="7" stroke-linecap="round"/>'
        '<circle cx="60" cy="60" r="14" fill="#FFFFFF" stroke="#1D4ED8" stroke-width="5"/>'),
    "eclipse": ("#0F172A",
        '<circle cx="60" cy="60" r="34" fill="#FACC15"/><circle cx="60" cy="60" r="38" fill="none" stroke="#FDE047" stroke-width="3" stroke-dasharray="6 5"/>'
        '<circle cx="64" cy="60" r="29" fill="#0F172A"/>'),
    "comet": ("#1E1B4B",
        '<path d="M22 96L74 44l14 14-56 42z" fill="#38BDF8" opacity="0.5"/><path d="M36 86L76 46l8 8-44 34z" fill="#BAE6FD"/>'
        '<circle cx="80" cy="40" r="15" fill="#FDE047" stroke="#F59E0B" stroke-width="3"/>'
        '<circle cx="28" cy="30" r="2.5" fill="#FFFFFF"/><circle cx="96" cy="84" r="2.5" fill="#FFFFFF"/>'),
    "galaxy": ("#0F172A",
        '<ellipse cx="60" cy="60" rx="44" ry="18" transform="rotate(-28 60 60)" fill="none" stroke="#A855F7" stroke-width="6"/>'
        '<ellipse cx="60" cy="60" rx="30" ry="12" transform="rotate(-28 60 60)" fill="none" stroke="#38BDF8" stroke-width="4"/>'
        '<circle cx="60" cy="60" r="10" fill="#FEF08A"/><circle cx="26" cy="34" r="2.5" fill="#FFFFFF"/><circle cx="94" cy="86" r="2.5" fill="#FFFFFF"/><circle cx="86" cy="28" r="2" fill="#E9D5FF"/>'),
    "canyon": ("#FFF7ED",
        '<polygon points="10,28 48,28 56,96 10,96" fill="#C2410C"/><polygon points="110,28 72,28 64,96 110,96" fill="#EA580C"/>'
        '<path d="M10 52h40M70 56h40M10 74h44M66 78h44" stroke="#9A3412" stroke-width="3"/>'
        '<polygon points="52,96 68,96 63,56 57,56" fill="#38BDF8"/>'),
    "waterfall": ("#ECFEFF",
        '<rect x="12" y="22" width="38" height="72" rx="4" fill="#64748B"/><rect x="76" y="22" width="32" height="72" rx="4" fill="#475569"/>'
        '<rect x="44" y="22" width="36" height="68" fill="#38BDF8"/>'
        '<path d="M52 28v54M62 32v52M72 26v56" stroke="#E0F2FE" stroke-width="3.5" stroke-linecap="round"/>'
        '<ellipse cx="60" cy="92" rx="34" ry="10" fill="#0284C7"/><circle cx="48" cy="88" r="5" fill="#FFFFFF"/><circle cx="72" cy="88" r="5" fill="#FFFFFF"/>'),
    "cave": ("#F5F5F4",
        '<path d="M14 98C16 44 36 22 60 22s44 22 46 76z" fill="#78716C" stroke="#44403C" stroke-width="3"/>'
        '<path d="M36 98c2-32 10-46 24-46s22 14 24 46z" fill="#1C1917"/>'
        '<polygon points="48,54 52,66 56,54" fill="#A8A29E"/><polygon points="62,52 66,64 70,52" fill="#A8A29E"/>'),
    "cliff": ("#E0F2FE",
        '<rect x="10" y="84" width="100" height="22" rx="4" fill="#0284C7"/>'
        '<polygon points="10,32 70,32 62,86 10,86" fill="#78716C" stroke="#44403C" stroke-width="2.5"/>'
        '<rect x="10" y="28" width="62" height="10" rx="3" fill="#22C55E"/><path d="M74 84q10-4 20 0" stroke="#BAE6FD" stroke-width="3" fill="none"/>'),
    "oasis": ("#FEF3C7",
        '<rect x="10" y="64" width="100" height="40" rx="8" fill="#FBBF24"/>'
        '<ellipse cx="58" cy="84" rx="32" ry="12" fill="#38BDF8" stroke="#0284C7" stroke-width="2"/>'
        '<path d="M78 78c4-18 2-32-4-44" fill="none" stroke="#92400E" stroke-width="6" stroke-linecap="round"/>'
        '<path d="M74 34c-14-6-22 2-24 8 10-2 18 0 24-8zm0 0c12-8 22-2 26 6-10-2-18-2-26-6zm0 0c-6-12 6-18 14-14-4 6-8 10-14 14z" fill="#16A34A"/>'),
    "coral": ("#ECFEFF",
        '<path d="M60 98V56m0 14L40 48m20 8l22-20M40 48l-8-16m8 16l10-14m12-10l-4-16m24 28l12-8m-12 8l-2-16" fill="none" stroke="#FB7185" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>'
        '<rect x="22" y="92" width="76" height="12" rx="6" fill="#FDE68A"/>'),
    "reef": ("#E0F2FE",
        '<rect x="10" y="78" width="100" height="26" rx="6" fill="#FDE68A"/>'
        '<path d="M32 82V46m0 14l-12-12m12 4l12-10" stroke="#F43F5E" stroke-width="6" stroke-linecap="round"/>'
        '<path d="M84 82V50m0 12l-10-10m10 2l12-8" stroke="#A855F7" stroke-width="6" stroke-linecap="round"/>'
        '<ellipse cx="58" cy="46" rx="12" ry="6" fill="#F97316"/><polygon points="70,46 80,40 80,52" fill="#EA580C"/>'),
    "crystal": ("#FAF5FF",
        '<polygon points="60,16 82,42 74,98 46,98 38,42" fill="#A855F7" stroke="#6B21A8" stroke-width="2.5"/>'
        '<polygon points="60,16 74,98 46,98" fill="#C084FC"/><polygon points="38,42 60,16 52,98 30,98 24,58" fill="#818CF8" opacity="0.85"/>'
        '<polygon points="82,42 96,58 90,98 74,98" fill="#9333EA"/>'),
    "fossil": ("#FEF3C7",
        '<circle cx="60" cy="60" r="38" fill="#D6D3D1" stroke="#78716C" stroke-width="3"/>'
        '<path d="M60 60c0-8 10-8 10 0 0 12-16 14-18 2-4-16 14-26 28-18 14 8 14 30-2 40-18 10-40-4-40-26" fill="none" stroke="#57534E" stroke-width="4.5" stroke-linecap="round"/>'),
    "feather": ("#EFF6FF",
        '<path d="M26 96C34 56 58 26 94 22c-2 34-26 60-68 74z" fill="#38BDF8" stroke="#0284C7" stroke-width="2.5"/>'
        '<path d="M24 98L84 32" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"/>'
        '<path d="M52 44l10-6M42 60l12-4M68 54l10 2" stroke="#0284C7" stroke-width="2" stroke-linecap="round"/>'),
    "mushroom": ("#FEF2F2",
        '<rect x="46" y="60" width="28" height="38" rx="8" fill="#FEF3C7" stroke="#D97706" stroke-width="2.5"/>'
        '<path d="M20 64c0-26 18-42 40-42s40 16 40 42z" fill="#EF4444" stroke="#B91C1C" stroke-width="2.5"/>'
        '<circle cx="44" cy="44" r="6" fill="#FFFFFF"/><circle cx="72" cy="40" r="7" fill="#FFFFFF"/><circle cx="60" cy="54" r="5" fill="#FFFFFF"/>'),
    "oak": ("#ECFDF5",
        '<rect x="52" y="64" width="16" height="36" rx="4" fill="#78350F"/>'
        '<circle cx="42" cy="52" r="20" fill="#16A34A"/><circle cx="78" cy="52" r="20" fill="#15803D"/>'
        '<circle cx="60" cy="36" r="22" fill="#22C55E"/><circle cx="60" cy="54" r="18" fill="#16A34A"/>'),
    "palm": ("#FEFCE8",
        '<path d="M56 100c2-22 6-40 10-56" fill="none" stroke="#92400E" stroke-width="9" stroke-linecap="round"/>'
        '<path d="M66 44c-20-10-36 0-42 12 16-4 28-4 42-12zm0 0c18-12 34-2 40 10-14-4-26-4-40-10zm0 0c-12-18 6-28 20-20-8 8-14 14-20 20zm0 0c-22-2-32-16-24-24 8 10 14 16 24 24z" fill="#16A34A"/>'),
    "pine": ("#ECFDF5",
        '<rect x="53" y="84" width="14" height="18" rx="2" fill="#78350F"/>'
        '<polygon points="60,16 86,48 34,48" fill="#22C55E"/><polygon points="60,36 92,68 28,68" fill="#16A34A"/><polygon points="60,54 98,86 22,86" fill="#15803D"/>'),
    "lotus": ("#FDF2F8",
        '<ellipse cx="60" cy="88" rx="40" ry="10" fill="#22C55E"/>'
        '<path d="M60 32c10 14 12 34 0 50-12-16-10-36 0-50z" fill="#F472B6" stroke="#DB2777" stroke-width="2"/>'
        '<path d="M40 46c14 6 20 22 20 36-16-4-26-18-20-36zm40 0c-14 6-20 22-20 36 16-4 26-18 20-36z" fill="#F9A8D4" stroke="#DB2777" stroke-width="2"/>'),
    "blossom": ("#FDF2F8",
        '<path d="M18 86c22-14 54-20 84-16" fill="none" stroke="#78350F" stroke-width="5" stroke-linecap="round"/>'
        '<g fill="#F9A8D4"><circle cx="48" cy="48" r="10"/><circle cx="62" cy="42" r="10"/><circle cx="68" cy="56" r="10"/><circle cx="56" cy="64" r="10"/><circle cx="44" cy="58" r="10"/></g>'
        '<circle cx="56" cy="53" r="6" fill="#FACC15"/>'),
    "wheat": ("#FEFCE8",
        '<line x1="60" y1="22" x2="60" y2="100" stroke="#CA8A04" stroke-width="4" stroke-linecap="round"/>'
        '<g fill="#FACC15" stroke="#B45309" stroke-width="1.5">'
        '<ellipse cx="48" cy="36" rx="9" ry="5" transform="rotate(35 48 36)"/><ellipse cx="72" cy="36" rx="9" ry="5" transform="rotate(-35 72 36)"/>'
        '<ellipse cx="48" cy="52" rx="9" ry="5" transform="rotate(35 48 52)"/><ellipse cx="72" cy="52" rx="9" ry="5" transform="rotate(-35 72 52)"/>'
        '<ellipse cx="48" cy="68" rx="9" ry="5" transform="rotate(35 48 68)"/><ellipse cx="72" cy="68" rx="9" ry="5" transform="rotate(-35 72 68)"/></g>'),
    "crater": ("#F1F5F9",
        '<rect x="10" y="56" width="100" height="48" rx="10" fill="#94A3B8"/>'
        '<ellipse cx="60" cy="64" rx="38" ry="16" fill="#475569" stroke="#CBD5E1" stroke-width="4"/>'
        '<ellipse cx="60" cy="68" rx="24" ry="8" fill="#334155"/><circle cx="28" cy="32" r="5" fill="#CBD5E1"/><circle cx="92" cy="28" r="4" fill="#CBD5E1"/>'),
    "shell": ("#FFF7ED",
        '<path d="M22 72c0-26 16-44 38-44s38 18 38 44L74 92H46z" fill="#FDBA74" stroke="#EA580C" stroke-width="2.5" stroke-linejoin="round"/>'
        '<path d="M60 28v64M42 34l12 58M78 34L66 92" stroke="#EA580C" stroke-width="2"/>'),
    "hawk": ("#FEF3C7",
        '<path d="M16 58c16-24 34-26 44-10 10-16 28-14 44 10-16-2-28 4-36 14l-8 16-8-16c-8-10-20-16-36-14z" fill="#78350F" stroke="#451A03" stroke-width="2.5"/>'
        '<circle cx="60" cy="52" r="8" fill="#FEF3C7"/><polygon points="56,56 64,56 60,65" fill="#F59E0B"/>'),

    # --- Animals (13) ---
    "owl": ("#FEF3C7",
        '<ellipse cx="60" cy="66" rx="30" ry="34" fill="#92400E"/><ellipse cx="60" cy="76" rx="18" ry="20" fill="#FDE68A"/>'
        '<polygon points="34,36 42,24 48,38" fill="#78350F"/><polygon points="86,36 78,24 72,38" fill="#78350F"/>'
        '<circle cx="48" cy="52" r="11" fill="#FFFFFF" stroke="#78350F" stroke-width="2"/><circle cx="72" cy="52" r="11" fill="#FFFFFF" stroke="#78350F" stroke-width="2"/>'
        '<circle cx="48" cy="52" r="5" fill="#0F172A"/><circle cx="72" cy="52" r="5" fill="#0F172A"/><polygon points="55,60 65,60 60,68" fill="#F59E0B"/>'),
    "peacock": ("#ECFDF5",
        '<path d="M20 76a40 40 0 0 1 80 0z" fill="#0D9488"/>'
        '<g fill="#38BDF8" stroke="#FACC15" stroke-width="2"><circle cx="34" cy="58" r="5"/><circle cx="46" cy="44" r="5"/><circle cx="60" cy="40" r="5"/><circle cx="74" cy="44" r="5"/><circle cx="86" cy="58" r="5"/></g>'
        '<ellipse cx="60" cy="78" rx="14" ry="18" fill="#1D4ED8"/><circle cx="60" cy="58" r="9" fill="#2563EB"/><polygon points="58,61 62,61 60,67" fill="#FACC15"/>'),
    "penguin": ("#E0F2FE",
        '<ellipse cx="60" cy="66" rx="26" ry="34" fill="#1E293B"/><ellipse cx="60" cy="72" rx="17" ry="24" fill="#FFFFFF"/>'
        '<circle cx="51" cy="48" r="3.5" fill="#FFFFFF"/><circle cx="69" cy="48" r="3.5" fill="#FFFFFF"/>'
        '<circle cx="51" cy="48" r="1.8" fill="#0F172A"/><circle cx="69" cy="48" r="1.8" fill="#0F172A"/>'
        '<polygon points="55,54 65,54 60,62" fill="#F97316"/><ellipse cx="48" cy="98" rx="8" ry="4" fill="#F97316"/><ellipse cx="72" cy="98" rx="8" ry="4" fill="#F97316"/>'),
    "crow": ("#F1F5F9",
        '<ellipse cx="56" cy="68" rx="26" ry="18" fill="#1E293B"/><circle cx="76" cy="46" r="13" fill="#0F172A"/>'
        '<polygon points="86,44 102,48 86,52" fill="#475569"/><polygon points="34,70 16,78 24,62" fill="#0F172A"/>'
        '<circle cx="79" cy="44" r="2.5" fill="#FFFFFF"/><path d="M52 84v12m12-12v12" stroke="#334155" stroke-width="3.5" stroke-linecap="round"/>'),
    "seagull": ("#E0F2FE",
        '<path d="M18 52q20-20 42 0q22-20 42 0" fill="none" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round"/>'
        '<path d="M18 52q20-20 42 0q22-20 42 0" fill="none" stroke="#64748B" stroke-width="3" stroke-linecap="round"/>'
        '<ellipse cx="60" cy="64" rx="18" ry="9" fill="#FFFFFF" stroke="#94A3B8" stroke-width="2"/><polygon points="76,62 88,65 76,68" fill="#F59E0B"/>'),
    "octopus": ("#FAF5FF",
        '<circle cx="60" cy="46" r="24" fill="#A855F7" stroke="#7E22CE" stroke-width="2.5"/>'
        '<path d="M38 64c-12 10-14 24-4 28m14-24c-6 14-4 26 4 28m16-28c6 14 4 26-4 28m18-32c12 10 14 24 4 28" fill="none" stroke="#A855F7" stroke-width="7" stroke-linecap="round"/>'
        '<circle cx="51" cy="46" r="4" fill="#FFFFFF"/><circle cx="69" cy="46" r="4" fill="#FFFFFF"/><circle cx="51" cy="46" r="2" fill="#0F172A"/><circle cx="69" cy="46" r="2" fill="#0F172A"/>'),
    "lobster": ("#FEF2F2",
        '<ellipse cx="60" cy="66" rx="16" ry="26" fill="#DC2626"/><polygon points="48,90 72,90 60,102" fill="#B91C1C"/>'
        '<path d="M46 50c-16-8-22-20-12-28 6 4 6 12 12 14m28 14c16-8 22-20 12-28-6 4-6 12-12 14" fill="#EF4444" stroke="#991B1B" stroke-width="2.5"/>'
        '<path d="M52 40l-12-14m28 14l12-14" stroke="#B91C1C" stroke-width="2.5" stroke-linecap="round"/>'),
    "crocodile": ("#ECFDF5",
        '<rect x="18" y="56" width="84" height="22" rx="11" fill="#16A34A" stroke="#14532D" stroke-width="2.5"/>'
        '<circle cx="76" cy="54" r="7" fill="#16A34A" stroke="#14532D" stroke-width="2"/><circle cx="76" cy="54" r="3" fill="#FEF08A"/>'
        '<path d="M80 74l4-5 4 5 4-5 4 5" fill="none" stroke="#FFFFFF" stroke-width="2.5"/><rect x="30" y="76" width="10" height="12" rx="3" fill="#15803D"/><rect x="64" y="76" width="10" height="12" rx="3" fill="#15803D"/>'),
    "leopard": ("#FEFCE8",
        '<circle cx="34" cy="36" r="10" fill="#EAB308"/><circle cx="86" cy="36" r="10" fill="#EAB308"/>'
        '<circle cx="60" cy="60" r="32" fill="#FACC15" stroke="#CA8A04" stroke-width="2.5"/>'
        '<g fill="#78350F"><circle cx="42" cy="44" r="3.5"/><circle cx="78" cy="44" r="3.5"/><circle cx="36" cy="62" r="3.5"/><circle cx="84" cy="62" r="3.5"/></g>'
        '<circle cx="48" cy="56" r="3.5" fill="#1E293B"/><circle cx="72" cy="56" r="3.5" fill="#1E293B"/><polygon points="55,66 65,66 60,72" fill="#78350F"/>'),
    "gorilla": ("#F1F5F9",
        '<circle cx="60" cy="60" r="34" fill="#334155"/><ellipse cx="60" cy="66" rx="22" ry="18" fill="#64748B"/>'
        '<circle cx="49" cy="56" r="3.5" fill="#FFFFFF"/><circle cx="71" cy="56" r="3.5" fill="#FFFFFF"/>'
        '<circle cx="49" cy="56" r="2" fill="#0F172A"/><circle cx="71" cy="56" r="2" fill="#0F172A"/>'
        '<circle cx="55" cy="68" r="2.5" fill="#1E293B"/><circle cx="65" cy="68" r="2.5" fill="#1E293B"/>'),
    "squirrel": ("#FFF7ED",
        '<path d="M40 84C14 78 14 34 38 28c14-4 18 14 8 24" fill="#EA580C" stroke="#9A3412" stroke-width="2.5"/>'
        '<ellipse cx="66" cy="72" rx="18" ry="20" fill="#F97316"/><circle cx="76" cy="46" r="14" fill="#F97316"/>'
        '<circle cx="81" cy="44" r="2.5" fill="#0F172A"/><circle cx="92" cy="64" r="6" fill="#78350F"/>'),
    "beetle": ("#ECFDF5",
        '<ellipse cx="60" cy="68" rx="26" ry="28" fill="#059669" stroke="#064E3B" stroke-width="2.5"/>'
        '<line x1="60" y1="44" x2="60" y2="96" stroke="#064E3B" stroke-width="3"/>'
        '<circle cx="60" cy="36" r="12" fill="#064E3B"/><path d="M52 26l-8-10m24 10l8-10M34 58l-14-6m14 20l-14 6M86 58l14-6m-14 20l14 6" stroke="#064E3B" stroke-width="3.5" stroke-linecap="round"/>'),
    "caterpillar": ("#ECFDF5",
        '<circle cx="28" cy="72" r="12" fill="#4ADE80"/><circle cx="44" cy="66" r="13" fill="#22C55E"/>'
        '<circle cx="62" cy="64" r="13" fill="#4ADE80"/><circle cx="80" cy="66" r="14" fill="#22C55E"/>'
        '<circle cx="85" cy="62" r="2.8" fill="#0F172A"/><path d="M84 52l6-10m-10 10l-4-10" stroke="#15803D" stroke-width="2.5" stroke-linecap="round"/>'),

    # --- Science / Tech / Transport (15) ---
    "telescope": ("#EEF2FF",
        '<line x1="60" y1="62" x2="36" y2="100" stroke="#475569" stroke-width="5" stroke-linecap="round"/>'
        '<line x1="60" y1="62" x2="84" y2="100" stroke="#475569" stroke-width="5" stroke-linecap="round"/>'
        '<g transform="rotate(-28 60 54)"><rect x="26" y="44" width="68" height="20" rx="5" fill="#E2E8F0" stroke="#334155" stroke-width="2.5"/>'
        '<rect x="86" y="40" width="12" height="28" rx="3" fill="#3B82F6"/></g>'),
    "microscope": ("#F0F9FF",
        '<rect x="26" y="90" width="68" height="10" rx="4" fill="#334155"/>'
        '<path d="M74 90c14-14 14-42-4-54" fill="none" stroke="#475569" stroke-width="8" stroke-linecap="round"/>'
        '<g transform="rotate(-20 56 44)"><rect x="48" y="20" width="16" height="44" rx="4" fill="#3B82F6" stroke="#1D4ED8" stroke-width="2"/></g>'
        '<rect x="34" y="72" width="38" height="6" rx="2" fill="#0F172A"/>'),
    "satellite": ("#0F172A",
        '<rect x="46" y="46" width="28" height="28" rx="4" fill="#CBD5E1" stroke="#475569" stroke-width="2"/>'
        '<rect x="12" y="50" width="30" height="20" rx="2" fill="#2563EB" stroke="#93C5FD" stroke-width="2"/>'
        '<rect x="78" y="50" width="30" height="20" rx="2" fill="#2563EB" stroke="#93C5FD" stroke-width="2"/>'
        '<path d="M52 74q8 14 16 0" fill="none" stroke="#FACC15" stroke-width="3"/><circle cx="60" cy="84" r="3" fill="#FACC15"/>'),
    "rocket": ("#EEF2FF",
        '<path d="M60 14c18 16 20 42 16 64H44c-4-22-2-48 16-64z" fill="#FFFFFF" stroke="#334155" stroke-width="2.5"/>'
        '<path d="M44 62L28 80h16zm32 0l16 18H76z" fill="#EF4444"/><circle cx="60" cy="46" r="9" fill="#38BDF8" stroke="#1D4ED8" stroke-width="2.5"/>'
        '<polygon points="50,78 70,78 60,104" fill="#F97316"/>'),
    "submarine": ("#E0F2FE",
        '<rect x="52" y="34" width="18" height="20" rx="4" fill="#EAB308" stroke="#A16207" stroke-width="2"/>'
        '<path d="M60 34V22h10" fill="none" stroke="#475569" stroke-width="4" stroke-linecap="round"/>'
        '<rect x="18" y="50" width="84" height="32" rx="16" fill="#FACC15" stroke="#A16207" stroke-width="2.5"/>'
        '<circle cx="42" cy="66" r="6" fill="#38BDF8" stroke="#1E293B" stroke-width="2"/><circle cx="62" cy="66" r="6" fill="#38BDF8" stroke="#1E293B" stroke-width="2"/><circle cx="82" cy="66" r="6" fill="#38BDF8" stroke="#1E293B" stroke-width="2"/>'),
    "canoe": ("#ECFEFF",
        '<path d="M14 68c16 22 76 22 92 0-22 8-70 8-92 0z" fill="#EA580C" stroke="#9A3412" stroke-width="2.5"/>'
        '<line x1="36" y1="32" x2="84" y2="94" stroke="#78350F" stroke-width="4" stroke-linecap="round"/>'
        '<ellipse cx="86" cy="96" rx="10" ry="5" transform="rotate(40 86 96)" fill="#D97706"/>'),
    "ferry": ("#E0F2FE",
        '<path d="M14 70h92l-10 20H24z" fill="#1E3A8A"/><rect x="24" y="48" width="72" height="22" rx="4" fill="#FFFFFF" stroke="#64748B" stroke-width="2"/>'
        '<rect x="34" y="34" width="44" height="14" rx="3" fill="#EF4444"/><rect x="32" y="54" width="12" height="8" fill="#38BDF8"/><rect x="52" y="54" width="12" height="8" fill="#38BDF8"/><rect x="72" y="54" width="12" height="8" fill="#38BDF8"/>'),
    "compass": ("#FEFCE8",
        '<circle cx="60" cy="60" r="38" fill="#FFFFFF" stroke="#B45309" stroke-width="5"/>'
        '<polygon points="60,26 68,60 52,60" fill="#EF4444"/><polygon points="60,94 68,60 52,60" fill="#334155"/>'
        '<circle cx="60" cy="60" r="5" fill="#FACC15"/>'),
    "magnet": ("#FEF2F2",
        '<path d="M30 28v38a30 30 0 0 0 60 0V28H74v38a14 14 0 0 1-28 0V28z" fill="#EF4444" stroke="#991B1B" stroke-width="2.5"/>'
        '<rect x="30" y="28" width="16" height="14" fill="#CBD5E1"/><rect x="74" y="28" width="16" height="14" fill="#CBD5E1"/>'),
    "gear": ("#F1F5F9",
        '<circle cx="60" cy="60" r="24" fill="none" stroke="#475569" stroke-width="14"/>'
        '<g fill="#475569"><rect x="54" y="16" width="12" height="16" rx="2"/><rect x="54" y="88" width="12" height="16" rx="2"/>'
        '<rect x="16" y="54" width="16" height="12" rx="2"/><rect x="88" y="54" width="16" height="12" rx="2"/></g>'
        '<circle cx="60" cy="60" r="12" fill="#F1F5F9" stroke="#334155" stroke-width="3"/>'),
    "battery": ("#ECFDF5",
        '<rect x="32" y="28" width="56" height="72" rx="8" fill="#FFFFFF" stroke="#334155" stroke-width="3"/>'
        '<rect x="48" y="18" width="24" height="10" rx="3" fill="#475569"/>'
        '<rect x="40" y="42" width="40" height="50" rx="4" fill="#22C55E"/><polygon points="64,46 50,68 60,68 56,86 72,62 62,62" fill="#FEF08A"/>'),
    "radar": ("#ECFDF5",
        '<circle cx="60" cy="60" r="38" fill="#064E3B" stroke="#10B981" stroke-width="3"/>'
        '<circle cx="60" cy="60" r="25" fill="none" stroke="#34D399" stroke-width="1.5"/><circle cx="60" cy="60" r="12" fill="none" stroke="#34D399" stroke-width="1.5"/>'
        '<path d="M60 60L86 34a38 38 0 0 1 12 26z" fill="#34D399" opacity="0.45"/><circle cx="76" cy="48" r="3.5" fill="#FEF08A"/>'),
    "laser": ("#0F172A",
        '<rect x="14" y="48" width="34" height="24" rx="5" fill="#64748B" stroke="#CBD5E1" stroke-width="2"/>'
        '<line x1="48" y1="60" x2="106" y2="60" stroke="#EF4444" stroke-width="8" stroke-linecap="round" opacity="0.5"/>'
        '<line x1="48" y1="60" x2="106" y2="60" stroke="#FCA5A5" stroke-width="3" stroke-linecap="round"/>'),
    "calculator": ("#F1F5F9",
        '<rect x="28" y="16" width="64" height="88" rx="10" fill="#334155"/><rect x="36" y="24" width="48" height="20" rx="4" fill="#BAE6FD"/>'
        '<g fill="#94A3B8"><rect x="36" y="52" width="12" height="10" rx="2"/><rect x="54" y="52" width="12" height="10" rx="2"/><rect x="72" y="52" width="12" height="10" rx="2"/>'
        '<rect x="36" y="68" width="12" height="10" rx="2"/><rect x="54" y="68" width="12" height="10" rx="2"/><rect x="72" y="68" width="12" height="26" rx="2" fill="#F97316"/>'
        '<rect x="36" y="84" width="30" height="10" rx="2"/></g>'),
    "thermometer": ("#FEF2F2",
        '<rect x="50" y="18" width="20" height="62" rx="10" fill="#FFFFFF" stroke="#475569" stroke-width="3"/>'
        '<circle cx="60" cy="84" r="16" fill="#EF4444" stroke="#475569" stroke-width="3"/>'
        '<rect x="56" y="38" width="8" height="44" rx="4" fill="#EF4444"/>'),

    # --- Architecture / History / Royal / Symbols (18) ---
    "lighthouse": ("#E0F2FE",
        '<polygon points="44,98 50,36 70,36 76,98" fill="#FFFFFF" stroke="#475569" stroke-width="2.5"/>'
        '<polygon points="47,68 73,68 75,82 45,82" fill="#EF4444"/><polygon points="49,44 71,44 72,56 48,56" fill="#EF4444"/>'
        '<rect x="48" y="26" width="24" height="12" rx="2" fill="#FACC15"/><polygon points="46,26 60,14 74,26" fill="#DC2626"/>'
        '<polygon points="72,28 108,18 108,42 72,36" fill="#FEF08A" opacity="0.65"/>'),
    "pyramid": ("#FEF3C7",
        '<rect x="10" y="88" width="100" height="16" rx="4" fill="#F59E0B"/>'
        '<polygon points="18,90 60,24 102,90" fill="#FBBF24" stroke="#B45309" stroke-width="2.5"/>'
        '<polygon points="60,24 102,90 74,90" fill="#D97706"/><circle cx="88" cy="28" r="9" fill="#FDE047"/>'),
    "fountain": ("#EFF6FF",
        '<path d="M22 86h76l-10 14H32z" fill="#94A3B8" stroke="#475569" stroke-width="2.5"/>'
        '<rect x="52" y="54" width="16" height="32" fill="#CBD5E1"/>'
        '<path d="M60 54V28m0 4c-16-10-28 10-26 30m26-30c16-10 28 10 26 30" fill="none" stroke="#38BDF8" stroke-width="5" stroke-linecap="round"/>'),
    "dam": ("#ECFEFF",
        '<rect x="12" y="34" width="96" height="24" fill="#0284C7"/><polygon points="12,52 108,52 96,96 24,96" fill="#94A3B8" stroke="#475569" stroke-width="2.5"/>'
        '<rect x="38" y="56" width="12" height="38" fill="#38BDF8"/><rect x="70" y="56" width="12" height="38" fill="#38BDF8"/>'),
    "canal": ("#E0F2FE",
        '<polygon points="10,98 42,32 78,32 110,98" fill="#0EA5E9"/>'
        '<polygon points="10,98 10,32 42,32" fill="#22C55E"/><polygon points="110,98 110,32 78,32" fill="#22C55E"/>'
        '<path d="M44 68h32l-4 10H48z" fill="#B45309"/>'),
    "chimney": ("#FEF2F2",
        '<circle cx="72" cy="24" r="10" fill="#CBD5E1"/><circle cx="84" cy="18" r="7" fill="#E2E8F0"/>'
        '<rect x="40" y="38" width="40" height="58" fill="#B91C1C" stroke="#7F1D1D" stroke-width="2.5"/>'
        '<rect x="34" y="32" width="52" height="10" rx="2" fill="#991B1B"/>'
        '<path d="M40 54h40M40 70h40M40 86h40M60 42v12M50 54v16M70 54v16M60 70v16" stroke="#FCA5A5" stroke-width="1.5"/>'),
    "cottage": ("#ECFDF5",
        '<polygon points="16,58 60,24 104,58" fill="#DC2626" stroke="#7F1D1D" stroke-width="2.5"/>'
        '<rect x="26" y="56" width="68" height="42" fill="#FEF3C7" stroke="#B45309" stroke-width="2.5"/>'
        '<rect x="52" y="70" width="16" height="28" rx="3" fill="#92400E"/><rect x="34" y="68" width="12" height="12" fill="#93C5FD"/><rect x="74" y="68" width="12" height="12" fill="#93C5FD"/>'),
    "circus": ("#FEF2F2",
        '<polygon points="18,62 60,24 102,62" fill="#EF4444" stroke="#991B1B" stroke-width="2.5"/>'
        '<polygon points="44,62 60,24 76,62" fill="#FFFFFF"/>'
        '<rect x="22" y="62" width="76" height="36" fill="#FFFFFF" stroke="#991B1B" stroke-width="2.5"/>'
        '<rect x="38" y="62" width="14" height="36" fill="#EF4444"/><rect x="68" y="62" width="14" height="36" fill="#EF4444"/>'
        '<path d="M52 98V78a8 8 0 0 1 16 0v20z" fill="#1E293B"/>'),
    "statue": ("#F1F5F9",
        '<rect x="30" y="84" width="60" height="16" rx="3" fill="#64748B"/>'
        '<circle cx="60" cy="34" r="12" fill="#CBD5E1" stroke="#475569" stroke-width="2"/>'
        '<path d="M44 84l4-36h24l4 36z" fill="#E2E8F0" stroke="#475569" stroke-width="2"/>'),
    "pillar": ("#F8FAFC",
        '<rect x="26" y="22" width="68" height="12" rx="3" fill="#CBD5E1" stroke="#475569" stroke-width="2"/>'
        '<rect x="26" y="88" width="68" height="12" rx="3" fill="#CBD5E1" stroke="#475569" stroke-width="2"/>'
        '<rect x="38" y="34" width="44" height="54" fill="#E2E8F0" stroke="#475569" stroke-width="2"/>'
        '<path d="M50 38v46M60 38v46M70 38v46" stroke="#94A3B8" stroke-width="2.5"/>'),
    "crown": ("#FEFCE8",
        '<polygon points="20,84 26,38 46,60 60,30 74,60 94,38 100,84" fill="#FACC15" stroke="#B45309" stroke-width="3" stroke-linejoin="round"/>'
        '<circle cx="60" cy="68" r="6" fill="#EF4444"/><circle cx="38" cy="70" r="5" fill="#3B82F6"/><circle cx="82" cy="70" r="5" fill="#22C55E"/>'),
    "throne": ("#FEF2F2",
        '<rect x="32" y="20" width="56" height="46" rx="8" fill="#B91C1C" stroke="#FACC15" stroke-width="4"/>'
        '<rect x="26" y="62" width="68" height="16" rx="4" fill="#DC2626" stroke="#FACC15" stroke-width="3"/>'
        '<rect x="32" y="78" width="10" height="22" fill="#B45309"/><rect x="78" y="78" width="10" height="22" fill="#B45309"/>'),
    "shield": ("#EFF6FF",
        '<path d="M60 18l34 12v28c0 24-16 36-34 44-18-8-34-20-34-44V30z" fill="#2563EB" stroke="#1E3A8A" stroke-width="3"/>'
        '<path d="M60 28v64M36 52h48" stroke="#FACC15" stroke-width="6"/>'),
    "sword": ("#F1F5F9",
        '<g transform="rotate(42 60 60)">'
        '<polygon points="54,14 66,14 66,72 54,72" fill="#CBD5E1" stroke="#475569" stroke-width="2"/><polygon points="54,14 60,4 66,14" fill="#E2E8F0"/>'
        '<rect x="40" y="72" width="40" height="8" rx="3" fill="#FACC15" stroke="#B45309" stroke-width="2"/><rect x="55" y="80" width="10" height="22" rx="3" fill="#78350F"/></g>'),
    "helmet": ("#F1F5F9",
        '<path d="M26 68c0-26 14-42 34-42s34 16 34 42v20H26z" fill="#94A3B8" stroke="#334155" stroke-width="3"/>'
        '<rect x="38" y="54" width="44" height="10" rx="3" fill="#0F172A"/><path d="M60 20c8-8 20-6 26 2" fill="none" stroke="#EF4444" stroke-width="7" stroke-linecap="round"/>'),
    "torch": ("#FFF7ED",
        '<polygon points="48,54 72,54 64,100 56,100" fill="#78350F" stroke="#451A03" stroke-width="2.5"/>'
        '<path d="M60 16c14 14 16 28 0 38-16-10-14-24 0-38z" fill="#F97316"/><path d="M60 28c7 8 8 18 0 24-8-6-7-16 0-24z" fill="#FDE047"/>'),
    "scroll": ("#FFFBEB",
        '<rect x="30" y="28" width="60" height="64" fill="#FEF3C7" stroke="#B45309" stroke-width="2.5"/>'
        '<rect x="22" y="22" width="76" height="12" rx="6" fill="#D97706"/><rect x="22" y="86" width="76" height="12" rx="6" fill="#D97706"/>'
        '<path d="M42 46h36M42 58h36M42 70h24" stroke="#92400E" stroke-width="3" stroke-linecap="round"/>'),
    "trophy": ("#FEFCE8",
        '<path d="M36 26h48v24c0 16-10 26-24 26S36 66 36 50z" fill="#FACC15" stroke="#B45309" stroke-width="2.5"/>'
        '<path d="M36 34H22c0 14 6 20 14 20m48-20h14c0 14-6 20-14 20" fill="none" stroke="#CA8A04" stroke-width="4"/>'
        '<rect x="54" y="76" width="12" height="14" fill="#CA8A04"/><rect x="38" y="90" width="44" height="10" rx="3" fill="#78350F"/>'),

    # --- Awards / Jewelry / Music / Media (7) ---
    "medal": ("#EFF6FF",
        '<polygon points="42,16 56,16 60,48 48,48" fill="#EF4444"/><polygon points="78,16 64,16 60,48 72,48" fill="#3B82F6"/>'
        '<circle cx="60" cy="70" r="24" fill="#FACC15" stroke="#B45309" stroke-width="3"/>'
        '<polygon points="60,54 64,64 75,65 66,72 69,82 60,76 51,82 54,72 45,65 56,64" fill="#FEF08A"/>'),
    "jewel": ("#EFF6FF",
        '<polygon points="36,28 84,28 100,52 60,96 20,52" fill="#38BDF8" stroke="#0284C7" stroke-width="2.5" stroke-linejoin="round"/>'
        '<polygon points="36,28 84,28 60,52" fill="#BAE6FD"/><polygon points="60,52 100,52 60,96" fill="#0284C7"/>'),
    "bracelet": ("#FDF2F8",
        '<circle cx="60" cy="60" r="32" fill="none" stroke="#FACC15" stroke-width="8"/>'
        '<circle cx="60" cy="28" r="6" fill="#EC4899"/><circle cx="88" cy="48" r="6" fill="#38BDF8"/><circle cx="32" cy="48" r="6" fill="#22C55E"/><circle cx="60" cy="92" r="6" fill="#A855F7"/>'),
    "microphone": ("#F1F5F9",
        '<rect x="44" y="20" width="32" height="44" rx="16" fill="#64748B" stroke="#1E293B" stroke-width="2.5"/>'
        '<path d="M46 36h28M46 46h28" stroke="#CBD5E1" stroke-width="2.5"/>'
        '<path d="M34 52a26 26 0 0 0 52 0" fill="none" stroke="#334155" stroke-width="4" stroke-linecap="round"/>'
        '<line x1="60" y1="78" x2="60" y2="96" stroke="#334155" stroke-width="4"/><line x1="42" y1="96" x2="78" y2="96" stroke="#334155" stroke-width="5" stroke-linecap="round"/>'),
    "whistle": ("#FEFCE8",
        '<circle cx="48" cy="68" r="24" fill="#3B82F6" stroke="#1E3A8A" stroke-width="3"/>'
        '<rect x="52" y="44" width="46" height="20" rx="5" fill="#3B82F6" stroke="#1E3A8A" stroke-width="3"/>'
        '<circle cx="48" cy="68" r="10" fill="#93C5FD"/>'),
    "parachute": ("#EFF6FF",
        '<path d="M20 56a40 34 0 0 1 80 0z" fill="#EF4444" stroke="#991B1B" stroke-width="2.5"/>'
        '<path d="M40 56a20 34 0 0 1 40 0z" fill="#FACC15"/>'
        '<path d="M24 56L56 88M48 56L58 88M72 56L62 88M96 56L64 88" stroke="#475569" stroke-width="2"/>'
        '<rect x="50" y="88" width="20" height="14" rx="3" fill="#B45309"/>'),
    "suitcase": ("#FFF7ED",
        '<path d="M46 34v-8a6 6 0 0 1 6-6h16a6 6 0 0 1 6 6v8" fill="none" stroke="#78350F" stroke-width="4"/>'
        '<rect x="20" y="34" width="80" height="62" rx="10" fill="#D97706" stroke="#78350F" stroke-width="2.5"/>'
        '<rect x="34" y="34" width="8" height="62" fill="#92400E"/><rect x="78" y="34" width="8" height="62" fill="#92400E"/>'),

    # --- Food / Plants / Home / Tools / Clothing / Medical (19) ---
    "almond": ("#FFFBEB",
        '<path d="M60 20c22 14 28 48 16 68-6 10-26 10-32 0-12-20-6-54 16-68z" fill="#B45309" stroke="#78350F" stroke-width="3"/>'
        '<path d="M52 40v40M68 44v34" stroke="#FDE68A" stroke-width="2.5" stroke-dasharray="4 4"/>'),
    "coconut": ("#FEF3C7",
        '<circle cx="48" cy="60" r="28" fill="#78350F"/><circle cx="72" cy="64" r="26" fill="#92400E" stroke="#451A03" stroke-width="2"/>'
        '<circle cx="72" cy="64" r="20" fill="#FFFFFF"/><circle cx="72" cy="64" r="13" fill="#E0F2FE"/>'),
    "olive": ("#ECFDF5",
        '<ellipse cx="58" cy="64" rx="22" ry="30" transform="rotate(20 58 64)" fill="#65A30D" stroke="#3F6212" stroke-width="3"/>'
        '<circle cx="68" cy="40" r="6" fill="#DC2626"/>'),
    "walnut": ("#FEF3C7",
        '<ellipse cx="60" cy="60" rx="30" ry="34" fill="#B45309" stroke="#78350F" stroke-width="3"/>'
        '<line x1="60" y1="26" x2="60" y2="94" stroke="#78350F" stroke-width="3"/>'
        '<path d="M40 46q10 6 16 0m8 0q6 6 16 0M38 66q10 6 18 0m8 0q8 6 18 0" fill="none" stroke="#FDE68A" stroke-width="2.5" stroke-linecap="round"/>'),
    "berry": ("#FAF5FF",
        '<path d="M44 36c8-10 24-10 32 0" fill="#22C55E"/>'
        '<g fill="#7C3AED" stroke="#4C1D95" stroke-width="2"><circle cx="52" cy="48" r="10"/><circle cx="68" cy="48" r="10"/>'
        '<circle cx="46" cy="64" r="10"/><circle cx="60" cy="62" r="10"/><circle cx="74" cy="64" r="10"/><circle cx="54" cy="78" r="10"/><circle cx="66" cy="78" r="10"/></g>'),
    "melon": ("#ECFDF5",
        '<circle cx="60" cy="62" r="34" fill="#86EFAC" stroke="#16A34A" stroke-width="3"/>'
        '<path d="M42 32q-6 30 0 60M60 28v68M78 32q6 30 0 60" fill="none" stroke="#22C55E" stroke-width="2.5"/>'
        '<path d="M60 28c0-8 10-12 16-8" fill="none" stroke="#15803D" stroke-width="4" stroke-linecap="round"/>'),
    "garlic": ("#F8FAFC",
        '<path d="M60 20v16" stroke="#94A3B8" stroke-width="6" stroke-linecap="round"/>'
        '<path d="M60 32c24 8 34 32 24 52-6 10-42 10-48 0-10-20 0-44 24-52z" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="3"/>'
        '<path d="M52 38c-8 18-8 36-2 52M68 38c8 18 8 36 2 52" fill="none" stroke="#CBD5E1" stroke-width="2.5"/>'),
    "biscuit": ("#FFFBEB",
        '<rect x="24" y="34" width="72" height="52" rx="12" fill="#F59E0B" stroke="#B45309" stroke-width="3"/>'
        '<g fill="#92400E"><circle cx="42" cy="50" r="3"/><circle cx="60" cy="50" r="3"/><circle cx="78" cy="50" r="3"/><circle cx="42" cy="70" r="3"/><circle cx="60" cy="70" r="3"/><circle cx="78" cy="70" r="3"/></g>'),
    "pancake": ("#FFFBEB",
        '<ellipse cx="60" cy="84" rx="40" ry="11" fill="#F59E0B" stroke="#B45309" stroke-width="2"/>'
        '<ellipse cx="60" cy="70" rx="38" ry="11" fill="#FBBF24" stroke="#B45309" stroke-width="2"/>'
        '<ellipse cx="60" cy="56" rx="36" ry="11" fill="#FCD34D" stroke="#B45309" stroke-width="2"/>'
        '<rect x="52" y="46" width="16" height="9" rx="2" fill="#FEF08A"/>'),
    "kettle": ("#F1F5F9",
        '<path d="M36 46c0-18 48-18 48 0" fill="none" stroke="#1E293B" stroke-width="5"/>'
        '<path d="M26 88c0-26 14-40 34-40s34 14 34 40z" fill="#EF4444" stroke="#991B1B" stroke-width="2.5"/>'
        '<path d="M90 70l16-14-4 22z" fill="#DC2626"/>'),
    "vase": ("#EFF6FF",
        '<path d="M46 24h28l-6 18c16 12 18 38 4 54H48c-14-16-12-42 4-54z" fill="#3B82F6" stroke="#1D4ED8" stroke-width="2.5" stroke-linejoin="round"/>'
        '<path d="M40 62h40M42 74h36" stroke="#93C5FD" stroke-width="3"/>'),
    "scissors": ("#F8FAFC",
        '<circle cx="38" cy="84" r="12" fill="none" stroke="#EF4444" stroke-width="5"/><circle cx="82" cy="84" r="12" fill="none" stroke="#EF4444" stroke-width="5"/>'
        '<path d="M44 74L76 22M76 74L44 22" stroke="#64748B" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="48" r="3" fill="#1E293B"/>'),
    "ladder": ("#FFFBEB",
        '<line x1="38" y1="18" x2="38" y2="102" stroke="#B45309" stroke-width="6" stroke-linecap="round"/>'
        '<line x1="82" y1="18" x2="82" y2="102" stroke="#B45309" stroke-width="6" stroke-linecap="round"/>'
        '<path d="M38 32h44M38 50h44M38 68h44M38 86h44" stroke="#D97706" stroke-width="5"/>'),
    "broom": ("#FFFBEB",
        '<line x1="78" y1="18" x2="46" y2="74" stroke="#92400E" stroke-width="6" stroke-linecap="round"/>'
        '<polygon points="36,68 58,80 40,104 18,90" fill="#F59E0B" stroke="#B45309" stroke-width="2.5"/>'
        '<line x1="36" y1="68" x2="58" y2="80" stroke="#DC2626" stroke-width="5"/>'),
    "apron": ("#FDF2F8",
        '<path d="M44 34c0-14 32-14 32 0" fill="none" stroke="#DB2777" stroke-width="4"/>'
        '<path d="M40 34h40v22l12 8v34H28V64l12-8z" fill="#F472B6" stroke="#BE185D" stroke-width="2.5"/>'
        '<rect x="44" y="68" width="32" height="18" rx="4" fill="#FBCFE8"/>'),
    "boot": ("#FEF3C7",
        '<path d="M38 24h26v46l24 8c6 2 8 10 4 16H34V24z" fill="#92400E" stroke="#451A03" stroke-width="2.5" stroke-linejoin="round"/>'
        '<rect x="32" y="90" width="62" height="8" rx="3" fill="#1E293B"/>'),
    "skull": ("#F1F5F9",
        '<path d="M30 52c0-20 14-32 30-32s30 12 30 32c0 12-6 20-12 24v14H42V76c-6-4-12-12-12-24z" fill="#FFFFFF" stroke="#475569" stroke-width="3"/>'
        '<circle cx="48" cy="54" r="8" fill="#1E293B"/><circle cx="72" cy="54" r="8" fill="#1E293B"/><polygon points="56,68 64,68 60,62" fill="#1E293B"/>'
        '<path d="M50 82v8M60 82v8M70 82v8" stroke="#475569" stroke-width="2.5"/>'),
    "lung": ("#FDF2F8",
        '<line x1="60" y1="20" x2="60" y2="54" stroke="#94A3B8" stroke-width="6" stroke-linecap="round"/>'
        '<path d="M54 38c-22 2-32 24-28 46 2 10 18 12 28 4z" fill="#FB7185" stroke="#BE123C" stroke-width="2.5"/>'
        '<path d="M66 38c22 2 32 24 28 46-2 10-18 12-28 4z" fill="#FB7185" stroke="#BE123C" stroke-width="2.5"/>'),
    "capsule": ("#EFF6FF",
        '<g transform="rotate(-38 60 60)">'
        '<rect x="44" y="22" width="32" height="76" rx="16" fill="#3B82F6" stroke="#1E3A8A" stroke-width="2.5"/>'
        '<path d="M44 60h32v22a16 16 0 0 1-32 0z" fill="#FEF08A" stroke="#1E3A8A" stroke-width="2.5"/></g>'),
}

assert len(SVGS) == 100, f"Expected 100 SVGs, got {len(SVGS)}"
total = 0
for name, (bg, body) in SVGS.items():
    p = OUT_DIR / f"hs_{name}.svg"
    p.write_text(wrap_svg(bg, body), encoding="utf-8")
    total += p.stat().st_size
print(f"Generated {len(SVGS)} v6 HS SVGs! Total size: {total/1024:.1f} KB (avg {total/len(SVGS):.0f} B)")
