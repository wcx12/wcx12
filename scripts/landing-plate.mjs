// Original woodblock-style plate for the home page. The scene geometry is
// shared by all four benchmark views; weather and city views swap palette
// variables and fade in their own detail layers (see assets/editorial.css).

export function nightPlateSvg() {
  return `<svg class="plate-svg" viewBox="0 0 900 640" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="pl-sky-n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1431"/><stop offset=".52" stop-color="#1a2a5a"/><stop offset=".86" stop-color="#34478a"/><stop offset="1" stop-color="#465794"/></linearGradient>
    <linearGradient id="pl-sky-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a9bc6"/><stop offset=".5" stop-color="#9dd4d2"/><stop offset=".84" stop-color="#f6e3b6"/><stop offset="1" stop-color="#fbe9c6"/></linearGradient>
    <linearGradient id="pl-sky-r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f2e42"/><stop offset=".6" stop-color="#3a5066"/><stop offset="1" stop-color="#5e7687"/></linearGradient>
    <linearGradient id="pl-road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="pl-stop-a"/><stop offset="1" class="pl-stop-b"/></linearGradient>
    <linearGradient id="pl-city-1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0a37f"/><stop offset=".6" stop-color="#f6c99d"/><stop offset="1" stop-color="#fbe4c0"/></linearGradient>
    <linearGradient id="pl-city-2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9cbc6"/><stop offset=".65" stop-color="#dbe3cd"/><stop offset="1" stop-color="#f4eedb"/></linearGradient>
    <linearGradient id="pl-city-3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d2258"/><stop offset=".6" stop-color="#5a3f72"/><stop offset="1" stop-color="#d0603f"/></linearGradient>
    <radialGradient id="pl-glow"><stop offset="0" stop-color="#ffd88c" stop-opacity=".85"/><stop offset=".4" stop-color="#ffb352" stop-opacity=".32"/><stop offset="1" stop-color="#ffb352" stop-opacity="0"/></radialGradient>
    <radialGradient id="pl-sunglow" gradientUnits="userSpaceOnUse" cx="374" cy="167" r="250"><stop offset="0" stop-color="#fff5d4" stop-opacity=".95"/><stop offset=".3" stop-color="#ffd77e" stop-opacity=".55"/><stop offset=".68" stop-color="#ffc35e" stop-opacity=".16"/><stop offset="1" stop-color="#ffc35e" stop-opacity="0"/></radialGradient>
    <radialGradient id="pl-sunwash" gradientUnits="userSpaceOnUse" cx="374" cy="167" r="660"><stop offset="0" stop-color="#fff2c8" stop-opacity=".5"/><stop offset=".5" stop-color="#ffdc96" stop-opacity=".2"/><stop offset="1" stop-color="#ffdc96" stop-opacity="0"/></radialGradient>
    <pattern id="pl-dots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.25" fill="#f6ecd6"/></pattern>
    <pattern id="pl-grain" width="56" height="56" patternUnits="userSpaceOnUse"><circle cx="6" cy="9" r=".9" fill="#f6ecd6"/><circle cx="28" cy="4" r=".6" fill="#f6ecd6"/><circle cx="44" cy="18" r=".8" fill="#f6ecd6"/><circle cx="16" cy="32" r=".7" fill="#f6ecd6"/><circle cx="38" cy="40" r=".9" fill="#f6ecd6"/><circle cx="50" cy="50" r=".6" fill="#f6ecd6"/><path d="M4 46h10M30 22h8" stroke="#f6ecd6" stroke-width=".7"/></pattern>
    <pattern id="pl-vhatch" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M2 0V9" stroke="#05091a" stroke-width="1.3" opacity=".55"/></pattern>
    <clipPath id="pl-clip-r"><path d="M486 340 C500 392 610 470 720 640 L900 640 L900 0 L580 0 Z"/></clipPath>
    <clipPath id="pl-clip-l"><path d="M452 340 C438 400 330 470 150 640 L0 640 L0 0 L332 0 Z"/></clipPath>
    <g id="pl-leaf"><path d="M0 0 C4 -5 11 -6 18 0 C11 5 4 5 0 0 Z"/><path d="M2 0H15" fill="none" stroke="var(--plate-paper)" stroke-opacity=".28" stroke-width=".9"/></g>
    <g id="pl-bird"><path d="M0 0 C4 -7 9 -7 12 -1 C15 -7 20 -7 24 0 C19 -3.6 15 -3.4 12 0 C9 -3.4 5 -3.6 0 0 Z"/></g>
    <g id="pl-perch"><path d="M-6 0 C-6 -3 -3 -5 0 -5 C2 -8 6 -7 6 -3 C6 -1 4 0 2 0 Z M-4 -2 L-9 -4 L-8 -1 Z"/></g>
  </defs>

  <rect class="lyr n c" x="0" y="0" width="900" height="640" fill="url(#pl-sky-n)"/>
  <rect class="lyr s" x="0" y="0" width="900" height="640" fill="url(#pl-sky-s)"/>
  <rect class="lyr r" x="0" y="0" width="900" height="640" fill="url(#pl-sky-r)"/>
  <rect x="0" y="0" width="900" height="356" fill="url(#pl-dots)" opacity=".07"/>
  <g fill="none" stroke="var(--plate-paper)" stroke-linecap="round">
    <path d="M0 186 Q300 168 620 190 T900 176" stroke-width="1" opacity=".07"/>
    <path d="M250 214 Q430 202 640 218" stroke-width=".9" opacity=".06"/>
    <path d="M560 158 Q710 148 900 160" stroke-width=".9" opacity=".06"/>
  </g>

  <g class="lyr n" fill="#f6ecd6">
    <circle cx="64" cy="72" r="1.6"/><circle cx="128" cy="44" r="1.2"/><circle cx="186" cy="96" r="1.4"/><circle cx="242" cy="52" r="1.1"/>
    <circle cx="300" cy="86" r="1.6"/><circle cx="336" cy="40" r="1.1"/><circle cx="388" cy="112" r="1.3"/><circle cx="470" cy="64" r="1.5"/>
    <circle cx="612" cy="140" r="1.4"/><circle cx="648" cy="52" r="1.2"/><circle cx="708" cy="86" r="1.6"/><circle cx="762" cy="40" r="1.1"/>
    <circle cx="806" cy="120" r="1.4"/><circle cx="850" cy="66" r="1.2"/><circle cx="880" cy="150" r="1.5"/><circle cx="586" cy="86" r="1"/>
    <circle cx="150" cy="150" r="1"/><circle cx="276" cy="140" r="1.2"/><circle cx="456" cy="34" r="1"/><circle cx="680" cy="170" r="1"/>
    <path d="M566 44 v10 M561 49 h10 M756 170 v8 M752 174 h8 M134 124 v7 M130.5 127.5 h7" fill="none" stroke="#f6ecd6" stroke-width="1.2" stroke-linecap="round" opacity=".8"/>
  </g>

  <g class="lyr n">
    <circle cx="420" cy="140" r="96" fill="url(#pl-dots)" opacity=".2"/>
    <circle cx="420" cy="141" r="84" fill="url(#pl-glow)" opacity=".32"/>
    <path d="M448 108 C470 100 500 102 520 110 C496 112 470 114 448 108 Z" fill="#586cb0" opacity=".32"/>
    <circle cx="422" cy="144" r="55" fill="#7e2a1a"/>
    <circle cx="416" cy="138" r="54" fill="var(--plate-vermilion)"/>
    <path d="M370 158 A54 54 0 0 0 460 176" fill="none" stroke="#a83a1f" stroke-width="7" opacity=".55"/>
    <path d="M364 122 A54 54 0 0 1 446 98" fill="none" stroke="#f08a5c" stroke-width="3" opacity=".5"/>
    <path d="M382 114 h26 M396 152 h40 M384 170 h16 M406 128 h16" stroke="var(--plate-paper)" stroke-width="2.2" opacity=".42" stroke-linecap="round"/>
    <path d="M318 150 C350 144 390 150 430 146 C460 143 486 146 506 152 C470 154 448 156 420 156 C382 158 344 156 318 150 Z" fill="#586cb0" opacity=".32"/>
  </g>

  <g class="lyr s">
    <rect x="0" y="0" width="900" height="640" fill="url(#pl-sunwash)" opacity=".4"/>
    <circle cx="374" cy="167" r="180" fill="url(#pl-sunglow)" opacity=".9"/>
    <g fill="none" stroke="#ffd472" stroke-linecap="round" opacity=".85">
      <circle cx="374" cy="167" r="55" stroke-width="2" stroke-dasharray="4 10" opacity=".8"/>
      <path d="M374 99 V81 M374 236 V253 M306 167 H288 M442 167 H460 M326 118 L314 106 M422 216 L434 228 M326 216 L314 228 M422 118 L434 106" stroke-width="3"/>
      <path d="M346 110 L340 97 M402 110 L408 97 M311 141 L297 135 M311 193 L297 199 M437 141 L451 135 M437 193 L451 199" stroke-width="2" opacity=".75"/>
    </g>
    <circle cx="381" cy="173" r="43" fill="#c9562d" opacity=".7"/>
    <circle cx="375" cy="168" r="42" fill="#f6b044"/>
    <circle cx="372" cy="165" r="33" fill="#ffd166"/>
    <path d="M346 184 A42 42 0 0 0 408 198" fill="none" stroke="#d97a2c" stroke-width="5" opacity=".55"/>
    <path d="M352 156 h20 M362 180 h26 M386 146 h14" stroke="#fbe5b4" stroke-width="2.4" opacity=".65" stroke-linecap="round"/>
    <g fill="#fdf6e3">
      <path d="M236 86 C258 78 288 78 308 84 C318 87 326 88 334 88 C314 93 282 94 258 91 C248 90 240 89 236 86 Z"/>
      <path d="M524 128 C552 118 588 118 616 124 C630 127 640 130 650 130 C624 136 588 137 556 133 C542 131 530 131 524 128 Z"/>
      <path d="M676 112 C692 106 716 106 734 110 C742 112 748 113 754 113 C736 117 710 118 690 115 Z" opacity=".85"/>
      <path d="M300 190 C330 186 366 188 400 184 C420 182 438 184 452 188 C426 191 398 193 368 193 C344 193 318 194 300 190 Z" opacity=".6"/>
      <path d="M46 20 C64 14 90 14 108 18 C116 20 122 21 128 21 C108 25 78 26 58 23 Z" opacity=".75"/>
    </g>
    <g fill="none" stroke="#f3b25c" stroke-width="1.6" opacity=".55" stroke-linecap="round">
      <path d="M252 91 H310 M550 133 H626 M690 115 H744 M320 191 H428 M58 23 H114"/>
    </g>
    <g fill="#28404f">
      <use href="#pl-bird" transform="translate(470 112) scale(1.05)"/>
      <use href="#pl-bird" transform="translate(508 136) scale(.72)"/>
      <use href="#pl-bird" transform="translate(540 106) scale(.55)"/>
      <use href="#pl-bird" transform="translate(430 84) scale(.5)"/>
      <use href="#pl-bird" transform="translate(568 152) scale(.45)"/>
      <use href="#pl-perch" transform="translate(436 186.8) scale(.9)"/>
      <use href="#pl-perch" transform="translate(459 193.3) scale(.78)"/>
    </g>
  </g>

  <path class="ridge-far" d="M150 336 L150 256 C184 228 214 240 244 218 C280 190 314 224 354 242 C384 256 402 280 428 292 L520 304 L900 300 L900 338 L150 338 Z"/>
  <path d="M244 236 C280 232 310 244 340 262 M268 262 C300 258 334 272 366 288 M196 264 C214 258 236 260 252 268" fill="none" stroke="var(--plate-paper)" stroke-width="1.2" opacity=".13" stroke-linecap="round"/>
  <rect class="pl-sea" x="150" y="328" width="750" height="26"/>
  <g fill="none" stroke="var(--sea-line)" stroke-width="1.4" opacity=".5">
    <path d="M360 336 q12 -3 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0"/>
    <path d="M372 344 q10 -3 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0"/>
    <path d="M560 328 q12 -2 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0"/>
    <path d="M462 330 q9 -2 18 0 t18 0 t18 0 t18 0"/>
  </g>
  <g class="lyr s" fill="none" stroke-linecap="round">
    <path d="M150 256 C184 228 214 240 244 218 C280 190 314 224 354 242 C384 256 402 280 428 292" stroke="#ffe9b8" stroke-width="2" opacity=".55"/>
    <path d="M360 334.5 h24 M386 337 h16 M484 334 h14 M500 336 h10" stroke="#fff3cf" stroke-width="1.8" opacity=".75"/>
  </g>
  <g class="lyr n" fill="none" stroke="#8fa5e0" stroke-width="1.4" opacity=".28" stroke-linecap="round">
    <path d="M150 256 C184 228 214 240 244 218 C280 190 314 224 354 242 C384 256 402 280 428 292"/>
  </g>
  <path class="ridge-near" d="M150 342 L150 290 C176 276 200 284 224 270 C246 256 270 268 296 282 C316 292 334 300 352 304 L352 344 L150 344 Z"/>
  <path d="M190 306 C214 300 240 306 262 318 M230 320 C252 316 276 320 292 330" fill="none" stroke="var(--plate-paper)" stroke-width="1.1" opacity=".13" stroke-linecap="round"/>
  <g class="lyr s" fill="none" stroke="#fff0c8" stroke-linecap="round">
    <path d="M150 290 C176 276 200 284 224 270 C246 256 270 268 296 282 C316 292 334 300 352 304" stroke-width="1.6" opacity=".4"/>
  </g>

  <g class="lyr c">
    <rect x="0" y="0" width="298" height="331" fill="url(#pl-city-1)"/>
    <rect x="302" y="0" width="296" height="331" fill="url(#pl-city-2)"/>
    <rect x="602" y="0" width="298" height="331" fill="url(#pl-city-3)"/>
    <circle cx="150" cy="236" r="26" fill="#fbe1ad"/>
    <path d="M-4 331 L-4 250 C40 236 90 250 130 236 C170 224 200 246 232 262 L299 276 L299 331 Z" fill="#4a3468"/>
    <path d="M196 331 L196 300 L212 288 L228 300 L228 331 Z M236 331 L236 296 L252 284 L268 296 L268 331 Z" fill="#33254f"/>
    <path d="M276 122 V146" stroke="#2a1e44" stroke-width="3"/><circle cx="276" cy="158" r="10" fill="#2a1e44"/>
    <rect x="273" y="166" width="6" height="26" fill="#2a1e44"/>
    <path d="M270 190 L282 190 L289 331 L263 331 Z" fill="#2a1e44"/>
    <path d="M271 204 H283 M270 246 H284" stroke="#fbe4c0" stroke-width="2.4" opacity=".8"/>
    <g fill="#ffd08a"><rect x="206" y="304" width="6" height="8"/><rect x="216" y="310" width="6" height="8"/><rect x="246" y="300" width="6" height="8"/><rect x="256" y="306" width="6" height="8"/><rect x="274" y="196" width="4" height="4"/><rect x="274" y="220" width="4" height="4"/></g>
    <path d="M212 152 q5 -5 10 0 q5 -5 10 0 M186 176 q4 -4 8 0 q4 -4 8 0" fill="none" stroke="#4a3468" stroke-width="1.8"/>

    <circle cx="424" cy="108" r="20" fill="#fdf1c8"/><circle cx="424" cy="108" r="29" fill="none" stroke="#fdf1c8" stroke-width="1.4" opacity=".6"/>
    <path d="M340 132 h44 M470 152 h38 M470 132 h18" stroke="#f7f2e0" stroke-width="3.4" opacity=".75" stroke-linecap="round"/>
    <path d="M304 331 L304 300 L316 286 L328 300 L328 331 Z M328 331 L328 306 L350 292 L372 306 L372 331 Z" fill="#35596e"/>
    <path d="M360 331 L367 250 L374 331 Z" fill="#264355"/><path d="M367 250 V236 M361 243 H373" stroke="#264355" stroke-width="2"/>
    <path d="M404 331 L404 286 L460 286 L460 331 Z" fill="#35596e"/>
    <path d="M406 286 C406 252 422 238 432 238 C442 238 458 252 458 286 Z" fill="#264355"/>
    <rect x="428" y="222" width="8" height="16" fill="#264355"/>
    <path d="M424 222 L440 222 L432 208 Z" fill="#264355"/><path d="M432 208 V196" stroke="#264355" stroke-width="2"/>
    <path d="M416 292 V331 M432 292 V331 M448 292 V331" stroke="#f4eedb" stroke-width="2.4" opacity=".55"/>
    <path d="M498 331 L505 262 L512 331 Z" fill="#264355"/><path d="M505 262 V249 M499 255 H511" stroke="#264355" stroke-width="2"/>
    <path d="M598 331 L598 306 L520 306 L520 331 L528 331 L528 320 A8 8 0 0 1 544 320 L544 323 L544 331 L552 331 L552 320 A8 8 0 0 1 568 320 L568 331 L576 331 L576 320 A8 8 0 0 1 592 320 L592 331 Z" fill="#264355"/>
    <g fill="#f4eedb" opacity=".85"><rect x="334" y="312" width="6" height="7"/><rect x="346" y="314" width="6" height="7"/><rect x="412" y="298" width="5" height="8"/><rect x="458" y="300" width="5" height="8"/></g>
    <path d="M500 168 q5 -5 10 0 q5 -5 10 0 M330 196 q4 -4 8 0 q4 -4 8 0" fill="none" stroke="#264355" stroke-width="1.8"/>

    <path d="M602 214 C660 176 702 122 748 100 C792 86 842 82 900 56 L900 240 L602 240 Z" fill="#16173a"/>
    <path d="M748 58 V72 M740 72 L756 72 L752 82 L744 82 Z M736 82 L760 82 L755 94 L741 94 Z M730 94 L766 94 L760 108 L736 108 Z" fill="#111230" stroke="#111230" stroke-width="1"/>
    <circle cx="832" cy="54" r="24" fill="#7e2a1a"/><circle cx="828" cy="51" r="23" fill="var(--plate-vermilion)"/>
    <path d="M812 44 h12 M820 62 h18" stroke="var(--plate-paper)" stroke-width="1.8" opacity=".42" stroke-linecap="round"/>
    <g fill="#f6ecd6"><circle cx="660" cy="80" r="1.3"/><circle cx="700" cy="52" r="1.1"/><circle cx="720" cy="150" r="1.2"/><circle cx="880" cy="30" r="1.1"/><circle cx="790" cy="44" r="1"/></g>
  </g>

  <g class="lyr n" fill="none" stroke-linecap="round">
    <path d="M400 330.8 h38 M407 333 h24" stroke="var(--plate-gold)" stroke-width="1.8" opacity=".75"/>
    <path d="M371 332 h14" stroke="var(--plate-vermilion)" stroke-width="1.6" opacity=".6"/>
  </g>
  <g class="lyr s" fill="none" stroke-linecap="round">
    <path d="M358 330.8 h30 M366 333 h22" stroke="#fff3cf" stroke-width="2" opacity=".85"/>
    <path d="M416 331.2 h24" stroke="var(--plate-gold)" stroke-width="1.8" opacity=".7"/>
  </g>
  <g class="lyr r" fill="none" stroke-linecap="round">
    <path d="M364 331 h24 M406 331.4 h26 M376 333 h16" stroke="#dce6e6" stroke-width="1.6" opacity=".6"/>
  </g>
  <g class="lyr c" fill="none" stroke-linecap="round">
    <path d="M396 330.8 h34 M404 333 h22" stroke="#ffc670" stroke-width="1.8" opacity=".65"/>
  </g>

  <g fill="var(--bld)">
    <path d="M360 334 Q376 340 394 334 L390 339 H364 Z"/>
    <path d="M368 333 q1 -6 4 -6 q3 0 3 6 Z"/>
    <path d="M406 335 Q422 341 440 335 L435 339.5 H411 Z"/>
  </g>
  <path d="M424 335 V305" stroke="var(--bld)" stroke-width="1.8"/>
  <path d="M427 307 C437 315 439 326 435 333 L427 333 Z" fill="var(--plate-paper)" opacity=".85"/>
  <path d="M421 313 V333 H413 Z" fill="var(--plate-paper)" opacity=".65"/>
  <path d="M372 332 L384 326 M410 336 L402 331" stroke="var(--bld)" stroke-width="1.4"/>

  <path d="M352 331.4 H530" stroke="var(--plate-paper)" stroke-width="1" opacity=".16"/>

  <path class="pl-bld2" d="M0 338 L452 340 C438 400 330 470 150 640 L0 640 Z"/>
  <g fill="none" stroke="var(--road-line)" stroke-linecap="round">
    <path d="M150 437 H377 M150 469 H343 M150 512 H292 M150 562 H233" stroke-width="1.3" opacity=".16"/>
    <path d="M236 470 v10 M290 470 v10 M216 513 v12 M254 513 v12 M204 563 v8" stroke-width="1.1" opacity=".12"/>
  </g>
  <!-- Promenade railing along the left kerb, receding to the vanishing point below the bay. -->
  <g fill="none" stroke-linecap="round">
    <path d="M288 478 L434 364" stroke="var(--bld)" stroke-width="1.8" opacity=".25"/>
    <path d="M300 496.3 V465.5 M309 487.6 V458.7 M330 467.1 V442.5 M354 443.8 V424.2 M373.5 424.8 V409.2" stroke="var(--bld-2)" stroke-width="1.5"/>
    <path d="M390 408.7 V396.5 M403.5 395.6 V386.2 M414.8 384.6 V377.6 M424.5 375.1 V370 M433.5 366.4 V363.2" stroke="var(--bld-2)" stroke-width="1.1"/>
  </g>
  <g fill="var(--bld)">
    <path d="M285.7 508 V473 H290.3 V508 Z"/>
    <path d="M316.1 478.8 V450.4 H319.9 V478.8 Z"/>
    <path d="M342 454 V431 H345 V454 Z"/>
    <path d="M363.2 433.5 V415 H365.8 V433.5 Z"/>
    <path d="M381.4 416 V401.2 H383.6 V416 Z"/>
    <path d="M396.6 401.4 V389.8 H398.4 V401.4 Z"/>
    <path d="M408.7 389.7 V380.9 H410.3 V389.7 Z"/>
    <path d="M419.3 379.5 V372.9 H420.7 V379.5 Z"/>
    <path d="M428.4 370.8 V366 H429.6 V370.8 Z"/>
  </g>
  <path d="M288 471.2 L438 358.6 L438 360.2 L288 476.8 Z" fill="var(--bld)"/>
  <path d="M288 472.3 L438 359.3" stroke="var(--plate-paper)" stroke-width=".9" opacity=".22" fill="none"/>
  <path d="M318 452 V426 M364.5 416 V395 M397.5 391 V377" stroke="var(--bld)" stroke-width="2" stroke-linecap="round" fill="none"/>
  <circle class="pl-win" cx="318" cy="422.5" r="3.6" stroke="#0b1124" stroke-width="1.2"/>
  <circle class="pl-win" cx="364.5" cy="391.5" r="2.8" stroke="#0b1124" stroke-width="1.1"/>
  <circle class="pl-win" cx="397.5" cy="373.8" r="2.2" stroke="#0b1124" stroke-width="1"/>
  <path d="M452 340 C438 400 330 470 150 640 L720 640 C610 470 500 392 486 340 Z" fill="url(#pl-road)"/>
  <path d="M452 340 C438 400 330 470 150 640" fill="none" stroke="var(--road-a)" stroke-width="6" opacity=".5"/>
  <path d="M486 340 C500 392 610 470 720 640" fill="none" stroke="var(--road-a)" stroke-width="4" opacity=".4"/>
  <g stroke="var(--road-line)" opacity=".22">
    <path d="M467.4 355 V362 M465.6 371 V380 M463.4 391 V404" stroke-width="2.2"/>
    <path d="M460.2 420 V440 M455.8 460 V486" stroke-width="4"/>
    <path d="M449.6 516 V552 M441.5 590 V636" stroke-width="6.5"/>
  </g>

  <g class="lyr r">
    <ellipse cx="334" cy="566" rx="56" ry="8" fill="#86a9bd" opacity=".32"/>
    <ellipse cx="548" cy="466" rx="30" ry="4.4" fill="#86a9bd" opacity=".32"/>
    <ellipse cx="248" cy="518" rx="20" ry="3.2" fill="#86a9bd" opacity=".3"/>
    <ellipse cx="640" cy="606" rx="42" ry="6.5" fill="#86a9bd" opacity=".26"/>
    <g fill="none" stroke="#f3f6f4" stroke-linecap="round">
      <path d="M292 564 h22 M330 566 h34 M386 569 h16" stroke-width="2" opacity=".55"/>
      <path d="M522 464 h24 M550 467 h14" stroke-width="1.8" opacity=".5"/>
      <path d="M610 604 h30 M652 607 h18" stroke-width="1.8" opacity=".45"/>
      <path d="M308 570 q6 -2.5 12 0 M350 561 q6 -2.5 12 0 M530 470 q5 -2.5 10 0 M626 611 q6 -2.5 12 0" stroke-width="1.5" opacity=".55"/>
    </g>
    <ellipse cx="330" cy="565" rx="20" ry="3" fill="#ffc670" opacity=".42"/>
    <path d="M540 588 L559 588 L563 606 L546 606 Z" fill="#0a1024" opacity=".3"/>
    <path d="M300 480 L360 460 M500 540 L610 500" stroke="#ffffff" stroke-width="10" opacity=".04" fill="none"/>
  </g>

  <g clip-path="url(#pl-clip-l)">
    <path class="pl-bld" d="M0 62 L186 112 L186 640 L0 640 Z"/>
    <path d="M22 186 V428 M48 192 V428 M74 199 V428 M100 206 V428 M126 213 V428 M152 220 V428 M176 226 V428" stroke="#05091a" stroke-width="1.3" opacity=".3"/>
    <path d="M62 360 q4 3 0 7 M140 392 q4 3 0 7" fill="none" stroke="#05091a" stroke-width="1.2" opacity=".3"/>
    <path d="M0 180 L186 226 L186 238 L0 194 Z" fill="#05091a" opacity=".18"/>
    <rect x="0" y="428" width="186" height="7" fill="var(--bld-2)"/>
    <path d="M0 428 H186" stroke="var(--plate-paper)" stroke-width="1" opacity=".16"/>
    <rect x="0" y="435" width="186" height="169" fill="url(#pl-vhatch)" opacity=".3"/>
    <path d="M30 435 V604 M66 435 V604 M102 435 V604 M138 435 V604 M172 435 V604" stroke="var(--plate-paper)" stroke-width="1" opacity=".1"/>
    <rect x="0" y="604" width="186" height="36" fill="var(--bld-2)"/>
    <path d="M0 604 H186" stroke="var(--plate-paper)" stroke-width="1.2" opacity=".22"/>
    <path d="M28 604 V640 M64 604 V618 H100 V640 M134 604 V640 M164 618 H186" fill="none" stroke="var(--plate-paper)" stroke-width="1" opacity=".15"/>
    <rect class="pl-win" x="42" y="232" width="76" height="86"/>
    <path d="M80 232 V318 M42 275 H118" stroke="#0a1024" stroke-width="4"/>
    <rect x="38" y="318" width="84" height="6" fill="#0a1024" opacity=".6"/>
    <path d="M46 236 H68 L46 262 Z" fill="var(--plate-paper)" opacity=".16"/>
    <rect class="pl-win" x="128" y="356" width="40" height="58" opacity=".85"/>
    <path d="M128 385 H168 M148 356 V414" stroke="#0a1024" stroke-width="3.2"/>
    <path d="M124 352 H172" stroke="var(--plate-paper)" stroke-width="2" opacity=".2"/>
    <path d="M116 92 V156 M132 96 V156" stroke="#0a1024" stroke-width="1.8"/>
    <rect x="102" y="156" width="44" height="40" rx="2" fill="var(--plate-vermilion)"/>
    <rect x="107" y="161" width="34" height="30" rx="1" fill="none" stroke="var(--plate-paper)" stroke-width="1.6" opacity=".75"/>
    <circle cx="128" cy="170" r="2.6" fill="var(--plate-paper)" opacity=".8"/>
    <path d="M113 179 q5.5 -6 11 0 t11 0" fill="none" stroke="var(--plate-paper)" stroke-width="2.2"/>
    <path d="M102 156 H146" stroke="#7e2a1a" stroke-width="2" opacity=".5"/>
    <path class="pl-bld2" d="M0 24 L254 102 L270 82 L276 90 L252 128 L0 60 Z"/>
    <path d="M24 31 L20 58 M48 39 L44 66 M72 46 L68 73 M96 53 L92 80 M120 61 L116 88 M144 68 L140 95 M168 76 L164 103 M192 83 L188 110 M216 90 L212 117 M240 98 L236 124" stroke="var(--plate-paper)" stroke-width="1.5" opacity=".24"/>
    <path d="M5 40 L240 110" stroke="var(--plate-paper)" stroke-width="1.1" opacity=".16"/>
    <g fill="none" stroke="var(--plate-paper)" stroke-width="1.6" opacity=".3">
      <circle cx="10" cy="62.7" r="3"/><circle cx="30" cy="68.2" r="3"/><circle cx="50" cy="73.6" r="3"/><circle cx="70" cy="79" r="3"/><circle cx="90" cy="84.5" r="3"/><circle cx="110" cy="89.9" r="3"/><circle cx="130" cy="95.4" r="3"/><circle cx="150" cy="100.8" r="3"/><circle cx="170" cy="106.2" r="3"/><circle cx="190" cy="111.7" r="3"/><circle cx="210" cy="117.1" r="3"/><circle cx="230" cy="122.6" r="3"/>
    </g>
    <path d="M0 60 L250 128" stroke="#05091a" stroke-width="5" opacity=".55"/>
    <path d="M0 56 L252 124" stroke="var(--plate-paper)" stroke-width="1.4" opacity=".22"/>
    <path d="M180 112 V604" stroke="#05091a" stroke-width="3.4"/>
    <path d="M179 114 V602" stroke="var(--plate-paper)" stroke-width="1" opacity=".2"/>
    <path d="M177 180 H183 M177 300 H183 M177 430 H183 M177 560 H183" stroke="#05091a" stroke-width="2.2"/>
  </g>

  <g clip-path="url(#pl-clip-r)">
    <path class="pl-bld3" d="M486 340 C500 392 610 470 720 640 L676 640 C574 474 496 398 484 340 Z"/>
    <path d="M604 512 L636 524 M618 534 L650 546 M634 556 L666 568 M650 578 L682 590 M666 600 L698 612 M682 620 L712 632" stroke="var(--plate-paper)" stroke-width="1.4" opacity=".26"/>
    <path d="M600 500 L700 640" stroke="var(--plate-paper)" stroke-width="1.8" opacity=".36"/>
    <path d="M620 528 V510 M645 563 V543 M670 598 V576 M692 629 V605" stroke="var(--plate-paper)" stroke-width="1.6" opacity=".32"/>

    <path class="pl-bld3" d="M528 331 L528 300 L556 288 L592 296 L600 331 L600 430 L524 430 Z"/>
    <path d="M520 300 L560 284 L600 294" fill="none" stroke="#05091a" stroke-width="4" opacity=".5"/>
    <path d="M530 302 L558 290 L590 298" fill="none" stroke="var(--plate-paper)" stroke-width="1.3" opacity=".28"/>
    <rect class="pl-win" x="544" y="312" width="12" height="18"/><rect class="pl-win" x="568" y="318" width="12" height="18" opacity=".82"/>
    <path d="M536 340 V424 M584 340 V424" stroke="var(--plate-paper)" stroke-width="1" opacity=".14"/>

    <path class="pl-bld2" d="M572 300 L572 262 L600 246 L690 226 L706 300 L706 640 L572 640 Z"/>
    <path d="M560 264 L600 248 L690 226 L702 212" fill="none" stroke="var(--bld-3)" stroke-width="9" stroke-linejoin="round"/>
    <path d="M564 260 L600 245 L688 224" fill="none" stroke="var(--plate-paper)" stroke-width="1.4" opacity=".25"/>
    <path d="M604 252 L608 274 M632 246 L636 268 M660 239 L664 261 M686 232 L690 254" stroke="var(--plate-paper)" stroke-width="1.4" opacity=".26"/>
    <rect class="pl-win" x="616" y="300" width="30" height="46"/><rect class="pl-win" x="668" y="282" width="24" height="40" opacity=".85"/>
    <path d="M631 300 V346 M616 322 H646" stroke="#0a1024" stroke-width="3"/>
    <path d="M620 304 H632 L620 318 Z" fill="var(--plate-paper)" opacity=".16"/>
    <path d="M598 356 H700" stroke="var(--bld)" stroke-width="4" opacity=".6"/>
    <rect x="606" y="362" width="86" height="14" fill="var(--bld)" opacity=".45"/>
    <path d="M612 368 h14 M634 368 h10 M654 368 h16 M678 368 h8" stroke="var(--plate-paper)" stroke-width="2" opacity=".22" stroke-linecap="round"/>
    <rect x="630" y="400" width="28" height="44" fill="none" stroke="#05091a" stroke-width="2.4" opacity=".5"/>
    <rect x="630" y="400" width="28" height="44" fill="url(#pl-vhatch)" opacity=".5"/>
    <path d="M584 440 V632 M596 440 V632 M640 458 V632 M660 458 V632 M682 458 V632" stroke="var(--plate-paper)" stroke-width="1.1" opacity=".12"/>

    <path class="pl-bld" d="M684 300 L684 168 L740 152 L900 110 L900 640 L684 640 Z"/>
    <path class="pl-bld2" d="M664 164 L742 144 L900 100 L900 128 L742 170 L682 192 L668 180 Z"/>
    <path d="M704 149 L710 173 M730 142 L736 166 M756 135 L762 159 M782 128 L788 152 M808 121 L814 145 M834 114 L840 138 M860 107 L866 131 M886 100 L892 124" stroke="var(--plate-paper)" stroke-width="1.5" opacity=".28"/>
    <path d="M672 176 L742 158 L900 118" fill="none" stroke="var(--plate-paper)" stroke-width="1.2" opacity=".2"/>
    <path d="M664 184 L744 168 L900 138" fill="none" stroke="#05091a" stroke-width="4" opacity=".45"/>
    <g fill="none" stroke="var(--plate-paper)" stroke-width="1.5" opacity=".26">
      <circle cx="690" cy="189" r="2.8"/><circle cx="712" cy="181" r="2.8"/><circle cx="734" cy="173" r="2.8"/><circle cx="756" cy="166.3" r="2.8"/><circle cx="780" cy="159.5" r="2.8"/><circle cx="804" cy="153.1" r="2.8"/><circle cx="828" cy="146.8" r="2.8"/><circle cx="852" cy="140.4" r="2.8"/><circle cx="876" cy="134" r="2.8"/><circle cx="896" cy="128.7" r="2.8"/>
    </g>
    <rect class="pl-win" x="744" y="236" width="52" height="64"/><rect class="pl-win" x="822" y="214" width="44" height="56" opacity=".85"/>
    <path d="M770 236 V300 M744 268 H796 M844 214 V270 M822 242 H866" stroke="#0a1024" stroke-width="3.6"/>
    <path d="M748 240 H770 L748 268 Z M826 218 H846 L826 244 Z" fill="var(--plate-paper)" opacity=".15"/>
    <rect x="738" y="300" width="64" height="6" fill="#0a1024" opacity=".5"/>
    <rect x="816" y="270" width="56" height="6" fill="#0a1024" opacity=".5"/>
    <rect x="746" y="306" width="48" height="9" fill="var(--bld-2)"/>
    <path d="M752 306 C750 298 754 294 758 298 C760 292 766 294 764 301 C768 296 772 299 770 306 Z M774 306 C773 300 778 297 780 301 C784 296 788 300 786 306 Z" fill="#2c545e"/>
    <rect x="760" y="368" width="36" height="48" fill="var(--bld-2)" stroke="var(--window)" stroke-width="2.2" opacity=".85"/>
    <rect x="766" y="374" width="24" height="36" fill="var(--plate-paper)" opacity=".75"/>
    <circle cx="778" cy="384" r="4.5" fill="var(--plate-vermilion)"/>
    <path d="M769 396 q4.5 -5 9 0 t9 0 M770 402 q4 -4 8 0 t8 0" fill="none" stroke="#0b1124" stroke-width="1.6"/>
    <rect class="pl-win" x="860" y="340" width="22" height="30" opacity=".72"/>
    <path d="M871 340 V370 M860 355 H882" stroke="#0a1024" stroke-width="2.2"/>
    <path d="M692 206 V420 M878 186 V470" stroke="var(--plate-paper)" stroke-width="1" opacity=".08"/>

    <path class="pl-bld2" d="M692 424 L900 406 L900 438 L694 448 Z"/>
    <path d="M694 448 L900 438" stroke="#05091a" stroke-width="4" opacity=".5"/>
    <path d="M692 424 L900 406" stroke="var(--plate-paper)" stroke-width="1.4" opacity=".3"/>
    <path d="M706 420 L710 444 M730 418 L734 442 M754 416 L758 441 M778 414 L782 440 M802 412 L806 439 M826 410 L830 437 M850 408 L854 436 M874 406 L878 434 M896 404 L899 433" stroke="var(--plate-paper)" stroke-width="1.3" opacity=".2"/>
    <g fill="none" stroke="var(--plate-paper)" stroke-width="1.5" opacity=".26">
      <circle cx="700" cy="445.5" r="2.6"/><circle cx="718" cy="444.5" r="2.6"/><circle cx="736" cy="443.5" r="2.6"/><circle cx="754" cy="442.5" r="2.6"/><circle cx="772" cy="441.5" r="2.6"/><circle cx="790" cy="440.5" r="2.6"/><circle cx="808" cy="439.5" r="2.6"/><circle cx="826" cy="438.5" r="2.6"/><circle cx="844" cy="437.5" r="2.6"/><circle cx="862" cy="436.5" r="2.6"/><circle cx="880" cy="435.5" r="2.6"/><circle cx="898" cy="434.5" r="2.6"/>
    </g>

    <rect x="698" y="446" width="202" height="194" fill="var(--bld-2)"/>
    <rect x="698" y="446" width="202" height="8" fill="var(--bld)"/>
    <rect x="700" y="454" width="200" height="8" fill="#05091a" opacity=".35"/>
    <rect class="pl-win" x="728" y="462" width="68" height="160"/>
    <path d="M750 462 V622 M772 462 V622 M728 498 H796 M728 534 H796 M728 570 H796" stroke="#0a1024" stroke-width="2.2" opacity=".85"/>
    <rect x="728" y="602" width="68" height="20" fill="var(--bld-2)"/>
    <rect x="728" y="462" width="68" height="160" fill="none" stroke="#0b1124" stroke-width="4"/>
    <path d="M738 470 C738 466 744 466 744 470 V478 H738 Z" fill="#0b1124" opacity=".28"/>
    <rect x="702" y="446" width="11" height="194" fill="var(--bld)"/>
    <rect x="798" y="446" width="10" height="194" fill="var(--bld)"/>
    <rect x="886" y="446" width="14" height="194" fill="var(--bld)"/>
    <rect x="720" y="622" width="84" height="8" rx="1" fill="var(--bld-3)"/>
    <path d="M720 622 H804" stroke="var(--plate-paper)" stroke-width="1" opacity=".22"/>
    <path d="M718 463 H808" stroke="#0b1124" stroke-width="3.4" stroke-linecap="round"/>
    <circle cx="716" cy="463" r="3.2" fill="#0b1124"/><circle cx="810" cy="463" r="3.2" fill="#0b1124"/>
    <path d="M724 465 H748 V508 C742 513 731 512 724 508 Z" fill="var(--plate-vermilion)"/>
    <path d="M752 465 H776 V514 C769 519 758 518 752 514 Z" fill="var(--plate-vermilion)"/>
    <path d="M780 465 H804 V504 C798 510 787 508 780 504 Z" fill="var(--plate-vermilion)"/>
    <path d="M724 465 H748 V472 H724 Z M752 465 H776 V472 H752 Z M780 465 H804 V472 H780 Z" fill="#7e2a1a" opacity=".55"/>
    <circle cx="764" cy="489" r="6.4" fill="none" stroke="var(--plate-paper)" stroke-width="2"/>
    <path d="M755 503 q4.5 -5 9 0 t9 0" fill="none" stroke="var(--plate-paper)" stroke-width="2" stroke-linecap="round"/>
    <path d="M727 503 c5 3 12 3 18 0 M755 509 c5 3 12 3 18 0 M783 499 c5 3 12 3 18 0" fill="none" stroke="var(--plate-paper)" stroke-width="1.1" opacity=".45"/>

    <rect x="826" y="484" width="64" height="74" fill="var(--bld)"/>
    <rect class="pl-win" x="830" y="488" width="48" height="64" opacity=".9"/>
    <path d="M854 488 V552 M830 520 H878" stroke="#0a1024" stroke-width="2.6"/>
    <path d="M834 492 H848 L834 510 Z" fill="var(--plate-paper)" opacity=".18"/>
    <path d="M838 552 V540 C840 536 846 536 848 540 V552 M858 552 V543 H866 V552 M868 552 V536 L871 532 L874 536 V552" fill="#0b1124" opacity=".32"/>
    <rect x="824" y="552" width="66" height="7" fill="var(--bld)"/>
    <path d="M824 552 H890" stroke="var(--plate-paper)" stroke-width="1" opacity=".2"/>
    <g transform="rotate(-2.5 862 471)">
      <path d="M834 442 V458 M884 440 V458" stroke="#0b1124" stroke-width="1.6"/>
      <rect x="828" y="458" width="66" height="26" rx="1.5" fill="var(--plate-paper)" stroke="#0b1124" stroke-width="2"/>
      <circle cx="844" cy="471" r="6" fill="var(--plate-vermilion)"/>
      <path d="M856 466 q5 -4 10 0 t10 0 t10 0 M856 475 q4 -3 8 0 t8 0 t8 0" fill="none" stroke="#0b1124" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M832 462 h4 M888 480 h4" stroke="#0b1124" stroke-width="1.4" stroke-linecap="round" opacity=".5"/>
    </g>
    <path d="M816 452 V472" stroke="#0b1124" stroke-width="1.8"/>
    <rect x="809" y="470" width="14" height="4" fill="#0b1124"/>
    <ellipse cx="816" cy="489" rx="10" ry="15" fill="var(--plate-paper)" stroke="#0b1124" stroke-width="1.6"/>
    <path d="M807 484 C810 486 822 486 825 484 M807 494 C810 492 822 492 825 494 M816 474 V504" fill="none" stroke="#0b1124" stroke-width="1.1" opacity=".45"/>
    <rect x="809" y="503" width="14" height="4" fill="#0b1124"/>
    <path d="M816 507 V516" stroke="#0b1124" stroke-width="1.6"/>

    <path d="M830 559 V622 M842 559 V622 M854 559 V622 M866 559 V622 M878 559 V622" stroke="var(--plate-paper)" stroke-width="1" opacity=".12"/>
    <rect x="818" y="596" width="70" height="7" fill="var(--bld)"/>
    <path d="M818 596 H888" stroke="var(--plate-paper)" stroke-width="1.1" opacity=".22"/>
    <path d="M824 603 V634 M880 603 V634" stroke="var(--bld)" stroke-width="5"/>
    <path d="M830 572 H854 L851 596 H833 Z" fill="var(--plate-vermilion)"/>
    <rect x="828" y="568" width="28" height="5" rx="1.6" fill="var(--plate-vermilion)"/>
    <path d="M832 572 H852 L851 578 H833 Z" fill="#7e2a1a" opacity=".4"/>
    <g fill="#2c545e">
      <use href="#pl-leaf" transform="translate(843 568) rotate(-108) scale(.85)"/>
      <use href="#pl-leaf" transform="translate(843 568) rotate(-70) scale(.9)"/>
      <use href="#pl-leaf" transform="translate(842 568) rotate(-140) scale(.75)"/>
      <use href="#pl-leaf" transform="translate(845 568) rotate(-35) scale(.7)"/>
    </g>
    <use href="#pl-leaf" transform="translate(841 567) rotate(-90) scale(.6)" fill="#3d6f6a"/>
    <path d="M862 578 H880 L877 596 H865 Z" fill="var(--plate-paper)"/>
    <rect x="860" y="574" width="22" height="4" rx="1.4" fill="var(--plate-paper)"/>
    <path d="M863 579 H879" stroke="var(--bld-2)" stroke-width="2" opacity=".7"/>
    <g fill="#2c545e">
      <use href="#pl-leaf" transform="translate(871 574) rotate(-115) scale(.65)"/>
      <use href="#pl-leaf" transform="translate(871 574) rotate(-65) scale(.65)"/>
    </g>
    <g fill="var(--plate-vermilion)"><circle cx="864" cy="562" r="3"/><circle cx="872" cy="557" r="3.4"/><circle cx="879" cy="563" r="2.8"/></g>
    <path d="M871 574 C869 567 870 562 872 558 M871 571 C867 567 865 565 864 563 M872 571 C875 567 877 565 879 564" fill="none" stroke="#1c3a3f" stroke-width="1.4"/>
  </g>

  <path d="M245 92 L255 92 L261 640 L239 640 Z" fill="#0b1124"/>
  <path d="M247 96 V636" stroke="var(--plate-paper)" stroke-width="1" opacity=".14"/>
  <path d="M236 612 H266 V622 H236 Z" fill="#0b1124"/>
  <path d="M245 210 H258 M243 330 H259 M242 450 H260 M242 530 H261" stroke="var(--plate-paper)" stroke-width="1.6" opacity=".2"/>
  <path d="M232 214 h6 M256 252 h6 M234 272 h6 M256 372 h6 M236 392 h6 M256 492 h6" stroke="#0b1124" stroke-width="2.4"/>
  <rect x="204" y="114" width="92" height="7" fill="#0b1124"/>
  <rect x="218" y="142" width="64" height="6" fill="#0b1124"/>
  <g fill="var(--plate-paper)" opacity=".9"><circle cx="214" cy="111" r="3.2"/><circle cx="238" cy="111" r="3.2"/><circle cx="264" cy="111" r="3.2"/><circle cx="286" cy="111" r="3.2"/><circle cx="224" cy="139" r="2.8"/><circle cx="250" cy="139" r="2.8"/><circle cx="276" cy="139" r="2.8"/></g>

  <g fill="none" stroke="#0b1124" stroke-width="1.7">
    <path d="M214 112 Q420 196 700 246"/>
    <path d="M286 111 Q590 78 900 96"/>
    <path d="M250 96 Q130 40 0 46"/>
    <path d="M246 150 Q160 120 40 62"/>
    <path d="M204 117 Q96 152 0 214" stroke-width="1.4"/>
  </g>

  <path d="M252 198 C282 186 312 184 334 190" fill="none" stroke="#0b1124" stroke-width="6" stroke-linecap="round"/>
  <path d="M256 196 C284 186 310 184 330 188" fill="none" stroke="var(--plate-paper)" stroke-width="1.2" opacity=".18" stroke-linecap="round"/>
  <path d="M320 189 H352 L346 202 C340 205 330 205 325 202 Z" fill="#0b1124"/>
  <path d="M322 189 H350" stroke="var(--plate-paper)" stroke-width="1.2" opacity=".22"/>
  <path d="M330 203 L344 203 L341 207 L333 207 Z" fill="#0b1124"/>
  <circle class="pl-win" cx="337" cy="211" r="8"/>
  <path d="M332 208 q3 -3 7 -2" fill="none" stroke="var(--plate-paper)" stroke-width="1.6" opacity=".55" stroke-linecap="round"/>
  <path d="M590 320 C578 318 566 324 556 338" fill="none" stroke="#0b1124" stroke-width="4.5" stroke-linecap="round"/>
  <path d="M543 339 L569 336 L563 349 C558 352 552 352 548 350 Z" fill="#0b1124"/>
  <circle class="pl-win" cx="555" cy="355" r="5.6"/>
  <path d="M500 344 V367" stroke="#0b1124" stroke-width="2"/>
  <circle class="pl-win" cx="500" cy="341" r="2.8"/>

  <g class="lyr n r">
    <circle cx="337" cy="214" r="128" fill="url(#pl-glow)" opacity=".9"/>
    <circle cx="555" cy="356" r="66" fill="url(#pl-glow)"/>
    <circle cx="500" cy="344" r="26" fill="url(#pl-glow)"/>
    <circle cx="816" cy="489" r="58" fill="url(#pl-glow)" opacity=".85"/>
    <circle cx="318" cy="422.5" r="16" fill="url(#pl-glow)"/>
    <circle cx="364.5" cy="391.5" r="11" fill="url(#pl-glow)"/>
    <circle cx="397.5" cy="373.8" r="8" fill="url(#pl-glow)"/>
  </g>
  <g class="lyr n">
    <ellipse cx="346" cy="600" rx="62" ry="11" fill="#ffb95c" opacity=".14"/>
    <ellipse cx="346" cy="600" rx="34" ry="6" fill="#ffd58a" opacity=".2"/>
    <ellipse cx="554" cy="390" rx="22" ry="4.2" fill="#ffb95c" opacity=".2"/>
    <ellipse cx="500" cy="364" rx="14" ry="3" fill="#ffb95c" opacity=".2"/>
    <path d="M552 372 v8 M551 388 v12 M553 408 v10 M550 426 v8" stroke="#ffcf85" stroke-width="2.4" opacity=".3" stroke-linecap="round" fill="none"/>
    <ellipse cx="310" cy="514" rx="13" ry="3" fill="#ffb95c" opacity=".2"/>
    <ellipse cx="362" cy="447" rx="8" ry="2" fill="#ffb95c" opacity=".2"/>
    <ellipse cx="397" cy="410" rx="5" ry="1.5" fill="#ffb95c" opacity=".18"/>
    <path d="M310 498 v10 M362 436 v7 M397 400 v5" stroke="#ffcf85" stroke-width="2" opacity=".26" stroke-linecap="round" fill="none"/>
    <ellipse cx="549" cy="588" rx="26" ry="4.6" fill="#ff9f4a" opacity=".18"/>
    <ellipse cx="549" cy="587" rx="14" ry="2.6" fill="#ffd58a" opacity=".3"/>
    <ellipse cx="818" cy="632" rx="48" ry="7" fill="#ffc670" opacity=".18"/>
    <path d="M722 628 L798 628 L794 640 L560 640 Z" fill="#ffc670" opacity=".1"/>
    <path d="M730 630 L792 630 L782 638 L640 638 Z" fill="#ffd58a" opacity=".12"/>
  </g>

  <g>
    <ellipse cx="546" cy="586" rx="19" ry="4.6" fill="#070b18" opacity=".42"/>
    <path d="M539 566 L537 581 L543 582 L546 566 Z" fill="#070b18"/>
    <path d="M536 581 C540 580 545 581 547 583 L547 586 L536 586 Z" fill="#070b18"/>
    <path d="M549 566 L554 578 L560 577 L555 565 Z" fill="#070b18"/>
    <path d="M555 577 C560 576 563 580 563 586 L554 586 C553 582 553 579 555 577 Z" fill="#070b18"/>
    <path d="M541 540 C546 538 552 538 557 540 L559 552 C560 559 562 563 563 568 C554 571 544 571 535 568 C537 562 538 551 541 540 Z" fill="#070b18"/>
    <path d="M549 543 V567" stroke="var(--plate-paper)" stroke-width="1.1" opacity=".2"/>
    <path d="M539 555 C546 557 553 557 559 555" fill="none" stroke="var(--plate-paper)" stroke-width="1.2" opacity=".28"/>
    <path d="M541 541 C539 549 537 559 536 567" fill="none" stroke="var(--plate-paper)" stroke-width="1.3" opacity=".3"/>
    <path d="M542 541 C537 544 534 550 533 557 C532 561 535 563 537 561 C539 555 541 549 545 544 Z" fill="#070b18"/>
    <circle cx="534" cy="562" r="2.4" fill="var(--plate-paper)" opacity=".8"/>
    <path d="M555 541 C560 543 563 547 562 552 C562 556 558 556 556 553 C554 549 553 546 551 544 Z" fill="#070b18"/>
    <path d="M558 553 L552 538 L548 539 L554 555 Z" fill="#070b18"/>
    <path d="M557 552 L551 539" stroke="var(--plate-paper)" stroke-width="1" opacity=".3"/>
    <circle cx="550.8" cy="537.2" r="2.6" fill="var(--plate-paper)"/>
    <path d="M548 540 H553" stroke="#070b18" stroke-width="1.4"/>
    <circle cx="548.5" cy="529.5" r="6.2" fill="#070b18"/>
    <path d="M542 528 C542 520 547 516 551 517 C556 518 557 523 556 528 C552 524 546 524 542 528 Z" fill="#070b18"/>
    <path d="M550 520 C550 515.5 555 515.5 555 520 C553 521.5 551.5 521.5 550 520 Z" fill="#070b18"/>
    <path d="M543 528 C543 524 545.5 521.5 548.5 521.5" fill="none" stroke="var(--plate-paper)" stroke-width="1.1" opacity=".35"/>
    <path d="M540 537 C546 540 553 540 557 537 L558 544 C553 546 546 546 540 543 Z" fill="var(--plate-vermilion)"/>
    <path d="M556 540 C562 538 566 539 571 535 C570 541 565 545 558 544 Z" fill="var(--plate-vermilion)"/>
    <path d="M558 541 C562 540 566 540 569 537" fill="none" stroke="var(--plate-paper)" stroke-width="1" opacity=".45" stroke-linecap="round"/>
    <path d="M549 482 L553 548" stroke="#0b1124" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M553 548 C553 554 560 555 561 549 C561.5 546 559 545 558 547" fill="none" stroke="#0b1124" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M549 482 V476" stroke="#0b1124" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M514 512 C518 494 532 482 549 480 C566 482 580 494 584 512 C577 508 571 510 565 513 C557 509 550 512 543 514 C535 510 527 512 519 514 Z" fill="var(--plate-vermilion)"/>
    <path d="M514 512 C518 494 532 482 549 480 C538 486 528 497 524 512 C520 511 517 512 514 512 Z" fill="#7e2a1a" opacity=".38"/>
    <path d="M549 481 C541 490 534 500 532 512 M549 481 C556 490 562 501 564 513 M549 481 C547 491 544 503 543 514" fill="none" stroke="#7e2a1a" stroke-width="1.3" opacity=".5"/>
    <path d="M518 508 C522 492 534 482 549 480" fill="none" stroke="var(--plate-paper)" stroke-width="1.6" opacity=".5" stroke-linecap="round"/>
    <path d="M530 492 C538 486 548 484 556 485" fill="none" stroke="var(--plate-paper)" stroke-width="1.3" opacity=".28" stroke-linecap="round"/>
    <path d="M514 512 C520 515 524 513 527 512 M565 513 C570 510 577 508 584 512" fill="none" stroke="#0b1124" stroke-width="1" opacity=".35"/>
  </g>
  <g class="lyr n" fill="none" stroke="#ffc670" stroke-linecap="round">
    <path d="M536 585.4 H547 M554 585.4 H562.5" stroke-width="1.5" opacity=".5"/>
    <path d="M537.5 582.6 C540.5 581.6 544 582.2 546.6 583.6 M555.6 578.4 C559.2 577.8 561.6 580.2 562.4 583.4" stroke-width="1.05" opacity=".42"/>
  </g>

  <g>
    <path d="M183 554 H250 L253 559 H180 Z" fill="var(--bld-3)"/>
    <path d="M180 559 H253 V565 H180 Z" fill="var(--bld)"/>
    <path d="M183 554 H250" stroke="var(--plate-paper)" stroke-width="1.2" opacity=".28" fill="none"/>
    <path d="M180 559 H253" stroke="var(--plate-paper)" stroke-width="1" opacity=".18" fill="none"/>
    <path d="M180 565 H253" stroke="#05091a" stroke-width="1.6" opacity=".5" fill="none"/>
    <path d="M253 559 V565" stroke="#05091a" stroke-width="1.2" opacity=".4" fill="none"/>
    <ellipse cx="207" cy="556" rx="19" ry="3.4" fill="#070b18" opacity=".38"/>
    <ellipse cx="236" cy="555.6" rx="13" ry="3" fill="#070b18" opacity=".34"/>
    <path d="M192 534 H218 L214 556 H196 Z" fill="var(--plate-vermilion)"/>
    <rect x="189" y="528" width="32" height="6" rx="1.6" fill="var(--plate-vermilion)"/>
    <path d="M192 534 H218 L217 540 H193 Z" fill="#7e2a1a" opacity=".4"/>
    <path d="M196 539 H214" stroke="var(--plate-paper)" stroke-width="1.2" opacity=".4"/>
    <path d="M205 528 C205 520 209 514 203 504 C199 498 196 494 196 488" fill="none" stroke="#0b1124" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M204 512 C210 508 215 505 219 500" fill="none" stroke="#0b1124" stroke-width="1.8" stroke-linecap="round"/>
    <g fill="#2c545e">
      <ellipse cx="199" cy="492" rx="11" ry="4.6"/>
      <ellipse cx="209" cy="484" rx="8.5" ry="4"/>
      <ellipse cx="219" cy="499" rx="9" ry="4.2"/>
      <ellipse cx="190" cy="504" rx="8" ry="3.8"/>
      <ellipse cx="204" cy="510" rx="9.5" ry="4"/>
    </g>
    <g fill="none" stroke="var(--plate-paper)" stroke-width="1" opacity=".3" stroke-linecap="round">
      <path d="M192 490 h8 M188 502 h7 M213 497 h8 M197 508 h9 M205 482 h5"/>
    </g>
    <path d="M228 556 C226 548 228 543 232 542 C236 543 238 548 236 556 Z" fill="#070b18"/>
    <circle cx="232" cy="539" r="5.2" fill="#070b18"/>
    <path d="M228 536 L227 530 L231.5 534 Z M236 536 L237 530 L232.5 534 Z" fill="#070b18"/>
    <path d="M236 555 C243 556 245 549 241 546" fill="none" stroke="#070b18" stroke-width="3" stroke-linecap="round"/>
    <path d="M233 533 C235 532 237 533 238 535" fill="none" stroke="var(--plate-paper)" stroke-width="1" opacity=".3" stroke-linecap="round"/>
  </g>

  <g>
    <path d="M904 78 C862 82 822 92 786 112 C764 124 742 140 722 160 C744 148 766 134 790 124 C824 108 864 98 904 94 Z" fill="#0b1124"/>
    <g fill="none" stroke="#0b1124" stroke-linecap="round">
      <path d="M846 90 C834 74 822 66 806 54" stroke-width="2.6"/>
      <path d="M822 66 C814 74 808 78 798 82" stroke-width="1.6"/>
      <path d="M790 111 C782 94 774 82 764 70" stroke-width="2.4"/>
      <path d="M774 82 C766 84 758 84 750 82" stroke-width="1.5"/>
      <path d="M876 94 C886 80 888 68 884 56" stroke-width="2.2"/>
      <path d="M762 128 C746 122 734 122 720 128" stroke-width="1.8"/>
      <path d="M736 148 C734 160 728 168 718 174" stroke-width="1.6"/>
    </g>
    <g fill="#0b1124">
      <use href="#pl-leaf" transform="translate(814 60) rotate(20) scale(.9)"/>
      <use href="#pl-leaf" transform="translate(858 89) rotate(40) scale(1.05)"/>
      <use href="#pl-leaf" transform="translate(748 144) rotate(60) scale(.9)"/>
    </g>
    <g fill="#2c545e">
      <use href="#pl-leaf" transform="translate(836 80) rotate(-40) scale(1.1)"/>
      <use href="#pl-leaf" transform="translate(822 65) rotate(-150) scale(.95)"/>
      <use href="#pl-leaf" transform="translate(781 95) rotate(-170) scale(.95)"/>
      <use href="#pl-leaf" transform="translate(770 76) rotate(-60) scale(1.05)"/>
      <use href="#pl-leaf" transform="translate(881 80) rotate(-125) scale(.9)"/>
      <use href="#pl-leaf" transform="translate(884 60) rotate(-70) scale(1)"/>
      <use href="#pl-leaf" transform="translate(828 100) rotate(115) scale(1.1)"/>
      <use href="#pl-leaf" transform="translate(804 112) rotate(-35) scale(1)"/>
      <use href="#pl-leaf" transform="translate(764 134) rotate(120) scale(1.05)"/>
      <use href="#pl-leaf" transform="translate(744 123) rotate(-150) scale(.85)"/>
      <use href="#pl-leaf" transform="translate(722 128) rotate(170) scale(.85)"/>
      <use href="#pl-leaf" transform="translate(718 174) rotate(130) scale(.9)"/>
      <use href="#pl-leaf" transform="translate(700 196) rotate(40) scale(.85)"/>
    </g>
    <g fill="#3d6f6a">
      <use href="#pl-leaf" transform="translate(808 55) rotate(-95) scale(1.05)"/>
      <use href="#pl-leaf" transform="translate(763 69) rotate(-100) scale(.9)"/>
      <use href="#pl-leaf" transform="translate(786 120) rotate(75) scale(.95)"/>
      <use href="#pl-leaf" transform="translate(730 155) rotate(150) scale(.95)"/>
      <use href="#pl-leaf" transform="translate(732 156) rotate(100) scale(.8)"/>
      <use href="#pl-leaf" transform="translate(668 182) rotate(-70) scale(.75)"/>
    </g>
    <use href="#pl-leaf" transform="translate(690 214) rotate(25) scale(.7)" fill="var(--plate-vermilion)"/>
  </g>

  <g class="lyr s">
    <path d="M551 583 L565 578 C592 588 606 598 634 597 C642 597 642 604 632 606 C602 611 572 602 552 592 Z" fill="#16283b" opacity=".26"/>
    <ellipse cx="600" cy="601" rx="36" ry="7" fill="#16283b" opacity=".2"/>
    <path d="M208 556 L232 552 L250 560 L226 564 Z M244 556 L258 554 L268 560 L254 562 Z" fill="#16283b" opacity=".22"/>
    <g fill="#16324a" opacity=".13">
      <use href="#pl-leaf" transform="translate(806 392) rotate(28) scale(1.5)"/>
      <use href="#pl-leaf" transform="translate(846 412) rotate(70) scale(1.3)"/>
      <use href="#pl-leaf" transform="translate(778 424) rotate(-20) scale(1.2)"/>
      <use href="#pl-leaf" transform="translate(870 372) rotate(48) scale(1.4)"/>
      <use href="#pl-leaf" transform="translate(742 416) rotate(10) scale(1.1)"/>
    </g>
    <path d="M880 356 C852 380 820 396 770 430" fill="none" stroke="#16324a" stroke-width="5" opacity=".1" stroke-linecap="round"/>
    <g fill="none" stroke="#ffe3a6" stroke-linecap="round">
      <path d="M668 184 L744 168 L900 138" stroke-width="2" opacity=".5"/>
      <path d="M0 56 L252 124" stroke-width="1.8" opacity=".45"/>
      <path d="M288 472.3 L438 359.3" stroke-width="1.3" opacity=".7"/>
      <path d="M692 424 L900 406" stroke-width="1.6" opacity=".55"/>
      <path d="M246 94 L244 630" stroke-width="1.2" opacity=".4"/>
      <path d="M516 508 C520 492 533 482 549 480" stroke-width="1.8" opacity=".7"/>
      <path d="M566 484 C578 492 583 501 584 511" stroke-width="1.6" opacity=".7"/>
      <path d="M557 541 C559 547 560 556 562 566" stroke-width="1.2" opacity=".6"/>
      <path d="M691 170 L744 155 L900 114" stroke-width="1.3" opacity=".45"/>
    </g>
    <g fill="#fff0c4" opacity=".13">
      <path d="M684 168 L699 163 L699 640 L684 640 Z"/>
      <path d="M572 262 L584 257 L584 640 L572 640 Z"/>
    </g>
    <g fill="#8fb98b" opacity=".5">
      <use href="#pl-leaf" transform="translate(858 89) rotate(40) scale(.7)"/>
      <use href="#pl-leaf" transform="translate(828 100) rotate(115) scale(.7)"/>
      <use href="#pl-leaf" transform="translate(804 112) rotate(-35) scale(.65)"/>
      <use href="#pl-leaf" transform="translate(764 134) rotate(120) scale(.65)"/>
    </g>
    <rect x="0" y="0" width="900" height="640" fill="url(#pl-sunwash)" opacity=".45"/>
  </g>

  <g class="lyr r" fill="none" stroke="#e9eef2" stroke-linecap="round">
    <path stroke-width="1.5" opacity=".4" d="M60 30 l-11 44 M140 96 l-11 44 M232 148 l-11 44 M318 58 l-11 44 M420 112 l-11 44 M512 40 l-11 44 M604 136 l-11 44 M688 64 l-11 44 M790 120 l-11 44 M842 36 l-11 44 M96 232 l-11 44 M668 236 l-11 44 M760 300 l-11 44 M820 380 l-11 44 M60 420 l-11 44 M448 402 l-11 44 M614 520 l-11 44 M278 540 l-11 44 M836 520 l-11 44 M92 560 l-11 44 M420 616 l-11 44 M642 600 l-9 36"/>
    <path stroke-width="1.1" opacity=".28" d="M28 120 l-9 36 M190 60 l-9 36 M280 210 l-9 36 M470 210 l-9 36 M556 170 l-9 36 M720 150 l-9 36 M864 250 l-9 36 M120 330 l-9 36 M392 320 l-9 36 M520 560 l-9 36 M196 470 l-9 36 M884 420 l-9 36 M700 590 l-9 36 M340 380 l-9 36"/>
    <path stroke-width="1.4" opacity=".5" d="M296 562 q4 -2.5 8 0 M334 570 q4 -2.5 8 0 M520 462 q3 -2 6 0 M548 470 q3 -2 6 0 M238 514 q4 -2.5 8 0 M620 602 q4 -2.5 8 0"/>
  </g>

  <rect x="0" y="0" width="900" height="640" fill="url(#pl-grain)" opacity=".3"/>

  <g class="lyr c">
    <rect x="295" y="0" width="10" height="640" fill="var(--plate-paper)"/>
    <rect x="595" y="0" width="10" height="640" fill="var(--plate-paper)"/>
    <path d="M295.5 0V640 M304.5 0V640 M595.5 0V640 M604.5 0V640" stroke="#0b1124" stroke-width="1" opacity=".28"/>
  </g>
</svg>`;
}

