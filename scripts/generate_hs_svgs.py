#!/usr/bin/env python3
"""
Generate 35 ultra-lightweight (~1.5-2.5 KB each), warm storybook flat-vector SVG
illustrations for imageable high-school vocabulary across EX1-EX5 (7 per level).
Zero text/letters in any image so quizzes have zero spoilers.
"""
import csv
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "images")
HS_CSV = os.path.join(ROOT, "database", "highschool_extra.csv")
os.makedirs(OUT_DIR, exist_ok=True)

WRAP = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="384" height="384">
  <defs>
    <radialGradient id="bg" cx="50%" cy="45%" r="68%">
      <stop offset="0%" stop-color="#FFFDF8"/>
      <stop offset="100%" stop-color="#FBEEDB"/>
    </radialGradient>
  </defs>
  <rect width="256" height="256" fill="url(#bg)"/>
  <ellipse cx="128" cy="214" rx="76" ry="11" fill="#E6D2B8" opacity="0.6"/>
  <g stroke="#5D3A24" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
{body}
  </g>
</svg>
"""

HS_SVGS = {
    # === EX1 ===
    "burden": """
    <circle cx="136" cy="96" r="52" fill="#8C837A"/>
    <path d="M106 72 Q128 60 156 76 M112 114 L142 106" stroke="#6B625A" stroke-width="4" fill="none"/>
    <circle cx="102" cy="146" r="18" fill="#FFD3AE"/>
    <path d="M90 166 Q106 164 114 198 H82 Z" fill="#5DA3D6"/>
    <path d="M100 174 L126 146 M88 172 L104 146" stroke="#5D3A24" stroke-width="6" fill="none"/>
    <path d="M68 124 L62 116 M74 134 L64 132" stroke="#38BDF8" stroke-width="3"/>
    """,
    "grain": """
    <path d="M96 206 Q116 140 132 54" fill="none" stroke="#B6802C" stroke-width="5"/>
    <path d="M132 206 Q142 150 164 78" fill="none" stroke="#B6802C" stroke-width="5"/>
    <ellipse cx="124" cy="70" rx="10" ry="18" transform="rotate(-24 124 70)" fill="#F4C542"/>
    <ellipse cx="140" cy="76" rx="10" ry="18" transform="rotate(24 140 76)" fill="#F4C542"/>
    <ellipse cx="118" cy="100" rx="10" ry="18" transform="rotate(-24 118 100)" fill="#F2B830"/>
    <ellipse cx="136" cy="106" rx="10" ry="18" transform="rotate(24 136 106)" fill="#F2B830"/>
    <ellipse cx="112" cy="130" rx="10" ry="18" transform="rotate(-24 112 130)" fill="#E5A524"/>
    <ellipse cx="130" cy="136" rx="10" ry="18" transform="rotate(24 130 136)" fill="#E5A524"/>
    <ellipse cx="158" cy="96" rx="9" ry="16" transform="rotate(-18 158 96)" fill="#F4C542"/>
    <ellipse cx="172" cy="106" rx="9" ry="16" transform="rotate(26 172 106)" fill="#F4C542"/>
    <ellipse cx="152" cy="126" rx="9" ry="16" transform="rotate(-18 152 126)" fill="#E5A524"/>
    <ellipse cx="166" cy="136" rx="9" ry="16" transform="rotate(26 166 136)" fill="#E5A524"/>
    """,
    "field": """
    <circle cx="192" cy="64" r="22" fill="#F9C74F"/>
    <path d="M26 140 Q128 104 230 140 V204 H26 Z" fill="#89C966"/>
    <path d="M26 162 Q128 134 230 162 V204 H26 Z" fill="#6BB35A"/>
    <path d="M62 204 L106 136 M128 204 V130 M194 204 L150 136" stroke="#4D8C40" stroke-width="4"/>
    <rect x="64" y="106" width="38" height="28" rx="4" fill="#E36552"/>
    <polygon points="58,108 83,86 108,108" fill="#B54236"/>
    """,
    "range": """
    <polygon points="24,196 86,88 148,196" fill="#6D9B7E"/>
    <polygon points="116,196 184,74 236,196" fill="#528267"/>
    <polygon points="62,196 134,60 206,196" fill="#7AB38E"/>
    <polygon points="112,102 134,60 156,102 144,94 134,104 124,94" fill="#FFFFFF"/>
    <polygon points="168,104 184,74 200,104 190,98 184,106 178,98" fill="#FFFFFF"/>
    <ellipse cx="64" cy="64" rx="22" ry="12" fill="#FFFFFF"/>
    """,
    "electrical": """
    <rect x="78" y="114" width="60" height="58" rx="14" fill="#4A5568"/>
    <rect x="92" y="84" width="10" height="30" rx="3" fill="#CBD5E0"/>
    <rect x="114" y="84" width="10" height="30" rx="3" fill="#CBD5E0"/>
    <path d="M108 172 V192 Q108 204 124 204 H164" fill="none" stroke="#4A5568" stroke-width="8"/>
    <polygon points="172,48 142,118 168,118 152,184 206,102 178,102" fill="#FACC15"/>
    """,
    "protective": """
    <path d="M62 124 C62 66 194 66 194 124 Z" fill="#F8C63D"/>
    <rect x="50" y="116" width="156" height="18" rx="8" fill="#E5A21B"/>
    <rect x="114" y="68" width="28" height="48" rx="8" fill="#FCE08B"/>
    <rect x="64" y="150" width="56" height="42" rx="14" fill="#9EDDF9"/>
    <rect x="136" y="150" width="56" height="42" rx="14" fill="#9EDDF9"/>
    <path d="M120 168 H136" stroke="#5D3A24" stroke-width="6"/>
    """,
    "delay": """
    <circle cx="116" cy="136" r="64" fill="#FFFFFF"/>
    <circle cx="116" cy="136" r="54" fill="#FFF8EA" stroke="#E2C8A5" stroke-width="3"/>
    <path d="M116 94 V136 L146 152" fill="none" stroke="#E85A4F" stroke-width="6"/>
    <circle cx="116" cy="136" r="6" fill="#5D3A24"/>
    <circle cx="188" cy="84" r="24" fill="#F9A826"/>
    <path d="M188 70 V88" stroke="#FFFFFF" stroke-width="5"/>
    <circle cx="188" cy="96" r="3" fill="#FFFFFF" stroke="none"/>
    """,

    # === EX2 ===
    "harbor": """
    <path d="M24 166 Q64 156 104 166 T184 166 T232 166 V206 H24 Z" fill="#56AEE0"/>
    <rect x="166" y="80" width="32" height="86" rx="4" fill="#FFFDF8"/>
    <rect x="166" y="102" width="32" height="16" fill="#E85A4F"/>
    <rect x="166" y="134" width="32" height="16" fill="#E85A4F"/>
    <polygon points="160,80 182,54 204,80" fill="#E85A4F"/>
    <circle cx="182" cy="70" r="7" fill="#FDE047"/>
    <path d="M44 162 H132 L118 186 H58 Z" fill="#D98348"/>
    <polygon points="88,158 88,98 124,148" fill="#FFF8EA"/>
    <polygon points="84,158 84,110 56,148" fill="#F9C74F"/>
    """,
    "clinic": """
    <rect x="46" y="82" width="164" height="120" rx="12" fill="#FFFDF8"/>
    <rect x="40" y="68" width="176" height="22" rx="8" fill="#6BB8DF"/>
    <rect x="108" y="140" width="40" height="62" rx="6" fill="#BEE9FA"/>
    <rect x="62" y="142" width="30" height="32" rx="5" fill="#BEE9FA"/>
    <rect x="164" y="142" width="30" height="32" rx="5" fill="#BEE9FA"/>
    <circle cx="128" cy="108" r="24" fill="#FDECEB"/>
    <path d="M128 96 V120 M116 108 H140" stroke="#E85A4F" stroke-width="8"/>
    """,
    "award": """
    <path d="M76 62 H180 V110 C180 144 156 164 128 164 C100 164 76 144 76 110 Z" fill="#F8C63D"/>
    <path d="M76 76 H52 C52 112 66 124 80 124 M180 76 H204 C204 112 190 124 176 124" fill="none" stroke="#E5A21B" stroke-width="8"/>
    <rect x="114" y="164" width="28" height="22" fill="#E5A21B"/>
    <rect x="88" y="186" width="80" height="18" rx="6" fill="#A66A43"/>
    <polygon points="128,82 135,98 152,98 138,108 143,124 128,114 113,124 118,108 104,98 121,98" fill="#FFFDF8"/>
    """,
    "float": """
    <path d="M24 156 Q64 142 104 156 T184 156 T232 156 V206 H24 Z" fill="#5BB5E6"/>
    <ellipse cx="128" cy="150" rx="58" ry="22" fill="#E86352"/>
    <ellipse cx="128" cy="150" rx="28" ry="9" fill="#5BB5E6"/>
    <path d="M88 134 L96 164 M168 134 L160 164" stroke="#FFFDF8" stroke-width="8"/>
    <circle cx="128" cy="112" r="24" fill="#F8C63D"/>
    <circle cx="144" cy="108" r="14" fill="#F8C63D"/>
    <polygon points="156,106 170,110 156,114" fill="#F27922"/>
    <circle cx="146" cy="104" r="2.5" fill="#5D3A24"/>
    """,
    "scatter": """
    <path d="M36 94 Q88 78 132 94 M48 130 Q106 116 156 132" fill="none" stroke="#8BC4E0" stroke-width="5"/>
    <ellipse cx="98" cy="70" rx="18" ry="10" transform="rotate(-28 98 70)" fill="#E87A3E"/>
    <ellipse cx="174" cy="76" rx="18" ry="10" transform="rotate(24 174 76)" fill="#F4B936"/>
    <ellipse cx="146" cy="118" rx="18" ry="10" transform="rotate(-14 146 118)" fill="#E35D4F"/>
    <ellipse cx="204" cy="132" rx="18" ry="10" transform="rotate(34 204 132)" fill="#E87A3E"/>
    <ellipse cx="86" cy="166" rx="18" ry="10" transform="rotate(18 86 166)" fill="#F4B936"/>
    <ellipse cx="164" cy="178" rx="18" ry="10" transform="rotate(-32 164 178)" fill="#7AB35A"/>
    """,
    "audience": """
    <rect x="34" y="48" width="188" height="44" rx="10" fill="#465266"/>
    <polygon points="128,56 133,68 146,68 136,76 140,88 128,80 116,88 120,76 110,68 123,68" fill="#F8C63D"/>
    <circle cx="72" cy="128" r="18" fill="#FFD3AE"/><path d="M48 170 C48 146 96 146 96 170 Z" fill="#5DA3D6"/>
    <circle cx="128" cy="124" r="18" fill="#FFD3AE"/><path d="M104 166 C104 142 152 142 152 166 Z" fill="#E86352"/>
    <circle cx="184" cy="128" r="18" fill="#FFD3AE"/><path d="M160 170 C160 146 208 146 208 170 Z" fill="#6BB35A"/>
    <circle cx="100" cy="164" r="18" fill="#FFD3AE"/><path d="M74 204 C74 180 126 180 126 204 Z" fill="#F4A261"/>
    <circle cx="156" cy="164" r="18" fill="#FFD3AE"/><path d="M130 204 C130 180 182 180 182 204 Z" fill="#9B7EDE"/>
    """,
    "mend": """
    <rect x="44" y="68" width="168" height="124" rx="16" fill="#5DA3D6"/>
    <rect x="86" y="96" width="84" height="68" rx="10" fill="#F4C542"/>
    <path d="M86 110 H74 M86 130 H74 M86 150 H74 M170 110 H182 M170 130 H182 M170 150 H182 M106 96 V84 M128 96 V84 M150 96 V84 M106 164 V176 M128 164 V176 M150 164 V176" stroke="#FFFDF8" stroke-width="4"/>
    <path d="M166 56 L208 98" stroke="#CBD5E0" stroke-width="6"/>
    <path d="M202 92 Q226 124 190 148" fill="none" stroke="#E85A4F" stroke-width="4"/>
    """,

    # === EX3 ===
    "fragile": """
    <path d="M84 56 H172 L162 118 C158 144 98 144 94 118 Z" fill="#D4F0FC"/>
    <path d="M128 140 V192 M96 196 H160" stroke="#5D3A24" stroke-width="6"/>
    <path d="M126 58 L114 86 L134 102 L120 128" fill="none" stroke="#E85A4F" stroke-width="4"/>
    <polygon points="178,66 194,76 184,88" fill="#D4F0FC"/>
    """,
    "rescue": """
    <circle cx="128" cy="126" r="70" fill="#E85A4F"/>
    <circle cx="128" cy="126" r="36" fill="#FDF5E6"/>
    <path d="M98 64 L112 94 M158 64 L144 94 M98 188 L112 158 M158 188 L144 158" stroke="#FFFDF8" stroke-width="14"/>
    <path d="M62 126 H92 M164 126 H194" stroke="#FFFDF8" stroke-width="14"/>
    """,
    "graceful": """
    <path d="M28 176 Q128 164 228 176 V206 H28 Z" fill="#6BB8DF"/>
    <path d="M68 166 C68 128 156 126 174 152 C182 164 164 176 124 176 C84 176 68 172 68 166 Z" fill="#FFFFFF"/>
    <path d="M156 146 C174 112 140 70 162 60 C176 54 186 68 178 78" fill="none" stroke="#FFFFFF" stroke-width="14"/>
    <path d="M156 146 C174 112 140 70 162 60 C176 54 186 68 178 78" fill="none" stroke="#5D3A24" stroke-width="4"/>
    <polygon points="180,68 196,74 180,78" fill="#F27922"/>
    """,
    "circulate": """
    <path d="M68 106 A64 64 0 0 1 186 96" fill="none" stroke="#2BB673" stroke-width="12"/>
    <polygon points="194,104 196,76 170,92" fill="#2BB673"/>
    <path d="M188 150 A64 64 0 0 1 70 160" fill="none" stroke="#2F80ED" stroke-width="12"/>
    <polygon points="62,152 60,180 86,164" fill="#2F80ED"/>
    <circle cx="128" cy="128" r="22" fill="#A6DCF4"/>
    """,
    "clumsy": """
    <path d="M98 184 Q128 170 160 186 Q132 198 98 184 Z" fill="#F8C63D"/>
    <circle cx="136" cy="76" r="22" fill="#FFD3AE"/>
    <path d="M126 100 L106 144 L148 154 L162 114 Z" fill="#E86352"/>
    <path d="M106 144 L76 168 M148 154 L178 134 M118 108 L82 96 M156 112 L190 94" stroke="#5D3A24" stroke-width="7"/>
    <path d="M74 68 L84 78 M178 54 L188 64" stroke="#F27922" stroke-width="4"/>
    """,
    "abandon": """
    <polygon points="34,196 110,76 186,196" fill="#7D98B3"/>
    <polygon points="88,110 110,76 132,110" fill="#FFFFFF"/>
    <rect x="164" y="138" width="10" height="60" fill="#8C6239"/>
    <polygon points="150,144 206,144 196,164 150,164" fill="#E85A4F"/>
    <path d="M188 154 H164 L172 148 M164 154 L172 160" fill="none" stroke="#FFFFFF" stroke-width="3"/>
    <circle cx="62" cy="70" r="5" fill="#FFFFFF" stroke="none"/>
    <circle cx="164" cy="64" r="5" fill="#FFFFFF" stroke="none"/>
    <circle cx="204" cy="96" r="5" fill="#FFFFFF" stroke="none"/>
    """,
    "bargain": """
    <path d="M58 118 L124 52 H198 V126 L132 192 Z" fill="#E86352"/>
    <circle cx="170" cy="80" r="10" fill="#FDF5E6"/>
    <path d="M178 72 Q204 46 218 68" fill="none" stroke="#8C6239" stroke-width="4"/>
    <circle cx="116" cy="112" r="10" fill="#FDE047"/>
    <circle cx="144" cy="140" r="10" fill="#FDE047"/>
    <path d="M108 148 L152 104" stroke="#FFFDF8" stroke-width="7"/>
    """,

    # === EX4 ===
    "reservoir": """
    <polygon points="24,160 76,66 134,160" fill="#6BB35A"/>
    <polygon points="130,160 186,62 234,160" fill="#5A9E4B"/>
    <path d="M44 134 H212 L196 196 H60 Z" fill="#56AEE0"/>
    <polygon points="62,134 194,134 206,174 50,174" fill="#CBD5E0"/>
    <path d="M98 146 V196 M128 146 V196 M158 146 V196" stroke="#8FD5F7" stroke-width="8"/>
    """,
    "debris": """
    <polygon points="48,186 84,142 126,188" fill="#9E9489"/>
    <polygon points="116,192 158,154 206,192" fill="#82786E"/>
    <rect x="78" y="132" width="76" height="16" rx="4" transform="rotate(-18 116 140)" fill="#B5754A"/>
    <rect x="134" y="156" width="54" height="18" rx="4" transform="rotate(20 160 164)" fill="#D97B59"/>
    <polygon points="64,120 78,106 90,122" fill="#B6ADA4"/>
    <polygon points="168,118 184,108 190,128" fill="#B6ADA4"/>
    """,
    "shatter": """
    <polygon points="56,74 114,92 86,138" fill="#A6E1FA"/>
    <polygon points="132,54 188,82 138,116" fill="#C4ECFD"/>
    <polygon points="116,124 166,136 138,194" fill="#8ED3F4"/>
    <polygon points="56,154 102,148 84,196" fill="#C4ECFD"/>
    <polygon points="178,128 214,158 176,186" fill="#A6E1FA"/>
    <path d="M116 110 L132 122 M128 106 L112 124" stroke="#E85A4F" stroke-width="4"/>
    """,
    "sparkle": """
    <polygon points="128,46 146,106 206,124 146,142 128,202 110,142 50,124 110,106" fill="#FDE047"/>
    <polygon points="128,74 138,114 178,124 138,134 128,174 118,134 78,124 118,114" fill="#FFFDF8" stroke="none"/>
    <polygon points="68,66 74,80 88,86 74,92 68,106 62,92 48,86 62,80" fill="#7DD3FC"/>
    <polygon points="190,156 196,170 210,176 196,182 190,196 184,182 170,176 184,170" fill="#F9A826"/>
    """,
    "emission": """
    <rect x="64" y="120" width="38" height="82" rx="4" fill="#8C7B70"/>
    <rect x="116" y="142" width="84" height="60" rx="6" fill="#B59F8E"/>
    <polygon points="116,142 144,122 144,142 172,122 172,142 200,122 200,142" fill="#9E8979"/>
    <circle cx="88" cy="96" r="18" fill="#94A3B8"/>
    <circle cx="116" cy="76" r="24" fill="#CBD5E1"/>
    <circle cx="156" cy="64" r="28" fill="#94A3B8"/>
    <circle cx="192" cy="54" r="20" fill="#CBD5E1"/>
    """,
    "exotic": """
    <path d="M128 202 V128" stroke="#4D8C40" stroke-width="6"/>
    <ellipse cx="98" cy="182" rx="28" ry="11" transform="rotate(-24 98 182)" fill="#6BB35A"/>
    <ellipse cx="158" cy="182" rx="28" ry="11" transform="rotate(24 158 182)" fill="#6BB35A"/>
    <ellipse cx="128" cy="78" rx="22" ry="30" fill="#D946EF"/>
    <ellipse cx="86" cy="112" rx="30" ry="20" transform="rotate(-14 86 112)" fill="#EC4899"/>
    <ellipse cx="170" cy="112" rx="30" ry="20" transform="rotate(14 170 112)" fill="#EC4899"/>
    <ellipse cx="104" cy="144" rx="20" ry="24" transform="rotate(18 104 144)" fill="#A855F7"/>
    <ellipse cx="152" cy="144" rx="20" ry="24" transform="rotate(-18 152 144)" fill="#A855F7"/>
    <circle cx="128" cy="116" r="15" fill="#FDE047"/>
    """,
    "array": """
    <rect x="46" y="58" width="44" height="44" rx="10" fill="#E86352"/>
    <rect x="106" y="58" width="44" height="44" rx="10" fill="#F8C63D"/>
    <rect x="166" y="58" width="44" height="44" rx="10" fill="#2BB673"/>
    <rect x="46" y="114" width="44" height="44" rx="10" fill="#2F80ED"/>
    <rect x="106" y="114" width="44" height="44" rx="10" fill="#9B7EDE"/>
    <rect x="166" y="114" width="44" height="44" rx="10" fill="#F27922"/>
    <rect x="46" y="170" width="44" height="32" rx="8" fill="#52A49A"/>
    <rect x="106" y="170" width="44" height="32" rx="8" fill="#EC4899"/>
    <rect x="166" y="170" width="44" height="32" rx="8" fill="#6BB35A"/>
    """,

    # === EX5 ===
    "peninsula": """
    <rect x="28" y="64" width="200" height="136" rx="20" fill="#56AEE0"/>
    <path d="M28 64 H104 C138 64 140 108 184 114 C210 118 210 156 172 162 C134 168 118 144 88 152 C60 160 54 198 28 200 Z" fill="#7AC466"/>
    <path d="M180 124 C194 128 194 148 176 150" fill="none" stroke="#F6D58E" stroke-width="6"/>
    <circle cx="80" cy="108" r="14" fill="#509443"/>
    <circle cx="144" cy="134" r="10" fill="#509443"/>
    """,
    "courtyard": """
    <rect x="34" y="96" width="188" height="106" rx="10" fill="#F2DEC2"/>
    <rect x="34" y="96" width="42" height="106" fill="#D98A5C"/>
    <rect x="180" y="96" width="42" height="106" fill="#D98A5C"/>
    <ellipse cx="128" cy="176" rx="44" ry="16" fill="#92C96B"/>
    <rect x="122" y="128" width="12" height="44" fill="#8C6239"/>
    <circle cx="128" cy="102" r="32" fill="#5CA84F"/>
    <circle cx="106" cy="112" r="18" fill="#6BB35A"/>
    <circle cx="150" cy="112" r="18" fill="#6BB35A"/>
    """,
    "dwelling": """
    <path d="M42 130 C42 74 214 74 214 130 V198 H42 Z" fill="#C4B6A6"/>
    <path d="M34 130 L128 76 L222 130 Z" fill="#8C7B6B"/>
    <rect x="106" y="140" width="44" height="58" rx="18" fill="#7D5236"/>
    <rect x="58" y="144" width="30" height="28" rx="6" fill="#FFE8A3"/>
    <rect x="168" y="144" width="30" height="28" rx="6" fill="#FFE8A3"/>
    """,
    "fragrance": """
    <path d="M46 190 Q110 148 164 114" fill="none" stroke="#8C6239" stroke-width="6"/>
    <circle cx="96" cy="150" r="14" fill="#F8C63D"/>
    <circle cx="132" cy="134" r="16" fill="#FDE047"/>
    <circle cx="164" cy="112" r="14" fill="#F8C63D"/>
    <path d="M98 110 Q112 88 96 66 M136 98 Q154 74 136 52 M176 92 Q196 72 182 52" fill="none" stroke="#EC4899" stroke-width="4"/>
    """,
    "ornament": """
    <path d="M128 40 V74" stroke="#F4B936" stroke-width="5"/>
    <rect x="114" y="68" width="28" height="16" rx="4" fill="#F4B936"/>
    <circle cx="128" cy="142" r="60" fill="#E85A4F"/>
    <path d="M72 128 Q128 154 184 128 M76 164 Q128 190 180 164" fill="none" stroke="#FDE047" stroke-width="7"/>
    <circle cx="104" cy="114" r="8" fill="#FFFDF8" stroke="none" opacity="0.65"/>
    """,
    "catastrophe": """
    <polygon points="36,200 108,84 148,84 220,200" fill="#635550"/>
    <path d="M108 84 L120 124 L134 102 L146 138 L148 84 Z" fill="#F97316"/>
    <circle cx="116" cy="62" r="18" fill="#64748B"/>
    <circle cx="144" cy="52" r="22" fill="#475569"/>
    <circle cx="96" cy="48" r="14" fill="#94A3B8"/>
    <polygon points="184,54 166,94 182,94 170,128 206,82 188,82" fill="#FACC15"/>
    """,
    "surge": """
    <path d="M28 196 C46 106 108 58 172 68 C210 74 220 112 184 124 C156 132 146 106 168 100 C134 94 106 134 128 168 H228 V204 H28 Z" fill="#2F80ED"/>
    <path d="M54 174 Q94 108 162 84" fill="none" stroke="#BAE6FD" stroke-width="6"/>
    <circle cx="204" cy="86" r="6" fill="#E0F2FE"/>
    <circle cx="218" cy="108" r="5" fill="#E0F2FE"/>
    <circle cx="188" cy="64" r="5" fill="#E0F2FE"/>
    """,
}


def main():
    total_bytes = 0
    for word, body in HS_SVGS.items():
        fp = os.path.join(OUT_DIR, f"hs_{word}.svg")
        svg = WRAP.format(body=body.strip())
        with open(fp, "w", encoding="utf-8") as f:
            f.write(svg)
        total_bytes += os.path.getsize(fp)

    # Update database/highschool_extra.csv with image_file column
    with open(HS_CSV, encoding="utf-8-sig", newline="") as f:
        rows = list(csv.DictReader(f))

    fields = ["id", "ex_stage", "floor", "hs_level", "word", "pos", "zh", "image_file", "example_en", "example_zh", "collocation"]
    attached = 0
    for r in rows:
        w_low = r["word"].strip().lower()
        if w_low in HS_SVGS:
            r["image_file"] = f"images/hs_{w_low}.svg"
            attached += 1
        else:
            r["image_file"] = ""

    with open(HS_CSV, "w", encoding="utf-8-sig", newline="") as f:
        wr = csv.DictWriter(f, fieldnames=fields)
        wr.writeheader()
        wr.writerows(rows)

    print(f"Generated {len(HS_SVGS)} ultra-lightweight HS SVGs ({total_bytes//1024} KB total, avg {total_bytes//len(HS_SVGS)} B/file)")
    print(f"Attached {attached} images to {HS_CSV}")


if __name__ == "__main__":
    main()
