#!/usr/bin/env python3
"""Generate 30 ultra-lightweight, text-free, warm-storybook flat-vector SVGs for v5 High-School vocab."""
from pathlib import Path

OUT_DIR = Path("/home/antigravity/junior-high-vocab/images")
OUT_DIR.mkdir(parents=True, exist_ok=True)

def wrap_svg(bg: str, body: str) -> str:
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">'
        f'<rect width="120" height="120" rx="22" fill="{bg}"/>'
        f'{body}</svg>'
    )

HS_V5_SVGS = {
    # Lv2 (EX1)
    "aircraft": ("#E0F2FE",
        '<path d="M18 66l78-24c8-2 10 6 4 10L68 70l10 26-10 3-16-22-22 6-6 12-7-2 4-13-11-7 8-7z" fill="#334155" stroke="#0F172A" stroke-width="2" stroke-linejoin="round"/>'
        '<path d="M50 54L30 30l12-3 30 20z" fill="#64748B"/><path d="M74 52l14-4-2 6-12 3z" fill="#38BDF8"/>'
        '<path d="M14 82h20m-14 8h24" stroke="#7DD3FC" stroke-width="3" stroke-linecap="round"/>'),
    "arrow": ("#FEF3C7",
        '<circle cx="80" cy="40" r="24" fill="#FFFFFF" stroke="#EF4444" stroke-width="5"/><circle cx="80" cy="40" r="13" fill="#EF4444"/><circle cx="80" cy="40" r="5" fill="#FACC15"/>'
        '<line x1="22" y1="98" x2="78" y2="42" stroke="#78350F" stroke-width="5" stroke-linecap="round"/>'
        '<polygon points="82,38 66,42 78,54" fill="#475569"/>'
        '<polygon points="22,98 16,86 28,88" fill="#3B82F6"/><polygon points="22,98 34,104 32,92" fill="#3B82F6"/>'),
    "brain": ("#FDF2F8",
        '<path d="M58 26c-14 0-24 8-24 20-8 4-10 16-4 24-4 10 4 22 16 22 6 0 10-2 12-6V26z" fill="#F472B6" stroke="#BE185D" stroke-width="2.5"/>'
        '<path d="M62 26c14 0 24 8 24 20 8 4 10 16 4 24 4 10-4 22-16 22-6 0-10-2-12-6V26z" fill="#FB7185" stroke="#BE185D" stroke-width="2.5"/>'
        '<path d="M40 44c6 2 8 8 4 12m-6 12c6-2 10 2 10 8m32-32c-6 2-8 8-4 12m6 12c-6-2-10 2-10 8" fill="none" stroke="#9D174D" stroke-width="2.5" stroke-linecap="round"/>'),
    "camel": ("#FEF3C7",
        '<rect x="10" y="88" width="100" height="16" rx="4" fill="#FDE68A"/>'
        '<path d="M24 72c4-14 14-26 22-26s10 12 14 12 6-14 14-14 14 12 16 24c4 0 12-10 16-14l4 6c-4 10-12 20-20 20v16h-7V80H58v16h-7V80H34v16h-7V78z" fill="#D97706" stroke="#92400E" stroke-width="2" stroke-linejoin="round"/>'
        '<circle cx="96" cy="52" r="2.2" fill="#1E293B"/>'),
    "chain": ("#F1F5F9",
        '<g transform="rotate(-35 60 60)">'
        '<rect x="18" y="48" width="34" height="24" rx="12" fill="none" stroke="#475569" stroke-width="7"/>'
        '<rect x="43" y="48" width="34" height="24" rx="12" fill="none" stroke="#94A3B8" stroke-width="7"/>'
        '<rect x="68" y="48" width="34" height="24" rx="12" fill="none" stroke="#475569" stroke-width="7"/>'
        '</g>'),
    "dove": ("#EFF6FF",
        '<path d="M24 68c14-4 22-22 36-34 4 12 2 22-4 28 14-2 26-10 38-18-2 16-12 28-28 32-12 2-24 2-36-2l-10 6 4-12z" fill="#FFFFFF" stroke="#60A5FA" stroke-width="2.5" stroke-linejoin="round"/>'
        '<circle cx="80" cy="54" r="2.5" fill="#1E293B"/><polygon points="94,48 103,52 94,55" fill="#F59E0B"/>'
        '<path d="M96 56c6 4 10 2 14-2" fill="none" stroke="#22C55E" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="106" cy="52" rx="4" ry="2.2" fill="#22C55E"/>'),

    # Lv3 (EX2)
    "bamboo": ("#ECFDF5",
        '<rect x="40" y="18" width="12" height="86" rx="4" fill="#22C55E" stroke="#15803D" stroke-width="2"/>'
        '<rect x="66" y="26" width="12" height="78" rx="4" fill="#16A34A" stroke="#14532D" stroke-width="2"/>'
        '<path d="M38 44h16M38 72h16M64 52h16M64 78h16" stroke="#BBF7D0" stroke-width="3" stroke-linecap="round"/>'
        '<ellipse cx="28" cy="40" rx="12" ry="5" transform="rotate(-25 28 40)" fill="#4ADE80"/>'
        '<ellipse cx="90" cy="46" rx="12" ry="5" transform="rotate(25 90 46)" fill="#4ADE80"/>'
        '<ellipse cx="88" cy="70" rx="10" ry="4" transform="rotate(-18 88 70)" fill="#22C55E"/>'),
    "barn": ("#FEF2F2",
        '<polygon points="18,56 36,30 60,22 84,30 102,56" fill="#7F1D1D" stroke="#450A0A" stroke-width="2.5" stroke-linejoin="round"/>'
        '<rect x="24" y="54" width="72" height="44" fill="#DC2626" stroke="#7F1D1D" stroke-width="2.5"/>'
        '<rect x="44" y="64" width="32" height="34" fill="#991B1B" stroke="#FFFFFF" stroke-width="2.5"/>'
        '<path d="M44 64l32 34m0-34L44 98" stroke="#FFFFFF" stroke-width="2.5"/>'
        '<rect x="52" y="38" width="16" height="14" rx="2" fill="#FDE68A" stroke="#FFFFFF" stroke-width="2"/>'),
    "barrel": ("#FFFBEB",
        '<path d="M34 24h52c10 22 10 50 0 72H34c-10-22-10-50 0-72z" fill="#B45309" stroke="#78350F" stroke-width="2.5"/>'
        '<path d="M48 24v72m24-72v72" stroke="#92400E" stroke-width="2"/>'
        '<path d="M29 42h62M29 78h62" stroke="#475569" stroke-width="6" stroke-linecap="round"/>'
        '<ellipse cx="60" cy="24" rx="26" ry="5" fill="#D97706" stroke="#78350F" stroke-width="2"/>'),
    "breeze": ("#ECFEFF",
        '<path d="M16 46h54c10 0 14-12 4-16-6-2-12 2-10 8" fill="none" stroke="#0EA5E9" stroke-width="5" stroke-linecap="round"/>'
        '<path d="M12 64h74c12 0 14-14 4-18-6-2-10 2-8 8" fill="none" stroke="#38BDF8" stroke-width="5" stroke-linecap="round"/>'
        '<path d="M22 82h48c10 0 12 12 2 14-6 1-10-3-8-7" fill="none" stroke="#0284C7" stroke-width="5" stroke-linecap="round"/>'
        '<ellipse cx="96" cy="76" rx="7" ry="4" transform="rotate(-25 96 76)" fill="#22C55E"/>'),
    "bubble": ("#EFF6FF",
        '<circle cx="52" cy="64" r="28" fill="#DBEAFE" fill-opacity="0.7" stroke="#3B82F6" stroke-width="3"/>'
        '<path d="M36 52a18 18 0 0 1 16-12" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round"/>'
        '<circle cx="84" cy="36" r="14" fill="#E0F2FE" fill-opacity="0.75" stroke="#0EA5E9" stroke-width="2.5"/>'
        '<circle cx="79" cy="31" r="3" fill="#FFFFFF"/>'
        '<circle cx="88" cy="78" r="9" fill="#F3E8FF" stroke="#A855F7" stroke-width="2"/>'),
    "bulb": ("#FEFCE8",
        '<path d="M60 20c-16 0-28 12-28 28 0 11 6 19 13 24 3 3 5 6 5 10h20c0-4 2-7 5-10 7-5 13-13 13-24 0-16-12-28-28-28z" fill="#FDE047" stroke="#CA8A04" stroke-width="2.5"/>'
        '<rect x="48" y="82" width="24" height="12" rx="3" fill="#94A3B8" stroke="#475569" stroke-width="2"/>'
        '<path d="M52 96h16" stroke="#475569" stroke-width="4" stroke-linecap="round"/>'
        '<path d="M54 58l6-12 6 12" fill="none" stroke="#B45309" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'),

    # Lv4 (EX3)
    "aquarium": ("#ECFEFF",
        '<rect x="16" y="28" width="88" height="66" rx="10" fill="#38BDF8" stroke="#0284C7" stroke-width="4"/>'
        '<rect x="20" y="76" width="80" height="14" rx="4" fill="#FDE68A"/>'
        '<path d="M32 76c-4-12 4-20 0-30m10 30c4-10-4-18 2-26" fill="none" stroke="#16A34A" stroke-width="4" stroke-linecap="round"/>'
        '<ellipse cx="66" cy="54" rx="14" ry="8" fill="#F97316"/><polygon points="80,54 92,46 92,62" fill="#EA580C"/>'
        '<circle cx="58" cy="52" r="2" fill="#0F172A"/><circle cx="76" cy="38" r="3" fill="#FFFFFF"/>'),
    "arch": ("#FFF7ED",
        '<path d="M22 98V56a38 38 0 0 1 76 0v42H76V58a16 16 0 0 0-32 0v40z" fill="#D97706" stroke="#92400E" stroke-width="3"/>'
        '<path d="M22 72h22M76 72h22M60 18v24M34 32l12 12M86 32L74 44" stroke="#92400E" stroke-width="2"/>'
        '<rect x="14" y="96" width="92" height="8" rx="3" fill="#78350F"/>'),
    "atom": ("#EFF6FF",
        '<ellipse cx="60" cy="60" rx="42" ry="16" fill="none" stroke="#3B82F6" stroke-width="3"/>'
        '<ellipse cx="60" cy="60" rx="42" ry="16" transform="rotate(60 60 60)" fill="none" stroke="#8B5CF6" stroke-width="3"/>'
        '<ellipse cx="60" cy="60" rx="42" ry="16" transform="rotate(-60 60 60)" fill="none" stroke="#06B6D4" stroke-width="3"/>'
        '<circle cx="60" cy="60" r="10" fill="#EF4444"/><circle cx="24" cy="52" r="4" fill="#2563EB"/><circle cx="88" cy="34" r="4" fill="#7C3AED"/><circle cx="82" cy="86" r="4" fill="#0891B2"/>'),
    "ballet": ("#FDF2F8",
        '<path d="M28 54c8 18 22 30 48 30 16 0 24-6 24-14 0-6-8-10-20-10-16 0-26-8-34-18z" fill="#F9A8D4" stroke="#DB2777" stroke-width="2.5" stroke-linejoin="round"/>'
        '<path d="M40 52c8 10 22 14 38 14" fill="none" stroke="#EC4899" stroke-width="2.5"/>'
        '<path d="M36 46c-4-10 4-20 14-24m-4 28c6-8 14-16 24-18" fill="none" stroke="#DB2777" stroke-width="3" stroke-linecap="round"/>'),
    "bandage": ("#FFF7ED",
        '<g transform="rotate(-35 60 60)">'
        '<rect x="18" y="42" width="84" height="36" rx="18" fill="#FDBA74" stroke="#C2410C" stroke-width="2.5"/>'
        '<rect x="44" y="44" width="32" height="32" rx="4" fill="#FEF3C7" stroke="#EA580C" stroke-width="2"/>'
        '<g fill="#C2410C"><circle cx="30" cy="54" r="2"/><circle cx="30" cy="66" r="2"/><circle cx="37" cy="60" r="2"/>'
        '<circle cx="90" cy="54" r="2"/><circle cx="90" cy="66" r="2"/><circle cx="83" cy="60" r="2"/></g>'
        '</g>'),
    "barrier": ("#FEFCE8",
        '<rect x="26" y="44" width="8" height="54" rx="2" fill="#475569"/><rect x="86" y="44" width="8" height="54" rx="2" fill="#475569"/>'
        '<rect x="14" y="46" width="92" height="22" rx="4" fill="#FACC15" stroke="#1E293B" stroke-width="2.5"/>'
        '<polygon points="24,46 38,46 28,68 14,68" fill="#1E293B"/><polygon points="54,46 68,46 58,68 44,68" fill="#1E293B"/><polygon points="84,46 98,46 88,68 74,68" fill="#1E293B"/>'
        '<circle cx="30" cy="34" r="7" fill="#EF4444"/><circle cx="90" cy="34" r="7" fill="#EF4444"/>'),

    # Lv5 (EX4)
    "antique": ("#FFFBEB",
        '<ellipse cx="60" cy="96" rx="24" ry="6" fill="#92400E"/>'
        '<path d="M44 26h32l-4 12c14 10 18 32 4 48H44c-14-16-10-38 4-48z" fill="#D97706" stroke="#78350F" stroke-width="2.5" stroke-linejoin="round"/>'
        '<path d="M40 46c-12 2-14 20-4 24m44-24c12 2 14 20 4 24" fill="none" stroke="#78350F" stroke-width="4" stroke-linecap="round"/>'
        '<path d="M38 62h44M40 70h40" stroke="#FDE68A" stroke-width="3" stroke-dasharray="6 4"/>'),
    "architect": ("#EFF6FF",
        '<rect x="16" y="24" width="88" height="72" rx="6" fill="#1D4ED8" stroke="#1E3A8A" stroke-width="3"/>'
        '<path d="M28 78V52l22-16 22 16v26H28z" fill="none" stroke="#FFFFFF" stroke-width="2.5"/>'
        '<rect x="44" y="60" width="12" height="18" fill="none" stroke="#93C5FD" stroke-width="2"/>'
        '<polygon points="62,84 96,50 96,84" fill="#FACC15" fill-opacity="0.88" stroke="#B45309" stroke-width="2"/>'),
    "arena": ("#FFF7ED",
        '<ellipse cx="60" cy="82" rx="46" ry="18" fill="#D97706" stroke="#78350F" stroke-width="2.5"/>'
        '<ellipse cx="60" cy="64" rx="44" ry="18" fill="#F59E0B" stroke="#78350F" stroke-width="2.5"/>'
        '<ellipse cx="60" cy="64" rx="28" ry="10" fill="#22C55E" stroke="#15803D" stroke-width="2"/>'
        '<path d="M26 76v10m14-6v10m20-8v10m20-10v10m14-14v10" stroke="#78350F" stroke-width="3" stroke-linecap="round"/>'),
    "attic": ("#FEF3C7",
        '<polygon points="12,86 60,24 108,86" fill="#92400E" stroke="#451A03" stroke-width="3" stroke-linejoin="round"/>'
        '<polygon points="24,82 60,36 96,82" fill="#FEF3C7"/>'
        '<circle cx="60" cy="62" r="14" fill="#BAE6FD" stroke="#78350F" stroke-width="3"/>'
        '<path d="M60 48v28M46 62h28" stroke="#78350F" stroke-width="2.5"/>'
        '<rect x="26" y="70" width="16" height="12" rx="2" fill="#B45309"/>'),
    "banner": ("#FEF2F2",
        '<line x1="30" y1="18" x2="30" y2="104" stroke="#78350F" stroke-width="5" stroke-linecap="round"/>'
        '<circle cx="30" cy="18" r="5" fill="#FACC15"/>'
        '<path d="M32 26h64l-14 18 14 18H32z" fill="#DC2626" stroke="#991B1B" stroke-width="2.5" stroke-linejoin="round"/>'
        '<polygon points="56,34 59,41 66,41 60,46 62,53 56,49 50,53 52,46 46,41 53,41" fill="#FACC15"/>'),
    "cathedral": ("#F5F3FF",
        '<rect x="26" y="54" width="68" height="44" fill="#E2E8F0" stroke="#475569" stroke-width="2.5"/>'
        '<polygon points="24,54 34,20 44,54" fill="#6366F1"/><polygon points="76,54 86,20 96,54" fill="#6366F1"/>'
        '<polygon points="44,54 60,26 76,54" fill="#818CF8"/>'
        '<circle cx="60" cy="66" r="9" fill="#F472B6" stroke="#475569" stroke-width="2"/>'
        '<path d="M51 98V82a9 9 0 0 1 18 0v16z" fill="#334155"/>'),

    # Lv6 (EX5)
    "alligator": ("#ECFDF5",
        '<path d="M16 70c16-14 40-16 64-10l24-4v12l-22 4c-16 6-42 8-66 4z" fill="#15803D" stroke="#14532D" stroke-width="2.5" stroke-linejoin="round"/>'
        '<polygon points="34,58 40,50 46,58 52,50 58,58 64,51 70,59" fill="#166534"/>'
        '<circle cx="76" cy="57" r="4" fill="#FEF08A"/><circle cx="77" cy="57" r="2" fill="#0F172A"/>'
        '<path d="M84 68l3-4 3 4 3-4 3 4" fill="none" stroke="#FFFFFF" stroke-width="2"/>'
        '<path d="M14 84q14-4 28 0t28 0 36 0" fill="none" stroke="#38BDF8" stroke-width="4" stroke-linecap="round"/>'),
    "anchor": ("#EFF6FF",
        '<circle cx="60" cy="26" r="8" fill="none" stroke="#1E3A8A" stroke-width="5"/>'
        '<line x1="60" y1="34" x2="60" y2="94" stroke="#1E3A8A" stroke-width="6" stroke-linecap="round"/>'
        '<line x1="40" y1="46" x2="80" y2="46" stroke="#1E3A8A" stroke-width="6" stroke-linecap="round"/>'
        '<path d="M26 70c0 18 16 26 34 26s34-8 34-26" fill="none" stroke="#1E3A8A" stroke-width="6" stroke-linecap="round"/>'
        '<polygon points="20,74 26,60 34,74" fill="#1E3A8A"/><polygon points="86,74 94,60 100,74" fill="#1E3A8A"/>'),
    "astronaut": ("#EEF2FF",
        '<circle cx="60" cy="44" r="22" fill="#FFFFFF" stroke="#475569" stroke-width="3"/>'
        '<rect x="44" y="34" width="32" height="20" rx="9" fill="#0EA5E9" stroke="#1E293B" stroke-width="2"/>'
        '<path d="M50 40h10" stroke="#BAE6FD" stroke-width="3" stroke-linecap="round"/>'
        '<rect x="38" y="66" width="44" height="32" rx="10" fill="#FFFFFF" stroke="#475569" stroke-width="3"/>'
        '<rect x="50" y="74" width="20" height="12" rx="3" fill="#CBD5E1"/><circle cx="56" cy="80" r="2.5" fill="#EF4444"/><circle cx="64" cy="80" r="2.5" fill="#22C55E"/>'),
    "badge": ("#FEFCE8",
        '<polygon points="60,18 94,30 90,68 60,98 30,68 26,30" fill="#2563EB" stroke="#1E3A8A" stroke-width="3" stroke-linejoin="round"/>'
        '<polygon points="60,26 86,36 83,65 60,89 37,65 34,36" fill="#3B82F6"/>'
        '<polygon points="60,38 65,50 78,51 68,59 71,72 60,65 49,72 52,59 42,51 55,50" fill="#FACC15"/>'),
    "banquet": ("#FFF7ED",
        '<rect x="16" y="72" width="88" height="24" rx="4" fill="#DC2626" stroke="#991B1B" stroke-width="2.5"/>'
        '<rect x="16" y="72" width="88" height="8" fill="#FEF3C7"/>'
        '<path d="M38 72a22 20 0 0 1 44 0z" fill="#CBD5E1" stroke="#475569" stroke-width="2.5"/><circle cx="60" cy="49" r="4" fill="#94A3B8"/>'
        '<rect x="24" y="46" width="6" height="26" fill="#FACC15"/><path d="M27 36c3 4 3 8 0 10-3-2-3-6 0-10z" fill="#F97316"/>'
        '<rect x="90" y="46" width="6" height="26" fill="#FACC15"/><path d="M93 36c3 4 3 8 0 10-3-2-3-6 0-10z" fill="#F97316"/>'),
    "beverage": ("#FFFBEB",
        '<polygon points="36,36 84,36 76,98 44,98" fill="#FB923C" stroke="#C2410C" stroke-width="3" stroke-linejoin="round"/>'
        '<polygon points="38,44 82,44 76,96 44,96" fill="#FDBA74"/>'
        '<path d="M68 16l-8 56" stroke="#EF4444" stroke-width="5" stroke-linecap="round"/>'
        '<circle cx="82" cy="36" r="11" fill="#FACC15" stroke="#EA580C" stroke-width="2.5"/>'
        '<rect x="46" y="54" width="10" height="10" rx="2" fill="#FFFFFF" opacity="0.75"/><rect x="60" y="64" width="10" height="10" rx="2" fill="#FFFFFF" opacity="0.75"/>'),
}

assert len(HS_V5_SVGS) == 30, f"Expected 30, got {len(HS_V5_SVGS)}"
total = 0
for name, (bg, body) in HS_V5_SVGS.items():
    svg = wrap_svg(bg, body)
    p = OUT_DIR / f"hs_{name}.svg"
    p.write_text(svg, encoding="utf-8")
    total += p.stat().st_size
print(f"Generated {len(HS_V5_SVGS)} HS v5 SVGs! Total size: {total/1024:.1f} KB (avg {total/len(HS_V5_SVGS):.0f} B)")