const marks = {
  'tf-vpr': `<circle cx="44" cy="17" r="9" fill="var(--rust)"/><path d="M8 58 L26 36 M36 58 L31 36 M32 57 L29 44" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M14 36 Q32 39 50 36 M21 36 V26 Q21 21 27 21 H31" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="31" cy="21" r="2.4" fill="currentColor"/><path d="M42 45 h12 M47 51 h9" stroke="var(--rust)" stroke-width="2.2" stroke-linecap="round"/>`,
  'synergistic-learning': `<g fill="currentColor"><circle cx="18" cy="22" r="2.6"/><circle cx="28" cy="15" r="2.2"/><circle cx="37" cy="21" r="2.8"/><circle cx="22" cy="33" r="2.4"/><circle cx="33" cy="32" r="2.2"/><circle cx="44" cy="31" r="2.4"/><rect x="41" y="43" width="5" height="5"/><rect x="52" y="34" width="4.5" height="4.5"/></g><circle cx="28" cy="15" r="6.4" fill="none" stroke="var(--rust)" stroke-width="2"/><path d="M13 28 C17 42 34 46 46 39" fill="none" stroke="var(--rust)" stroke-width="2" stroke-linecap="round"/>`,
  'generative-recommendation': `<g fill="none" stroke="currentColor" stroke-width="2"><rect x="12" y="14" width="8" height="8"/><rect x="24" y="14" width="8" height="8"/><rect x="36" y="14" width="8" height="8"/><rect x="48" y="14" width="8" height="8"/><rect x="12" y="28" width="8" height="8"/><rect x="36" y="28" width="8" height="8"/><rect x="48" y="28" width="8" height="8"/><rect x="12" y="42" width="8" height="8"/><rect x="24" y="42" width="8" height="8"/><rect x="48" y="42" width="8" height="8"/></g><rect x="24" y="28" width="8" height="8" fill="var(--rust)"/><rect x="36" y="42" width="8" height="8" fill="currentColor"/>`,
  'fusion-track': `<circle cx="32" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="3 5"/><g fill="currentColor"><circle cx="20" cy="24" r="2.2"/><circle cx="34" cy="18" r="2.2"/><circle cx="45" cy="27" r="2.2"/><circle cx="41" cy="42" r="2.2"/><circle cx="26" cy="45" r="2.2"/></g><circle cx="32" cy="32" r="5" fill="none" stroke="var(--rust)" stroke-width="2"/><path d="M32 32 L44 20" stroke="var(--rust)" stroke-width="1.6"/><circle cx="44" cy="20" r="2.4" fill="var(--rust)"/>`,
  'job-matching': `<rect x="10" y="14" width="26" height="34" rx="1" fill="none" stroke="currentColor" stroke-width="2"/><path d="M18 24 h8 M18 31 h8 M18 38 h5" stroke="currentColor" stroke-width="2" opacity=".55"/><rect x="24" y="20" width="26" height="34" rx="1" fill="var(--paper)" stroke="currentColor" stroke-width="2"/><path d="M31 30 h13 M31 37 h13 M31 44 h8" stroke="currentColor" stroke-width="2"/><path d="M48 13 l2.6 2.6 L56 10" fill="none" stroke="var(--rust)" stroke-width="2.2" stroke-linecap="round"/>`,
  'major-intel': `<path d="M8 12 h30 a3 3 0 0 1 3 3 v14 a3 3 0 0 1 -3 3 h-18 l-8 7 v-7 h-4 a3 3 0 0 1 -3 -3 v-14 a3 3 0 0 1 3 -3 z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M17 20 h14 M17 26 h9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M30 34 h22 a3 3 0 0 1 3 3 v10 a3 3 0 0 1 -3 3 h-2 v6 l-7 -6 h-13 a3 3 0 0 1 -3 -3 v-10 a3 3 0 0 1 3 -3 z" fill="var(--paper)" stroke="currentColor" stroke-width="2"/><path d="M44 42 a3.4 3.4 0 1 1 4.6 3.2 c-1 .4 -1.6 1.1 -1.6 2.2 M46 51 v.2" fill="none" stroke="var(--rust)" stroke-width="2" stroke-linecap="round"/>`
};

export function entryMarkSvg(kind) {
  const body = marks[kind];
  if (!body) return '';
  return `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}
