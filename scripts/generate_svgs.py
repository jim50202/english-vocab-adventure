#!/usr/bin/env python3
"""
Generate 28 cohesive flat-warm storybook-style vector SVG illustrations matching
the exact pastel-cream (#FDF5E6) aesthetic and warm outlines of the 12 AI images.
Zero text/letters inside any image so flashcards & quizzes have zero spoilers.
"""
import os

OUT_DIR = "/home/antigravity/junior-high-vocab/images"
os.makedirs(OUT_DIR, exist_ok=True)

WRAP = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="512" height="512">
  <defs>
    <radialGradient id="bg" cx="50%" cy="45%" r="65%">
      <stop offset="0%" stop-color="#FFFDF8"/>
      <stop offset="100%" stop-color="#FBEEDB"/>
    </radialGradient>
    <filter id="sh" x="-15%" y="-15%" width="130%" height="130%">
      <feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#8B613E" flood-opacity="0.16"/>
    </filter>
  </defs>
  <rect width="256" height="256" fill="url(#bg)"/>
  <ellipse cx="128" cy="212" rx="74" ry="12" fill="#E6D2B8" opacity="0.65"/>
  <g stroke="#5D3A24" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" filter="url(#sh)">
{body}
  </g>
</svg>
"""

SVGS = {
    "bus": """
    <rect x="34" y="80" width="188" height="96" rx="22" fill="#F8C63D"/>
    <path d="M40 132 H218" stroke="#E08E24" stroke-width="8" fill="none"/>
    <rect x="48" y="94" width="34" height="32" rx="7" fill="#BFE7F8"/>
    <rect x="90" y="94" width="34" height="32" rx="7" fill="#BFE7F8"/>
    <rect x="132" y="94" width="34" height="32" rx="7" fill="#BFE7F8"/>
    <rect x="174" y="94" width="36" height="44" rx="7" fill="#A6DCF4"/>
    <path d="M54 100 L64 100 M96 100 L106 100 M138 100 L148 100" stroke="#FFFFFF" stroke-width="3"/>
    <circle cx="208" cy="156" r="7" fill="#FFF2A6"/>
    <rect x="36" y="150" width="12" height="10" rx="3" fill="#E85A4F"/>
    <rect x="28" y="164" width="200" height="14" rx="6" fill="#E59A24"/>
    <circle cx="76" cy="180" r="21" fill="#4A4440"/>
    <circle cx="76" cy="180" r="10" fill="#DDD2C4"/>
    <circle cx="178" cy="180" r="21" fill="#4A4440"/>
    <circle cx="178" cy="180" r="10" fill="#DDD2C4"/>
    """,
    "train": """
    <path d="M26 192 H230" stroke="#9B775B" stroke-width="6"/>
    <path d="M44 192 L38 202 M76 192 L72 202 M108 192 L106 202 M140 192 L140 202 M172 192 L174 202 M204 192 L210 202" stroke="#9B775B" stroke-width="4"/>
    <circle cx="74" cy="58" r="10" fill="#E9ECEF" stroke="none"/>
    <circle cx="92" cy="48" r="14" fill="#E9ECEF" stroke="none"/>
    <circle cx="116" cy="44" r="11" fill="#E9ECEF" stroke="none"/>
    <rect x="64" y="68" width="20" height="30" rx="5" fill="#E86A58"/>
    <rect x="44" y="96" width="166" height="74" rx="18" fill="#4987B8"/>
    <path d="M44 140 H210" stroke="#F4C542" stroke-width="10" fill="none"/>
    <rect x="58" y="108" width="38" height="28" rx="7" fill="#CBEBFB"/>
    <rect x="108" y="108" width="36" height="28" rx="7" fill="#CBEBFB"/>
    <rect x="156" y="108" width="36" height="28" rx="7" fill="#CBEBFB"/>
    <path d="M34 156 L48 134 L48 170 Z" fill="#E86A58"/>
    <circle cx="80" cy="176" r="18" fill="#4A4440"/>
    <circle cx="80" cy="176" r="8" fill="#E6B84C"/>
    <circle cx="132" cy="176" r="18" fill="#4A4440"/>
    <circle cx="132" cy="176" r="8" fill="#E6B84C"/>
    <circle cx="182" cy="176" r="18" fill="#4A4440"/>
    <circle cx="182" cy="176" r="8" fill="#E6B84C"/>
    """,
    "car": """
    <path d="M58 130 L82 88 Q90 78 106 78 H152 Q168 78 178 90 L200 130 Z" fill="#E86352"/>
    <path d="M84 126 L98 92 H124 V126 Z" fill="#BEE9FA"/>
    <path d="M134 92 H160 L176 126 H134 Z" fill="#BEE9FA"/>
    <rect x="34" y="124" width="188" height="52" rx="22" fill="#E86352"/>
    <path d="M44 150 H212" stroke="#D14B3C" stroke-width="5" fill="none"/>
    <circle cx="208" cy="144" r="9" fill="#FFF199"/>
    <rect x="36" y="140" width="12" height="10" rx="4" fill="#FFA94D"/>
    <circle cx="78" cy="176" r="22" fill="#4A4440"/>
    <circle cx="78" cy="176" r="10" fill="#EDE4D8"/>
    <circle cx="178" cy="176" r="22" fill="#4A4440"/>
    <circle cx="178" cy="176" r="10" fill="#EDE4D8"/>
    """,
    "truck": """
    <rect x="34" y="76" width="118" height="94" rx="12" fill="#F2E4CE"/>
    <rect x="44" y="88" width="98" height="70" rx="6" fill="#52A49A" stroke="none"/>
    <path d="M152 96 H194 Q206 96 212 110 L222 138 V170 H152 Z" fill="#E88D48"/>
    <path d="M162 108 H194 L204 134 H162 Z" fill="#BEE9FA"/>
    <circle cx="212" cy="152" r="7" fill="#FFF2A6"/>
    <rect x="30" y="164" width="196" height="12" rx="5" fill="#7D6B5E"/>
    <circle cx="72" cy="180" r="21" fill="#4A4440"/>
    <circle cx="72" cy="180" r="9" fill="#E5DCD0"/>
    <circle cx="186" cy="180" r="21" fill="#4A4440"/>
    <circle cx="186" cy="180" r="9" fill="#E5DCD0"/>
    """,
    "restaurant": """
    <rect x="42" y="96" width="172" height="106" rx="10" fill="#F7DFC2"/>
    <path d="M32 98 L48 64 H208 L224 98 Z" fill="#E66454"/>
    <path d="M56 98 Q68 112 80 98 Q92 112 104 98 Q116 112 128 98 Q140 112 152 98 Q164 112 176 98 Q188 112 200 98 Q212 112 224 98" fill="#FFF3E0"/>
    <rect x="58" y="124" width="52" height="44" rx="8" fill="#BEE9FA"/>
    <rect x="148" y="124" width="50" height="78" rx="8" fill="#B5754A"/>
    <circle cx="186" cy="166" r="4" fill="#F8D264"/>
    <circle cx="128" cy="52" r="22" fill="#FFF6E5"/>
    <path d="M120 42 V62 M116 42 V50 M124 42 V50 M136 42 V62 M136 42 C142 42 142 52 136 52" stroke="#5D3A24" stroke-width="3" fill="none"/>
    """,
    "park": """
    <ellipse cx="128" cy="196" rx="98" ry="20" fill="#92C96B"/>
    <rect x="64" y="120" width="16" height="68" rx="5" fill="#9D6A43"/>
    <circle cx="72" cy="96" r="34" fill="#6BB35A"/>
    <circle cx="52" cy="110" r="22" fill="#7CC468"/>
    <circle cx="92" cy="108" r="22" fill="#5EA34F"/>
    <rect x="116" y="152" width="76" height="12" rx="4" fill="#D58A4B"/>
    <rect x="116" y="168" width="76" height="12" rx="4" fill="#C4783A"/>
    <path d="M126 180 V196 M182 180 V196" stroke="#6D452C" stroke-width="5"/>
    <circle cx="192" cy="68" r="18" fill="#F9C74F"/>
    <circle cx="48" cy="192" r="6" fill="#F27D72"/>
    <circle cx="106" cy="198" r="6" fill="#F9C74F"/>
    <circle cx="204" cy="192" r="6" fill="#F27D72"/>
    """,
    "house": """
    <rect x="156" y="56" width="24" height="44" rx="4" fill="#D97B59"/>
    <rect x="52" y="114" width="152" height="90" rx="10" fill="#F9E1BE"/>
    <polygon points="34,122 128,48 222,122" fill="#E36552"/>
    <rect x="108" y="142" width="40" height="62" rx="10" fill="#A66A43"/>
    <circle cx="138" cy="174" r="4" fill="#F8D264"/>
    <rect x="66" y="136" width="28" height="28" rx="6" fill="#BEE9FA"/>
    <rect x="162" y="136" width="28" height="28" rx="6" fill="#BEE9FA"/>
    <path d="M80 136 V164 M66 150 H94 M176 136 V164 M162 150 H190" stroke="#5D3A24" stroke-width="3"/>
    """,
    "garden": """
    <ellipse cx="128" cy="196" rx="94" ry="18" fill="#89C366"/>
    <rect x="38" y="136" width="18" height="58" rx="4" fill="#F7EAD6"/>
    <rect x="66" y="136" width="18" height="58" rx="4" fill="#F7EAD6"/>
    <rect x="172" y="136" width="18" height="58" rx="4" fill="#F7EAD6"/>
    <rect x="200" y="136" width="18" height="58" rx="4" fill="#F7EAD6"/>
    <path d="M34 156 H222 M34 176 H222" stroke="#E2C7A4" stroke-width="8"/>
    <path d="M98 188 V124 M128 188 V102 M158 188 V130" stroke="#4D8F44" stroke-width="5"/>
    <circle cx="98" cy="112" r="16" fill="#F47C7C"/>
    <circle cx="98" cy="112" r="6" fill="#FBD35B"/>
    <circle cx="128" cy="88" r="20" fill="#F9B84A"/>
    <circle cx="128" cy="88" r="8" fill="#9E572C"/>
    <circle cx="158" cy="118" r="16" fill="#A682E8"/>
    <circle cx="158" cy="118" r="6" fill="#FBD35B"/>
    """,
    "shirt": """
    <path d="M92 54 L60 72 L36 112 L68 128 L78 108 V200 H178 V108 L188 128 L220 112 L196 72 L164 54 L148 76 Q128 88 108 76 Z" fill="#5DA3D6"/>
    <path d="M92 54 L112 90 L128 74 L144 90 L164 54" fill="#EBF6FC"/>
    <path d="M128 76 V200" stroke="#457FA8" stroke-width="3"/>
    <circle cx="128" cy="108" r="4" fill="#FFFDF8"/>
    <circle cx="128" cy="134" r="4" fill="#FFFDF8"/>
    <circle cx="128" cy="160" r="4" fill="#FFFDF8"/>
    <rect x="144" y="114" width="22" height="24" rx="4" fill="#4C91C4"/>
    """,
    "kitchen": """
    <rect x="38" y="118" width="180" height="84" rx="10" fill="#E8B987"/>
    <rect x="34" y="110" width="188" height="16" rx="6" fill="#F8EDE0"/>
    <rect x="52" y="138" width="66" height="48" rx="8" fill="#5D534B"/>
    <rect x="62" y="148" width="46" height="28" rx="4" fill="#F4A261"/>
    <circle cx="62" cy="130" r="4" fill="#FFF6E5"/>
    <circle cx="78" cy="130" r="4" fill="#FFF6E5"/>
    <circle cx="94" cy="130" r="4" fill="#FFF6E5"/>
    <rect x="132" y="136" width="72" height="26" rx="5" fill="#F4DFC4"/>
    <rect x="132" y="168" width="72" height="26" rx="5" fill="#F4DFC4"/>
    <rect x="56" y="76" width="54" height="34" rx="8" fill="#E36552"/>
    <path d="M50 76 H116" stroke="#5D3A24" stroke-width="5"/>
    <path d="M76 62 Q82 52 76 44 M92 62 Q98 52 92 44" stroke="#B8A99A" stroke-width="3" fill="none"/>
    <rect x="142" y="54" width="60" height="36" rx="6" fill="#BEE9FA"/>
    """,
    "computer": """
    <rect x="44" y="56" width="168" height="110" rx="14" fill="#525B6B"/>
    <rect x="56" y="68" width="144" height="84" rx="6" fill="#8ED3F4"/>
    <path d="M72 90 H134 M72 106 H166 M72 122 H120" stroke="#FFFFFF" stroke-width="6"/>
    <circle cx="172" cy="96" r="10" fill="#F8C63D" stroke="none"/>
    <rect x="112" y="166" width="32" height="22" fill="#8D96A5"/>
    <rect x="86" y="186" width="84" height="12" rx="6" fill="#6D7685"/>
    <rect x="52" y="200" width="124" height="12" rx="5" fill="#E5DDD2"/>
    <ellipse cx="198" cy="204" rx="12" ry="8" fill="#E5DDD2"/>
    """,
    "school": """
    <rect x="40" y="106" width="176" height="96" rx="8" fill="#F2B880"/>
    <rect x="86" y="78" width="84" height="124" rx="6" fill="#E88D67"/>
    <polygon points="74,82 128,42 182,82" fill="#C94E44"/>
    <circle cx="128" cy="108" r="16" fill="#FFFDF8"/>
    <path d="M128 100 V108 L135 112" stroke="#5D3A24" stroke-width="3" fill="none"/>
    <rect x="108" y="148" width="40" height="54" rx="8" fill="#8E5B3A"/>
    <rect x="52" y="126" width="24" height="26" rx="4" fill="#BEE9FA"/>
    <rect x="52" y="162" width="24" height="26" rx="4" fill="#BEE9FA"/>
    <rect x="180" y="126" width="24" height="26" rx="4" fill="#BEE9FA"/>
    <rect x="180" y="162" width="24" height="26" rx="4" fill="#BEE9FA"/>
    <path d="M128 42 V24" stroke="#5D3A24" stroke-width="4"/>
    <polygon points="128,24 156,31 128,38" fill="#F8C63D"/>
    """,
    "book": """
    <path d="M40 76 Q84 62 128 84 Q172 62 216 76 V186 Q172 172 128 192 Q84 172 40 186 Z" fill="#4F96C8"/>
    <path d="M48 70 Q88 58 128 78 V182 Q88 164 48 176 Z" fill="#FFFBF2"/>
    <path d="M208 70 Q168 58 128 78 V182 Q168 164 208 176 Z" fill="#FFF6E6"/>
    <path d="M64 96 Q90 90 112 100 M64 116 Q90 110 112 120 M64 136 Q90 130 112 140 M144 100 Q166 90 192 96 M144 120 Q166 110 192 116 M144 140 Q166 130 192 136" stroke="#B69F8A" stroke-width="4" fill="none"/>
    <polygon points="154,74 172,70 172,114 163,104 154,114" fill="#E86352"/>
    """,
    "teacher": """
    <rect x="34" y="48" width="188" height="106" rx="10" fill="#3C7D5C"/>
    <rect x="42" y="56" width="172" height="90" rx="6" fill="#468F6B" stroke="#C98E58" stroke-width="6"/>
    <path d="M58 84 H104 M58 104 H92" stroke="#F8F5EC" stroke-width="4"/>
    <circle cx="152" cy="104" r="28" fill="#FFD3B0"/>
    <path d="M124 100 Q126 70 152 70 Q178 70 180 100 Q164 88 152 88 Q140 88 124 100 Z" fill="#5D3A24"/>
    <circle cx="143" cy="105" r="5" fill="#FFFFFF"/><circle cx="161" cy="105" r="5" fill="#FFFFFF"/>
    <circle cx="143" cy="105" r="2" fill="#5D3A24"/><circle cx="161" cy="105" r="2" fill="#5D3A24"/>
    <path d="M148 105 H156" stroke="#5D3A24" stroke-width="2.5"/>
    <path d="M145 118 Q152 124 159 118" fill="none" stroke="#5D3A24" stroke-width="3"/>
    <path d="M112 198 C112 154 192 154 192 198 Z" fill="#E68A4A"/>
    <path d="M114 166 L80 124" stroke="#B07A48" stroke-width="5"/>
    """,
    "doctor": """
    <path d="M68 202 C68 142 188 142 188 202 Z" fill="#FFFFFF"/>
    <path d="M114 146 L128 176 L142 146" fill="#5BA8D4"/>
    <circle cx="128" cy="96" r="36" fill="#FFD5B3"/>
    <path d="M92 92 Q96 54 128 54 Q160 54 164 92 Q146 76 128 78 Q110 76 92 92 Z" fill="#533827"/>
    <circle cx="116" cy="98" r="3.5" fill="#5D3A24"/>
    <circle cx="140" cy="98" r="3.5" fill="#5D3A24"/>
    <path d="M120 112 Q128 120 136 112" fill="none"/>
    <path d="M100 148 C96 176 114 188 126 184" fill="none" stroke="#4A5568" stroke-width="5"/>
    <circle cx="128" cy="184" r="9" fill="#CBD5E0"/>
    <rect x="148" y="168" width="24" height="24" rx="5" fill="#E85A4F"/>
    <path d="M160 173 V187 M153 180 H167" stroke="#FFFFFF" stroke-width="4"/>
    """,
    "library": """
    <rect x="44" y="48" width="168" height="156" rx="12" fill="#B5754A"/>
    <rect x="54" y="60" width="148" height="42" rx="4" fill="#7D4C2D"/>
    <rect x="54" y="110" width="148" height="42" rx="4" fill="#7D4C2D"/>
    <rect x="54" y="160" width="148" height="36" rx="4" fill="#7D4C2D"/>
    <rect x="62" y="66" width="18" height="36" rx="3" fill="#E86352"/>
    <rect x="82" y="68" width="16" height="34" rx="3" fill="#5DA3D6"/>
    <rect x="100" y="64" width="20" height="38" rx="3" fill="#F4C542"/>
    <rect x="124" y="70" width="16" height="32" rx="3" fill="#6BB35A"/>
    <rect x="146" y="66" width="18" height="36" rx="3" fill="#9B7EDE"/>
    <rect x="64" y="116" width="20" height="36" rx="3" fill="#F4A261"/>
    <rect x="86" y="120" width="16" height="32" rx="3" fill="#6BB35A"/>
    <rect x="106" y="116" width="18" height="36" rx="3" fill="#E86352"/>
    <rect x="144" y="116" width="18" height="36" rx="3" fill="#5DA3D6"/>
    <rect x="166" y="118" width="18" height="34" rx="3" fill="#F4C542"/>
    <rect x="64" y="166" width="18" height="30" rx="3" fill="#9B7EDE"/>
    <rect x="84" y="164" width="20" height="32" rx="3" fill="#E86352"/>
    <rect x="110" y="168" width="20" height="28" rx="3" fill="#5DA3D6"/>
    <rect x="136" y="164" width="18" height="32" rx="3" fill="#6BB35A"/>
    """,
    "eye": """
    <path d="M28 128 Q128 48 228 128 Q128 208 28 128 Z" fill="#FFFFFF"/>
    <circle cx="128" cy="128" r="44" fill="#5C85B8"/>
    <circle cx="128" cy="128" r="22" fill="#2D2926"/>
    <circle cx="114" cy="112" r="10" fill="#FFFFFF" stroke="none"/>
    <circle cx="142" cy="138" r="5" fill="#FFFFFF" stroke="none"/>
    <path d="M58 84 L48 68 M92 66 L86 48 M128 60 V42 M164 66 L170 48 M198 84 L208 68" stroke="#5D3A24" stroke-width="5"/>
    """,
    "hand": """
    <path d="M88 198 V142 L62 118 Q54 110 62 100 Q70 92 80 100 L94 114 V64 Q94 52 106 52 Q118 52 118 64 V104 V50 Q118 38 130 38 Q142 38 142 50 V104 V56 Q142 44 154 44 Q166 44 166 56 V108 V74 Q166 62 178 62 Q190 62 190 74 V146 Q190 184 162 198 Z" fill="#FFD3AE"/>
    <path d="M108 148 Q132 138 156 154" fill="none" stroke="#D99B72" stroke-width="4"/>
    """,
    "heart": """
    <path d="M128 206 C128 206 42 150 42 94 C42 62 68 44 96 44 C114 44 124 56 128 68 C132 56 142 44 160 44 C188 44 214 62 214 94 C214 150 128 206 128 206 Z" fill="#EC5B56"/>
    <path d="M74 78 Q86 64 102 68" fill="none" stroke="#FFA8A4" stroke-width="8"/>
    <circle cx="70" cy="96" r="5" fill="#FFA8A4" stroke="none"/>
    """,
    "foot": """
    <path d="M106 54 H150 V126 Q152 146 184 154 Q212 162 206 184 Q198 202 152 200 H98 Q78 200 78 176 Q78 152 94 134 L106 116 Z" fill="#FFD3AE"/>
    <circle cx="192" cy="176" r="9" fill="#FFBE94"/>
    <path d="M102 68 H154" stroke="#5DA3D6" stroke-width="14"/>
    <path d="M102 82 H154" stroke="#FFFFFF" stroke-width="6"/>
    """,
    "piano": """
    <path d="M52 114 C52 56 124 44 148 76 C166 100 206 96 206 130 V168 H52 Z" fill="#3B3A42"/>
    <rect x="44" y="132" width="168" height="36" rx="6" fill="#FFFFFF"/>
    <path d="M68 132 V168 M92 132 V168 M116 132 V168 M140 132 V168 M164 132 V168 M188 132 V168" stroke="#5D3A24" stroke-width="3"/>
    <rect x="61" y="132" width="12" height="22" rx="2" fill="#3B3A42"/>
    <rect x="85" y="132" width="12" height="22" rx="2" fill="#3B3A42"/>
    <rect x="133" y="132" width="12" height="22" rx="2" fill="#3B3A42"/>
    <rect x="157" y="132" width="12" height="22" rx="2" fill="#3B3A42"/>
    <rect x="181" y="132" width="12" height="22" rx="2" fill="#3B3A42"/>
    <path d="M66 168 V202 M190 168 V202 M128 168 V196" stroke="#3B3A42" stroke-width="8"/>
    """,
    "soccer": """
    <circle cx="128" cy="126" r="76" fill="#FFFFFF"/>
    <polygon points="128,96 154,115 144,145 112,145 102,115" fill="#3A3A40"/>
    <polygon points="128,50 148,64 128,74 108,64" fill="#3A3A40"/>
    <polygon points="196,100 184,122 172,110 182,86" fill="#3A3A40"/>
    <polygon points="60,100 72,122 84,110 74,86" fill="#3A3A40"/>
    <polygon points="84,184 96,166 112,176 104,194" fill="#3A3A40"/>
    <polygon points="172,184 160,166 144,176 152,194" fill="#3A3A40"/>
    <path d="M128 74 V96 M154 115 L172 110 M102 115 L84 110 M112 145 L100 168 M144 145 L156 168" stroke="#3A3A40" stroke-width="4"/>
    """,
    "basketball": """
    <circle cx="128" cy="126" r="76" fill="#F07B32"/>
    <path d="M52 126 H204 M128 50 V202" stroke="#5D3A24" stroke-width="5" fill="none"/>
    <path d="M74 72 Q108 126 74 180 M182 72 Q148 126 182 180" stroke="#5D3A24" stroke-width="5" fill="none"/>
    <path d="M84 82 Q102 68 120 68" stroke="#FFA96B" stroke-width="7" fill="none"/>
    """,
    "movie": """
    <rect x="46" y="106" width="164" height="94" rx="12" fill="#414856"/>
    <path d="M46 106 L210 106 L204 72 L40 72 Z" fill="#E86352"/>
    <path d="M68 72 L56 106 M104 72 L92 106 M140 72 L128 106 M176 72 L164 106" stroke="#FFFDF8" stroke-width="10"/>
    <path d="M66 142 H190 M66 168 H150" stroke="#7E899D" stroke-width="6"/>
    <polygon points="118,128 118,176 156,152" fill="#F8C63D"/>
    """,
    "family": """
    <path d="M40 200 C40 152 102 152 102 200 Z" fill="#5DA3D6"/>
    <circle cx="71" cy="112" r="24" fill="#FFD3AE"/>
    <path d="M47 108 Q50 82 71 82 Q92 82 95 108 Q82 96 71 96 Q60 96 47 108 Z" fill="#5D3A24"/>
    <path d="M154 200 C154 152 216 152 216 200 Z" fill="#F08074"/>
    <circle cx="185" cy="112" r="24" fill="#FFD3AE"/>
    <path d="M160 116 Q160 80 185 80 Q210 80 210 116 Q198 96 185 98 Q172 96 160 116 Z" fill="#7D4C2D"/>
    <path d="M98 200 C98 164 158 164 158 200 Z" fill="#F8C63D"/>
    <circle cx="128" cy="136" r="20" fill="#FFD3AE"/>
    <path d="M108 134 Q112 112 128 112 Q144 112 148 134 Z" fill="#5D3A24"/>
    <circle cx="64" cy="114" r="2.5" fill="#5D3A24"/><circle cx="78" cy="114" r="2.5" fill="#5D3A24"/>
    <circle cx="178" cy="114" r="2.5" fill="#5D3A24"/><circle cx="192" cy="114" r="2.5" fill="#5D3A24"/>
    <circle cx="122" cy="138" r="2.5" fill="#5D3A24"/><circle cx="134" cy="138" r="2.5" fill="#5D3A24"/>
    <path d="M128 74 C128 74 114 64 114 54 C114 48 120 46 128 52 C136 46 142 48 142 54 C142 64 128 74 128 74 Z" fill="#EC5B56"/>
    """,
    "baby": """
    <ellipse cx="128" cy="166" rx="54" ry="38" fill="#A6DCF4"/>
    <path d="M84 152 Q128 176 172 152" fill="none" stroke="#6BB8DF" stroke-width="5"/>
    <circle cx="128" cy="106" r="44" fill="#FFD8B8"/>
    <path d="M124 62 Q132 48 140 58 Q134 66 128 64" fill="none" stroke="#6D452C" stroke-width="4"/>
    <circle cx="112" cy="104" r="4.5" fill="#5D3A24"/>
    <circle cx="144" cy="104" r="4.5" fill="#5D3A24"/>
    <circle cx="100" cy="116" r="7" fill="#FFA6A0" stroke="none" opacity="0.65"/>
    <circle cx="156" cy="116" r="7" fill="#FFA6A0" stroke="none" opacity="0.65"/>
    <circle cx="128" cy="124" r="10" fill="#F8C63D"/>
    <circle cx="128" cy="124" r="4" fill="#E86352"/>
    """,
    "king": """
    <path d="M72 202 C72 150 184 150 184 202 Z" fill="#C94545"/>
    <path d="M112 156 H144 V202 H112 Z" fill="#FFFDF8"/>
    <circle cx="128" cy="114" r="36" fill="#FFD3AE"/>
    <path d="M94 124 Q128 156 162 124 Q152 146 128 148 Q104 146 94 124 Z" fill="#E8DFD5"/>
    <circle cx="116" cy="110" r="3.5" fill="#5D3A24"/>
    <circle cx="140" cy="110" r="3.5" fill="#5D3A24"/>
    <polygon points="88,88 94,48 114,72 128,42 142,72 162,48 168,88" fill="#F8C63D"/>
    <circle cx="128" cy="70" r="6" fill="#E85A4F"/>
    <circle cx="104" cy="74" r="4.5" fill="#5DA3D6"/>
    <circle cx="152" cy="74" r="4.5" fill="#6BB35A"/>
    """,
    "farmer": """
    <path d="M72 202 C72 150 184 150 184 202 Z" fill="#5DA3D6"/>
    <path d="M96 156 H160 V202 H96 Z" fill="#3B6E9C"/>
    <circle cx="128" cy="114" r="34" fill="#FFD3AE"/>
    <circle cx="116" cy="114" r="3.5" fill="#5D3A24"/>
    <circle cx="140" cy="114" r="3.5" fill="#5D3A24"/>
    <path d="M118 128 Q128 136 138 128" fill="none"/>
    <ellipse cx="128" cy="86" rx="64" ry="14" fill="#F2C66D"/>
    <path d="M92 84 C94 52 162 52 164 84 Z" fill="#E5B04D"/>
    <path d="M94 78 H162" stroke="#E86352" stroke-width="7"/>
    <path d="M184 198 V94 M172 94 V116 M184 94 V116 M196 94 V116 M172 116 H196" fill="none" stroke="#8C6239" stroke-width="5"/>
    """,
}

for slug, body in SVGS.items():
    path = os.path.join(OUT_DIR, f"{slug}.svg")
    with open(path, "w", encoding="utf-8") as f:
        f.write(WRAP.format(body=body.strip()))
print(f"Generated {len(SVGS)} cohesive storybook SVG illustrations in {OUT_DIR}")
