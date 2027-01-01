#!/usr/bin/env python3
"""Generate 50 ultra-lightweight, text-free, warm-storybook flat-vector SVGs for Junior High vocab."""
from pathlib import Path

OUT_DIR = Path("/home/antigravity/junior-high-vocab/images")
OUT_DIR.mkdir(parents=True, exist_ok=True)

def wrap_svg(bg: str, body: str) -> str:
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">'
        f'<rect width="120" height="120" rx="22" fill="{bg}"/>'
        f'{body}</svg>'
    )

JH_SVGS = {
    # 1. 飲食與餐具 (6)
    "banana": ("#FFFBEB",
        '<path d="M26 78c18 16 54 10 68-22 4-9 2-18-3-22-4 18-24 38-55 36-6 0-11 3-10 8z" fill="#FACC15" stroke="#CA8A04" stroke-width="3" stroke-linejoin="round"/>'
        '<path d="M36 74c20 4 40-10 50-30" fill="none" stroke="#FEF08A" stroke-width="4" stroke-linecap="round"/>'
        '<path d="M88 30l6-6 4 4-5 6z" fill="#78350F"/><circle cx="26" cy="79" r="3" fill="#78350F"/>'),
    "cake": ("#FDF2F8",
        '<rect x="24" y="64" width="72" height="32" rx="8" fill="#FBCFE8" stroke="#DB2777" stroke-width="2.5"/>'
        '<path d="M24 74c8 6 14-6 24 0s14-6 24 0 14-6 24 0v-10H24z" fill="#FFFDF9"/>'
        '<rect x="24" y="82" width="72" height="6" fill="#F472B6"/>'
        '<rect x="44" y="42" width="6" height="22" rx="2" fill="#60A5FA"/><rect x="57" y="38" width="6" height="26" rx="2" fill="#34D399"/><rect x="70" y="42" width="6" height="22" rx="2" fill="#FBBF24"/>'
        '<path d="M47 32c3 4 3 8 0 10-3-2-3-6 0-10zm13-4c3 4 3 8 0 10-3-2-3-6 0-10zm13 4c3 4 3 8 0 10-3-2-3-6 0-10z" fill="#F97316"/>'),
    "carrot": ("#FFF7ED",
        '<path d="M74 22c-6 10-4 18 2 22 6-6 14-8 22-4-4-8-10-12-12-14 4-4 8-8 8-12-8 0-14 2-20 8z" fill="#22C55E"/>'
        '<path d="M72 34c10 2 16 10 14 20L40 94c-6 6-14 2-12-6l34-48c2-4 6-6 10-6z" fill="#F97316" stroke="#C2410C" stroke-width="2.5"/>'
        '<path d="M56 54l10 6m-18 8l9 5m-16 8l7 4" stroke="#FED7AA" stroke-width="3" stroke-linecap="round"/>'),
    "burger": ("#FFFBEB",
        '<path d="M22 56c0-20 18-30 38-30s38 10 38 30z" fill="#F59E0B" stroke="#B45309" stroke-width="2.5"/>'
        '<circle cx="44" cy="40" r="2.5" fill="#FEF3C7"/><circle cx="60" cy="36" r="2.5" fill="#FEF3C7"/><circle cx="76" cy="42" r="2.5" fill="#FEF3C7"/>'
        '<path d="M18 62c8-5 14 5 22 0s14 5 22 0 14 5 22 0 12 4 18 0" fill="none" stroke="#22C55E" stroke-width="7" stroke-linecap="round"/>'
        '<rect x="20" y="66" width="80" height="12" rx="6" fill="#7C2D12"/>'
        '<polygon points="28,66 44,75 56,66 74,76 90,66" fill="#FACC15"/>'
        '<rect x="22" y="78" width="76" height="14" rx="7" fill="#F59E0B" stroke="#B45309" stroke-width="2.5"/>'),
    "pizza": ("#FEF2F2",
        '<path d="M22 92L56 22c18 4 34 14 44 28L22 92z" fill="#FDE047" stroke="#CA8A04" stroke-width="2.5" stroke-linejoin="round"/>'
        '<path d="M52 22c20 4 38 16 48 32" fill="none" stroke="#D97706" stroke-width="10" stroke-linecap="round"/>'
        '<circle cx="54" cy="52" r="7" fill="#DC2626"/><circle cx="70" cy="60" r="6.5" fill="#DC2626"/><circle cx="44" cy="72" r="6" fill="#DC2626"/>'
        '<ellipse cx="64" cy="44" rx="4" ry="2.5" fill="#16A34A"/><ellipse cx="56" cy="70" rx="4" ry="2.5" fill="#16A34A"/>'),
    "watermelon": ("#ECFDF5",
        '<path d="M18 54a42 42 0 0 0 84 0z" fill="#15803D"/>'
        '<path d="M24 54a36 36 0 0 0 72 0z" fill="#DCFCE7"/>'
        '<path d="M29 54a31 31 0 0 0 62 0z" fill="#EF4444"/>'
        '<ellipse cx="44" cy="64" rx="2.5" ry="4" fill="#1E293B"/><ellipse cx="60" cy="69" rx="2.5" ry="4" fill="#1E293B"/><ellipse cx="76" cy="64" rx="2.5" ry="4" fill="#1E293B"/><ellipse cx="52" cy="76" rx="2.2" ry="3.5" fill="#1E293B"/><ellipse cx="68" cy="76" rx="2.2" ry="3.5" fill="#1E293B"/>'),

    # 2. 動物與自然 (7)
    "bear": ("#FEF3C7",
        '<circle cx="34" cy="36" r="14" fill="#92400E"/><circle cx="86" cy="36" r="14" fill="#92400E"/>'
        '<circle cx="34" cy="36" r="7" fill="#FDE68A"/><circle cx="86" cy="36" r="7" fill="#FDE68A"/>'
        '<circle cx="60" cy="62" r="34" fill="#B45309"/>'
        '<ellipse cx="60" cy="72" rx="16" ry="13" fill="#FDE68A"/>'
        '<circle cx="46" cy="56" r="4" fill="#1E293B"/><circle cx="74" cy="56" r="4" fill="#1E293B"/>'
        '<ellipse cx="60" cy="66" rx="6" ry="4.5" fill="#1E293B"/><path d="M54 75q6 5 12 0" fill="none" stroke="#78350F" stroke-width="2.5" stroke-linecap="round"/>'),
    "bee": ("#FEFCE8",
        '<ellipse cx="46" cy="40" rx="14" ry="10" fill="#E0F2FE" stroke="#38BDF8" stroke-width="2"/><ellipse cx="72" cy="40" rx="14" ry="10" fill="#E0F2FE" stroke="#38BDF8" stroke-width="2"/>'
        '<ellipse cx="60" cy="66" rx="30" ry="21" fill="#FACC15" stroke="#1E293B" stroke-width="2.5"/>'
        '<rect x="48" y="46" width="8" height="40" fill="#1E293B"/><rect x="64" y="46" width="8" height="40" fill="#1E293B"/>'
        '<polygon points="90,66 102,66 90,72" fill="#1E293B"/><circle cx="38" cy="61" r="3.5" fill="#1E293B"/>'
        '<path d="M36 48l-8-10m14 8l-2-11" stroke="#1E293B" stroke-width="2.5" stroke-linecap="round"/>'),
    "butterfly": ("#FAF5FF",
        '<path d="M58 58C38 26 14 34 18 56c3 14 22 14 40 6z" fill="#EC4899" stroke="#9D174D" stroke-width="2"/>'
        '<path d="M62 58c20-32 44-24 40-2-3 14-22 14-40 6z" fill="#EC4899" stroke="#9D174D" stroke-width="2"/>'
        '<path d="M58 64C34 68 22 86 36 94c12 6 20-8 22-30z" fill="#A855F7" stroke="#6B21A8" stroke-width="2"/>'
        '<path d="M62 64c24 4 36 22 22 30-12 6-20-8-22-30z" fill="#A855F7" stroke="#6B21A8" stroke-width="2"/>'
        '<rect x="56" y="42" width="8" height="42" rx="4" fill="#1E293B"/>'
        '<circle cx="34" cy="50" r="6" fill="#FDE047"/><circle cx="86" cy="50" r="6" fill="#FDE047"/>'
        '<path d="M58 42c-4-10-10-12-14-10m18 10c4-10 10-12 14-10" fill="none" stroke="#1E293B" stroke-width="2" stroke-linecap="round"/>'),
    "cloud": ("#E0F2FE",
        '<circle cx="42" cy="64" r="18" fill="#FFFFFF"/><circle cx="62" cy="52" r="22" fill="#FFFFFF"/><circle cx="82" cy="64" r="16" fill="#FFFFFF"/>'
        '<rect x="38" y="64" width="46" height="18" fill="#FFFFFF"/>'
        '<path d="M26 82h68" stroke="#BAE6FD" stroke-width="4" stroke-linecap="round"/>'
        '<circle cx="92" cy="30" r="10" fill="#FDE047"/>'),
    "elephant": ("#F1F5F9",
        '<ellipse cx="32" cy="58" rx="18" ry="24" fill="#94A3B8"/><ellipse cx="88" cy="58" rx="18" ry="24" fill="#94A3B8"/>'
        '<ellipse cx="33" cy="60" rx="10" ry="15" fill="#FBCFE8"/><ellipse cx="87" cy="60" rx="10" ry="15" fill="#FBCFE8"/>'
        '<circle cx="60" cy="56" r="26" fill="#64748B"/>'
        '<path d="M54 68v22c0 8 10 10 16 4" fill="none" stroke="#64748B" stroke-width="11" stroke-linecap="round"/>'
        '<path d="M44 72q-6 10-2 14m34-14q6 10 2 14" fill="none" stroke="#FFFDF9" stroke-width="4.5" stroke-linecap="round"/>'
        '<circle cx="49" cy="52" r="3.5" fill="#0F172A"/><circle cx="71" cy="52" r="3.5" fill="#0F172A"/>'),
    "mountain": ("#E0F2FE",
        '<circle cx="88" cy="30" r="10" fill="#FBBF24"/>'
        '<polygon points="10,96 46,36 82,96" fill="#475569"/><polygon points="44,96 76,46 110,96" fill="#334155"/>'
        '<polygon points="34,56 46,36 58,56 50,52 46,57 42,52" fill="#FFFFFF"/>'
        '<polygon points="66,62 76,46 86,62 79,59 76,63 73,59" fill="#F8FAFC"/>'
        '<rect x="10" y="92" width="100" height="10" rx="4" fill="#22C55E"/>'),
    "rainbow": ("#EFF6FF",
        '<path d="M18 82a42 42 0 0 1 84 0" fill="none" stroke="#EF4444" stroke-width="7"/>'
        '<path d="M25 82a35 35 0 0 1 70 0" fill="none" stroke="#F97316" stroke-width="7"/>'
        '<path d="M32 82a28 28 0 0 1 56 0" fill="none" stroke="#FACC15" stroke-width="7"/>'
        '<path d="M39 82a21 21 0 0 1 42 0" fill="none" stroke="#22C55E" stroke-width="7"/>'
        '<path d="M46 82a14 14 0 0 1 28 0" fill="none" stroke="#3B82F6" stroke-width="7"/>'
        '<circle cx="24" cy="84" r="11" fill="#FFFFFF"/><circle cx="36" cy="86" r="9" fill="#FFFFFF"/>'
        '<circle cx="96" cy="84" r="11" fill="#FFFFFF"/><circle cx="84" cy="86" r="9" fill="#FFFFFF"/>'),

    # 3. 交通與場所 (5)
    "airplane": ("#E0F2FE",
        '<path d="M20 70l74-30c8-3 12 4 6 10L68 72l12 24-10 4-18-20-20 8-6 12-8-2 4-14-10-8 8-6z" fill="#FFFFFF" stroke="#0284C7" stroke-width="2.5" stroke-linejoin="round"/>'
        '<path d="M52 54L30 34l10-4 32 16z" fill="#38BDF8" stroke="#0284C7" stroke-width="2"/>'
        '<circle cx="74" cy="54" r="2.5" fill="#0284C7"/><circle cx="64" cy="58" r="2.5" fill="#0284C7"/>'),
    "bicycle": ("#ECFDF5",
        '<circle cx="32" cy="78" r="18" fill="none" stroke="#1E293B" stroke-width="4.5"/><circle cx="88" cy="78" r="18" fill="none" stroke="#1E293B" stroke-width="4.5"/>'
        '<path d="M32 78l22-28h24l10 28m-56 0h28l18-28m-24 0l-6-10h-10m34 10l4-12h10" fill="none" stroke="#EF4444" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'
        '<circle cx="32" cy="78" r="3" fill="#64748B"/><circle cx="88" cy="78" r="3" fill="#64748B"/>'),
    "boat": ("#E0F2FE",
        '<path d="M18 76h84l-10 18H28z" fill="#B45309" stroke="#78350F" stroke-width="2.5" stroke-linejoin="round"/>'
        '<rect x="57" y="24" width="4" height="52" fill="#78350F"/>'
        '<polygon points="61,26 94,68 61,68" fill="#FFFFFF" stroke="#0284C7" stroke-width="2"/>'
        '<polygon points="57,34 30,68 57,68" fill="#FDE047" stroke="#CA8A04" stroke-width="2"/>'
        '<path d="M14 96q14-6 28 0t28 0 28 0 14 0" fill="none" stroke="#0284C7" stroke-width="4" stroke-linecap="round"/>'),
    "bridge": ("#EFF6FF",
        '<rect x="12" y="88" width="96" height="14" rx="4" fill="#38BDF8"/>'
        '<rect x="12" y="68" width="96" height="8" fill="#475569"/>'
        '<rect x="30" y="34" width="8" height="56" fill="#DC2626"/><rect x="82" y="34" width="8" height="56" fill="#DC2626"/>'
        '<path d="M12 68Q34 36 34 36Q60 72 86 36Q86 36 108 68" fill="none" stroke="#EF4444" stroke-width="3.5"/>'
        '<path d="M46 54v14m14-8v8m14-14v14" stroke="#F87171" stroke-width="2"/>'),
    "hospital": ("#FEF2F2",
        '<rect x="24" y="30" width="72" height="68" rx="6" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2.5"/>'
        '<rect x="54" y="40" width="12" height="28" rx="2" fill="#EF4444"/><rect x="46" y="48" width="28" height="12" rx="2" fill="#EF4444"/>'
        '<rect x="50" y="76" width="20" height="22" rx="3" fill="#93C5FD"/>'
        '<rect x="32" y="76" width="12" height="12" rx="2" fill="#BAE6FD"/><rect x="76" y="76" width="12" height="12" rx="2" fill="#BAE6FD"/>'),

    # 4. 居家與衣物 (5)
    "bed": ("#EFF6FF",
        '<rect x="18" y="44" width="10" height="52" rx="3" fill="#92400E"/><rect x="92" y="56" width="10" height="40" rx="3" fill="#92400E"/>'
        '<rect x="26" y="64" width="68" height="18" rx="4" fill="#3B82F6"/>'
        '<rect x="30" y="54" width="22" height="12" rx="5" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2"/>'
        '<rect x="54" y="62" width="40" height="20" rx="4" fill="#60A5FA"/>'
        '<rect x="24" y="80" width="72" height="8" fill="#B45309"/>'),
    "chair": ("#FFFBEB",
        '<rect x="34" y="22" width="52" height="36" rx="6" fill="#D97706" stroke="#92400E" stroke-width="2.5"/>'
        '<rect x="42" y="30" width="36" height="8" rx="3" fill="#FDE68A"/><rect x="42" y="44" width="36" height="8" rx="3" fill="#FDE68A"/>'
        '<rect x="28" y="58" width="64" height="12" rx="4" fill="#B45309"/>'
        '<rect x="34" y="70" width="8" height="30" rx="2" fill="#92400E"/><rect x="78" y="70" width="8" height="30" rx="2" fill="#92400E"/>'),
    "hat": ("#FEF3C7",
        '<ellipse cx="60" cy="80" rx="44" ry="12" fill="#D97706" stroke="#92400E" stroke-width="2.5"/>'
        '<path d="M34 76c0-26 10-42 26-42s26 16 26 42z" fill="#F59E0B" stroke="#92400E" stroke-width="2.5"/>'
        '<rect x="34" y="66" width="52" height="9" rx="3" fill="#DC2626"/>'),
    "umbrella": ("#EFF6FF",
        '<path d="M18 62a42 38 0 0 1 84 0z" fill="#3B82F6" stroke="#1D4ED8" stroke-width="2.5"/>'
        '<path d="M38 62a22 38 0 0 1 44 0z" fill="#60A5FA"/>'
        '<path d="M60 22v68c0 8-12 8-12 0" fill="none" stroke="#92400E" stroke-width="4.5" stroke-linecap="round"/>'
        '<circle cx="28" cy="28" r="3" fill="#38BDF8"/><circle cx="92" cy="34" r="3" fill="#38BDF8"/>'),
    "key": ("#FEFCE8",
        '<circle cx="38" cy="60" r="20" fill="none" stroke="#EAB308" stroke-width="8"/>'
        '<circle cx="38" cy="60" r="7" fill="#FEFCE8"/>'
        '<rect x="54" y="56" width="46" height="8" rx="3" fill="#EAB308"/>'
        '<rect x="78" y="64" width="7" height="14" rx="2" fill="#CA8A04"/><rect x="90" y="64" width="7" height="18" rx="2" fill="#CA8A04"/>'),

    # 5. 校園與職業 (5)
    "backpack": ("#FEF2F2",
        '<path d="M46 28c0-10 28-10 28 0" fill="none" stroke="#991B1B" stroke-width="5" stroke-linecap="round"/>'
        '<rect x="28" y="30" width="64" height="68" rx="16" fill="#EF4444" stroke="#991B1B" stroke-width="2.5"/>'
        '<rect x="38" y="60" width="44" height="28" rx="8" fill="#FCA5A5" stroke="#991B1B" stroke-width="2"/>'
        '<line x1="44" y1="68" x2="76" y2="68" stroke="#991B1B" stroke-width="3" stroke-linecap="round"/>'
        '<circle cx="60" cy="46" r="6" fill="#FDE047"/>'),
    "pencil": ("#FEFCE8",
        '<g transform="rotate(-38 60 60)">'
        '<rect x="48" y="24" width="24" height="58" fill="#FACC15" stroke="#B45309" stroke-width="2"/>'
        '<rect x="48" y="16" width="24" height="12" rx="4" fill="#F472B6"/><rect x="48" y="24" width="24" height="6" fill="#CBD5E1"/>'
        '<polygon points="48,82 72,82 60,104" fill="#FDE68A" stroke="#B45309" stroke-width="2"/>'
        '<polygon points="56,96 64,96 60,104" fill="#1E293B"/>'
        '</g>'),
    "blackboard": ("#ECFDF5",
        '<rect x="16" y="24" width="88" height="62" rx="6" fill="#14532D" stroke="#92400E" stroke-width="6"/>'
        '<path d="M28 42h36m-36 12h48m-48 12h26" stroke="#DCFCE7" stroke-width="3.5" stroke-linecap="round"/>'
        '<rect x="64" y="76" width="16" height="6" rx="2" fill="#FFFFFF"/><rect x="84" y="74" width="12" height="8" rx="2" fill="#F59E0B"/>'
        '<path d="M36 88l-8 14m56-14l8 14" stroke="#92400E" stroke-width="5" stroke-linecap="round"/>'),
    "glasses": ("#F8FAFC",
        '<circle cx="36" cy="62" r="18" fill="#DBEAFE" stroke="#1E293B" stroke-width="4.5"/>'
        '<circle cx="84" cy="62" r="18" fill="#DBEAFE" stroke="#1E293B" stroke-width="4.5"/>'
        '<path d="M54 60q6-6 12 0" fill="none" stroke="#1E293B" stroke-width="4.5"/>'
        '<path d="M18 58l-8-10m92 10l8-10" stroke="#1E293B" stroke-width="4" stroke-linecap="round"/>'
        '<path d="M28 54l8-6m40 6l8-6" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>'),
    "nurse": ("#FEF2F2",
        '<path d="M30 42l8-18h44l8 18z" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2.5"/>'
        '<rect x="57" y="28" width="6" height="12" fill="#EF4444"/><rect x="54" y="31" width="12" height="6" fill="#EF4444"/>'
        '<circle cx="60" cy="60" r="18" fill="#FDE68A"/>'
        '<circle cx="53" cy="58" r="2.5" fill="#1E293B"/><circle cx="67" cy="58" r="2.5" fill="#1E293B"/>'
        '<path d="M54 67q6 5 12 0" fill="none" stroke="#B45309" stroke-width="2" stroke-linecap="round"/>'
        '<path d="M32 100c0-16 12-22 28-22s28 6 28 22z" fill="#FFFFFF" stroke="#38BDF8" stroke-width="2.5"/>'),

    # 6. 身體與健康 (4)
    "ear": ("#FFF7ED",
        '<path d="M52 24c22 0 34 16 32 36-2 18-10 34-24 34-10 0-16-8-14-18" fill="#FDBA74" stroke="#C2410C" stroke-width="4" stroke-linecap="round"/>'
        '<path d="M54 36c12 0 18 10 16 22-2 10-8 16-14 14-6-2-4-12 2-14" fill="none" stroke="#C2410C" stroke-width="3.5" stroke-linecap="round"/>'),
    "tooth": ("#F0F9FF",
        '<path d="M34 32c0-10 14-12 26-6 12-6 26-4 26 6 2 18-4 32-8 54-2 8-10 8-12-2l-6-16-6 16c-2 10-10 10-12 2-4-22-10-36-8-54z" fill="#FFFFFF" stroke="#38BDF8" stroke-width="3" stroke-linejoin="round"/>'
        '<path d="M44 38q4-6 10-4" fill="none" stroke="#BAE6FD" stroke-width="3" stroke-linecap="round"/>'),
    "bone": ("#F8FAFC",
        '<g transform="rotate(-25 60 60)">'
        '<rect x="30" y="52" width="60" height="16" fill="#FFFFFF" stroke="#64748B" stroke-width="2.5"/>'
        '<circle cx="28" cy="52" r="9" fill="#FFFFFF" stroke="#64748B" stroke-width="2.5"/><circle cx="28" cy="68" r="9" fill="#FFFFFF" stroke="#64748B" stroke-width="2.5"/>'
        '<circle cx="92" cy="52" r="9" fill="#FFFFFF" stroke="#64748B" stroke-width="2.5"/><circle cx="92" cy="68" r="9" fill="#FFFFFF" stroke="#64748B" stroke-width="2.5"/>'
        '<rect x="30" y="54" width="60" height="12" fill="#FFFFFF"/>'
        '</g>'),
    "medicine": ("#ECFDF5",
        '<g transform="rotate(-35 60 60)">'
        '<rect x="44" y="24" width="32" height="72" rx="16" fill="#EF4444" stroke="#991B1B" stroke-width="2.5"/>'
        '<path d="M44 60h32v20a16 16 0 0 1-32 0z" fill="#FFFFFF" stroke="#991B1B" stroke-width="2.5"/>'
        '<line x1="54" y1="36" x2="54" y2="50" stroke="#FCA5A5" stroke-width="4" stroke-linecap="round"/>'
        '</g>'),

    # 7. 運動與休閒 (5)
    "baseball": ("#FEF2F2",
        '<circle cx="60" cy="60" r="36" fill="#FFFFFF" stroke="#94A3B8" stroke-width="3"/>'
        '<path d="M38 32c14 14 14 42 0 56M82 32c-14 14-14 42 0 56" fill="none" stroke="#EF4444" stroke-width="3.5" stroke-dasharray="5 4"/>'),
    "camera": ("#F1F5F9",
        '<rect x="20" y="38" width="80" height="54" rx="10" fill="#334155"/>'
        '<path d="M42 38l6-10h24l6 10z" fill="#475569"/>'
        '<circle cx="60" cy="65" r="18" fill="#0F172A" stroke="#CBD5E1" stroke-width="4"/>'
        '<circle cx="60" cy="65" r="10" fill="#38BDF8"/><circle cx="56" cy="61" r="3.5" fill="#FFFFFF"/>'
        '<rect x="82" y="46" width="10" height="6" rx="2" fill="#FACC15"/>'),
    "guitar": ("#FFFBEB",
        '<g transform="rotate(-35 60 60)">'
        '<rect x="55" y="14" width="10" height="46" rx="3" fill="#78350F"/>'
        '<rect x="52" y="10" width="16" height="12" rx="3" fill="#451A03"/>'
        '<circle cx="60" cy="70" r="16" fill="#EA580C"/><circle cx="60" cy="84" r="21" fill="#F97316"/>'
        '<circle cx="60" cy="74" r="7" fill="#451A03"/><rect x="52" y="90" width="16" height="4" rx="2" fill="#451A03"/>'
        '</g>'),
    "kite": ("#E0F2FE",
        '<polygon points="60,16 92,48 60,82 28,48" fill="#F43F5E" stroke="#BE123C" stroke-width="2.5"/>'
        '<polygon points="60,16 92,48 60,48" fill="#FACC15"/><polygon points="28,48 60,48 60,82" fill="#38BDF8"/>'
        '<path d="M60 16v66M28 48h64" stroke="#FFFDF9" stroke-width="2"/>'
        '<path d="M60 82c-8 10 12 16 2 24" fill="none" stroke="#64748B" stroke-width="2.5"/>'
        '<polygon points="56,92 64,92 60,97" fill="#FACC15"/>'),
    "tent": ("#ECFDF5",
        '<rect x="14" y="88" width="92" height="12" rx="4" fill="#22C55E"/>'
        '<polygon points="20,90 60,28 100,90" fill="#F97316" stroke="#C2410C" stroke-width="2.5" stroke-linejoin="round"/>'
        '<polygon points="46,90 60,54 74,90" fill="#1E293B"/>'
        '<line x1="60" y1="20" x2="60" y2="30" stroke="#78350F" stroke-width="3"/>'),

    # 8. 人物與家庭 (2)
    "angel": ("#EFF6FF",
        '<ellipse cx="60" cy="24" rx="18" ry="5" fill="none" stroke="#FACC15" stroke-width="4"/>'
        '<path d="M44 62C20 44 14 66 28 78c8 6 16 2 18-6z" fill="#FFFFFF" stroke="#93C5FD" stroke-width="2"/>'
        '<path d="M76 62c24-18 30 4 16 16-8 6-16 2-18-6z" fill="#FFFFFF" stroke="#93C5FD" stroke-width="2"/>'
        '<circle cx="60" cy="48" r="15" fill="#FDE68A"/>'
        '<path d="M40 96l8-32h24l8 32z" fill="#FFFFFF" stroke="#BAE6FD" stroke-width="2.5"/>'
        '<circle cx="55" cy="47" r="2" fill="#1E293B"/><circle cx="65" cy="47" r="2" fill="#1E293B"/>'),
    "queen": ("#FAF5FF",
        '<polygon points="34,42 40,22 52,34 60,18 68,34 80,22 86,42" fill="#FACC15" stroke="#CA8A04" stroke-width="2" stroke-linejoin="round"/>'
        '<circle cx="60" cy="58" r="18" fill="#FDE68A"/>'
        '<path d="M32 100c4-18 14-24 28-24s24 6 28 24z" fill="#9333EA"/>'
        '<circle cx="54" cy="56" r="2.2" fill="#1E293B"/><circle cx="66" cy="56" r="2.2" fill="#1E293B"/>'
        '<circle cx="60" cy="34" r="3" fill="#EC4899"/>'),

    # 9. 常用名詞 (4)
    "balloon": ("#FDF2F8",
        '<ellipse cx="60" cy="46" rx="26" ry="30" fill="#EC4899" stroke="#BE185D" stroke-width="2.5"/>'
        '<ellipse cx="50" cy="36" rx="6" ry="10" fill="#FBCFE8" opacity="0.7"/>'
        '<polygon points="56,76 64,76 60,82" fill="#BE185D"/>'
        '<path d="M60 82c-6 8 8 14-2 24" fill="none" stroke="#64748B" stroke-width="2.5" stroke-linecap="round"/>'),
    "castle": ("#EFF6FF",
        '<rect x="26" y="48" width="68" height="48" fill="#CBD5E1" stroke="#475569" stroke-width="2.5"/>'
        '<rect x="20" y="34" width="18" height="62" fill="#94A3B8" stroke="#475569" stroke-width="2.5"/>'
        '<rect x="82" y="34" width="18" height="62" fill="#94A3B8" stroke="#475569" stroke-width="2.5"/>'
        '<polygon points="18,34 29,18 40,34" fill="#3B82F6"/><polygon points="80,34 91,18 102,34" fill="#3B82F6"/>'
        '<path d="M48 96V72a12 12 0 0 1 24 0v24z" fill="#78350F"/>'
        '<rect x="52" y="38" width="16" height="10" fill="#CBD5E1" stroke="#475569" stroke-width="2"/>'),
    "flower": ("#FDF2F8",
        '<rect x="57" y="64" width="6" height="36" rx="3" fill="#16A34A"/>'
        '<ellipse cx="44" cy="84" rx="12" ry="6" transform="rotate(-25 44 84)" fill="#22C55E"/>'
        '<ellipse cx="76" cy="80" rx="12" ry="6" transform="rotate(25 76 80)" fill="#22C55E"/>'
        '<circle cx="60" cy="30" r="13" fill="#F472B6"/><circle cx="77" cy="42" r="13" fill="#F472B6"/>'
        '<circle cx="70" cy="60" r="13" fill="#F472B6"/><circle cx="50" cy="60" r="13" fill="#F472B6"/><circle cx="43" cy="42" r="13" fill="#F472B6"/>'
        '<circle cx="60" cy="47" r="12" fill="#FACC15"/>'),
    "robot": ("#F1F5F9",
        '<line x1="60" y1="16" x2="60" y2="28" stroke="#475569" stroke-width="4"/><circle cx="60" cy="14" r="5" fill="#EF4444"/>'
        '<rect x="32" y="28" width="56" height="38" rx="10" fill="#94A3B8" stroke="#334155" stroke-width="2.5"/>'
        '<circle cx="48" cy="46" r="6" fill="#38BDF8"/><circle cx="72" cy="46" r="6" fill="#38BDF8"/>'
        '<rect x="46" y="56" width="28" height="4" rx="2" fill="#1E293B"/>'
        '<rect x="36" y="70" width="48" height="28" rx="8" fill="#64748B" stroke="#334155" stroke-width="2.5"/>'
        '<rect x="48" y="78" width="24" height="12" rx="3" fill="#FACC15"/>'),

    # 10. 特質與顏色 (4) - rich paint splash / palette swatch without text!
    "red": ("#FEF2F2",
        '<path d="M60 20c22 0 38 14 36 36-2 14-12 18-10 28 2 10-12 16-24 14-24-4-40-20-38-42 2-20 16-36 36-36z" fill="#EF4444" stroke="#B91C1C" stroke-width="3"/>'
        '<circle cx="46" cy="44" r="8" fill="#FCA5A5" opacity="0.65"/><circle cx="94" cy="84" r="7" fill="#EF4444"/>'),
    "blue": ("#EFF6FF",
        '<path d="M60 20c22 0 38 14 36 36-2 14-12 18-10 28 2 10-12 16-24 14-24-4-40-20-38-42 2-20 16-36 36-36z" fill="#3B82F6" stroke="#1D4ED8" stroke-width="3"/>'
        '<circle cx="46" cy="44" r="8" fill="#93C5FD" opacity="0.7"/><circle cx="94" cy="84" r="7" fill="#3B82F6"/>'),
    "green": ("#ECFDF5",
        '<path d="M60 20c22 0 38 14 36 36-2 14-12 18-10 28 2 10-12 16-24 14-24-4-40-20-38-42 2-20 16-36 36-36z" fill="#22C55E" stroke="#15803D" stroke-width="3"/>'
        '<circle cx="46" cy="44" r="8" fill="#86EFAC" opacity="0.7"/><circle cx="94" cy="84" r="7" fill="#22C55E"/>'),
    "yellow": ("#FEFCE8",
        '<path d="M60 20c22 0 38 14 36 36-2 14-12 18-10 28 2 10-12 16-24 14-24-4-40-20-38-42 2-20 16-36 36-36z" fill="#FACC15" stroke="#CA8A04" stroke-width="3"/>'
        '<circle cx="46" cy="44" r="8" fill="#FEF08A" opacity="0.8"/><circle cx="94" cy="84" r="7" fill="#FACC15"/>'),

    # 11. 時間與度量 (3)
    "clock": ("#EFF6FF",
        '<circle cx="60" cy="60" r="38" fill="#FFFFFF" stroke="#2563EB" stroke-width="6"/>'
        '<circle cx="60" cy="28" r="3" fill="#64748B"/><circle cx="92" cy="60" r="3" fill="#64748B"/><circle cx="60" cy="92" r="3" fill="#64748B"/><circle cx="28" cy="60" r="3" fill="#64748B"/>'
        '<line x1="60" y1="60" x2="60" y2="38" stroke="#1E293B" stroke-width="5" stroke-linecap="round"/>'
        '<line x1="60" y1="60" x2="78" y2="60" stroke="#EF4444" stroke-width="4" stroke-linecap="round"/>'
        '<circle cx="60" cy="60" r="4.5" fill="#1E293B"/>'),
    "calendar": ("#FEF2F2",
        '<rect x="20" y="28" width="80" height="72" rx="10" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2.5"/>'
        '<path d="M20 38a10 10 0 0 1 10-10h60a10 10 0 0 1 10 10v12H20z" fill="#EF4444"/>'
        '<rect x="36" y="18" width="8" height="18" rx="4" fill="#334155"/><rect x="76" y="18" width="8" height="18" rx="4" fill="#334155"/>'
        '<g fill="#94A3B8"><rect x="32" y="60" width="12" height="10" rx="2"/><rect x="54" y="60" width="12" height="10" rx="2"/><rect x="76" y="60" width="12" height="10" rx="2"/>'
        '<rect x="32" y="78" width="12" height="10" rx="2"/><rect x="54" y="78" width="12" height="10" rx="2" fill="#EF4444"/><rect x="76" y="78" width="12" height="10" rx="2"/></g>'),
    "winter": ("#ECFEFF",
        '<g stroke="#0284C7" stroke-width="5" stroke-linecap="round">'
        '<line x1="60" y1="18" x2="60" y2="102"/><line x1="24" y1="39" x2="96" y2="81"/><line x1="96" y1="39" x2="24" y2="81"/>'
        '<path d="M52 28l8 8 8-8M52 92l8-8 8 8M30 46l10-2-2-10M90 74l-10 2 2 10M90 46l-10-2 2-10M30 74l10 2-2 10" fill="none" stroke-width="3.5"/>'
        '</g><circle cx="60" cy="60" r="8" fill="#BAE6FD" stroke="#0284C7" stroke-width="3"/>'),
}

assert len(JH_SVGS) == 50, f"Expected 50, got {len(JH_SVGS)}"
total = 0
for name, (bg, body) in JH_SVGS.items():
    svg = wrap_svg(bg, body)
    p = OUT_DIR / f"{name}.svg"
    p.write_text(svg, encoding="utf-8")
    total += p.stat().st_size
print(f"Generated {len(JH_SVGS)} JH SVGs! Total size: {total/1024:.1f} KB (avg {total/len(JH_SVGS):.0f} B)")
