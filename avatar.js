// Edding-Scribble SVG Avatar Generator
// Unterstützt: Geschlecht/Typ, Gesichtsform, Gesichtsausdruck, Hautfarbe,
// Frisur, Haarfarbe, Bart, Brille, Hut, Shirt-Farbe

const AVATAR_CONFIG = {
  genders: [
    { id: "neutral", label: "Neutral", icon: "🙂" },
    { id: "feminine", label: "Feminin", icon: "👩" },
    { id: "masculine", label: "Maskulin", icon: "👨" }
  ],
  faceShapes: [
    { id: "round", label: "Rund" },
    { id: "oval", label: "Oval" },
    { id: "square", label: "Markant" }
  ],
  expressions: [
    { id: "smile", label: "Lächeln" },
    { id: "grin", label: "Grinsen" },
    { id: "wink", label: "Zwinkern" },
    { id: "cool", label: "Cool" }
  ],
  hairs: [
    { id: "short", label: "Kurz" },
    { id: "curly", label: "Lockig" },
    { id: "long", label: "Lang" },
    { id: "spiky", label: "Wuschelig" },
    { id: "bob", label: "Bob" },
    { id: "bald", label: "Glatze" }
  ],
  beards: [
    { id: "none", label: "Keiner" },
    { id: "stubble", label: "3-Tage" },
    { id: "full", label: "Vollbart" },
    { id: "mustache", label: "Schnauzer" },
    { id: "goatee", label: "Ziegenbart" }
  ],
  glasses: [
    { id: "none", label: "Keine" },
    { id: "round", label: "Rund" },
    { id: "square", label: "Eckig" },
    { id: "sunglasses", label: "Sonnenbrille" }
  ],
  hats: [
    { id: "none", label: "Keiner" },
    { id: "cap", label: "Cap" },
    { id: "beanie", label: "Beanie" },
    { id: "pirate", label: "Piratenhut" },
    { id: "crown", label: "Krone" },
    { id: "wizard", label: "Zauberhut" }
  ],
  skins: ["#fde6d2", "#f5cba7", "#e0ac69", "#c68642", "#8d5524"],
  hairColors: ["#27272a", "#713f12", "#b45309", "#facc15", "#dc2626", "#64748b", "#3b82f6"],
  shirtColors: ["#60a5fa", "#fb923c", "#4ade80", "#c084fc", "#f87171", "#2dd4bf"]
};

function defaultAvatar(preset = 0) {
  if (preset === 1) {
    return {
      gender: "feminine",
      faceShape: "oval",
      expression: "smile",
      skin: "#f5cba7",
      hair: "long",
      hairColor: "#713f12",
      beard: "none",
      glasses: "round",
      hat: "beanie",
      shirtColor: "#fb923c"
    };
  }
  return {
    gender: "masculine",
    faceShape: "round",
    expression: "grin",
    skin: "#fde6d2",
    hair: "spiky",
    hairColor: "#27272a",
    beard: "stubble",
    glasses: "none",
    hat: "cap",
    shirtColor: "#60a5fa"
  };
}

function randomAvatar() {
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  return {
    gender: pick(AVATAR_CONFIG.genders).id,
    faceShape: pick(AVATAR_CONFIG.faceShapes).id,
    expression: pick(AVATAR_CONFIG.expressions).id,
    skin: pick(AVATAR_CONFIG.skins),
    hair: pick(AVATAR_CONFIG.hairs).id,
    hairColor: pick(AVATAR_CONFIG.hairColors),
    beard: pick(AVATAR_CONFIG.beards).id,
    glasses: pick(AVATAR_CONFIG.glasses).id,
    hat: pick(AVATAR_CONFIG.hats).id,
    shirtColor: pick(AVATAR_CONFIG.shirtColors)
  };
}

function renderAvatarSVG(a) {
  const ink = "#18181b";

  // Back hair for long / bob
  let backHair = "";
  if (a.hair === "long") {
    backHair = `<path d="M26 52 C20 85, 22 108, 30 116 L90 116 C98 108, 100 85, 94 52 Z" fill="${a.hairColor}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round"/>`;
  } else if (a.hair === "bob") {
    backHair = `<path d="M24 55 C20 78, 26 94, 34 94 L86 94 C94 94, 100 78, 96 55 Z" fill="${a.hairColor}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round"/>`;
  }

  // Face shape
  let face = "";
  if (a.faceShape === "square") {
    face = `<rect x="30" y="34" width="60" height="62" rx="18" fill="${a.skin}" stroke="${ink}" stroke-width="3.5"/>`;
  } else if (a.faceShape === "oval") {
    face = `<ellipse cx="60" cy="64" rx="28" ry="33" fill="${a.skin}" stroke="${ink}" stroke-width="3.5"/>`;
  } else {
    face = `<circle cx="60" cy="64" r="30" fill="${a.skin}" stroke="${ink}" stroke-width="3.5"/>`;
  }

  // Ears
  const ears = `
    <circle cx="30" cy="64" r="7" fill="${a.skin}" stroke="${ink}" stroke-width="3"/>
    <circle cx="90" cy="64" r="7" fill="${a.skin}" stroke="${ink}" stroke-width="3"/>
  `;

  // Gender subtle details (eyelashes / jawline)
  const lashes = a.gender === "feminine"
    ? `<path d="M42 56 L38 52 M45 55 L44 50 M78 56 L82 52 M75 55 L76 50" stroke="${ink}" stroke-width="2.5" stroke-linecap="round"/>`
    : "";

  // Eyes & Expression
  let eyes = "";
  if (a.expression === "wink") {
    eyes = `
      <circle cx="48" cy="61" r="4" fill="${ink}"/>
      <path d="M68 62 Q73 56 78 62" fill="none" stroke="${ink}" stroke-width="3.5" stroke-linecap="round"/>
    `;
  } else if (a.expression === "cool") {
    eyes = `
      <path d="M42 60 L54 60" stroke="${ink}" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M66 60 L78 60" stroke="${ink}" stroke-width="3.5" stroke-linecap="round"/>
    `;
  } else {
    eyes = `
      <circle cx="48" cy="61" r="4.5" fill="${ink}"/>
      <circle cx="49.5" cy="59.5" r="1.4" fill="#fff"/>
      <circle cx="72" cy="61" r="4.5" fill="${ink}"/>
      <circle cx="73.5" cy="59.5" r="1.4" fill="#fff"/>
    `;
  }

  // Mouth
  let mouth = "";
  if (a.expression === "grin") {
    mouth = `<path d="M46 74 Q60 90 74 74 Z" fill="#fff" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>`;
  } else {
    mouth = `<path d="M49 76 Q60 85 71 76" fill="none" stroke="${ink}" stroke-width="3.5" stroke-linecap="round"/>`;
  }

  // Eyebrows & Nose
  const brows = `
    <path d="M42 50 Q48 46 54 50" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
    <path d="M66 50 Q72 46 78 50" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
    <path d="M60 64 Q57 69 61 70" fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round"/>
  `;

  // Beard
  let beard = "";
  if (a.beard === "stubble") {
    beard = `<path d="M42 78 Q60 98 78 78" fill="none" stroke="${ink}" stroke-width="2.5" stroke-dasharray="2 5" stroke-linecap="round"/>`;
  } else if (a.beard === "full") {
    beard = `<path d="M32 69 C32 95, 48 100, 60 100 C72 100, 88 95, 88 69 C80 82, 40 82, 32 69 Z" fill="${a.hairColor}" stroke="${ink}" stroke-width="3.2" stroke-linejoin="round"/>`;
  } else if (a.beard === "mustache") {
    beard = `<path d="M45 73 Q53 67 60 72 Q67 67 75 73 Q67 77 60 74 Q53 77 45 73 Z" fill="${a.hairColor}" stroke="${ink}" stroke-width="2.5"/>`;
  } else if (a.beard === "goatee") {
    beard = `<path d="M51 82 Q60 96 69 82 Q60 87 51 82 Z" fill="${a.hairColor}" stroke="${ink}" stroke-width="2.5"/>`;
  }

  // Front hair
  let frontHair = "";
  if (a.hair === "short") {
    frontHair = `<path d="M31 54 C30 30, 90 30, 89 54 C80 42, 40 42, 31 54 Z" fill="${a.hairColor}" stroke="${ink}" stroke-width="3.2" stroke-linejoin="round"/>`;
  } else if (a.hair === "spiky") {
    frontHair = `<path d="M31 52 L34 32 L46 39 L55 24 L65 37 L77 28 L82 40 L90 48 C78 40, 42 40, 31 52 Z" fill="${a.hairColor}" stroke="${ink}" stroke-width="3.2" stroke-linejoin="round"/>`;
  } else if (a.hair === "curly") {
    frontHair = `
      <circle cx="38" cy="40" r="10" fill="${a.hairColor}" stroke="${ink}" stroke-width="3"/>
      <circle cx="52" cy="34" r="11" fill="${a.hairColor}" stroke="${ink}" stroke-width="3"/>
      <circle cx="68" cy="34" r="11" fill="${a.hairColor}" stroke="${ink}" stroke-width="3"/>
      <circle cx="82" cy="40" r="10" fill="${a.hairColor}" stroke="${ink}" stroke-width="3"/>
    `;
  } else if (a.hair === "long" || a.hair === "bob") {
    frontHair = `<path d="M31 52 C32 30, 88 30, 89 52 C78 38, 42 42, 31 52 Z" fill="${a.hairColor}" stroke="${ink}" stroke-width="3.2" stroke-linejoin="round"/>`;
  }

  // Glasses
  let glasses = "";
  if (a.glasses === "round") {
    glasses = `
      <circle cx="48" cy="61" r="9.5" fill="rgba(255,255,255,0.25)" stroke="${ink}" stroke-width="3"/>
      <circle cx="72" cy="61" r="9.5" fill="rgba(255,255,255,0.25)" stroke="${ink}" stroke-width="3"/>
      <line x1="57.5" y1="61" x2="62.5" y2="61" stroke="${ink}" stroke-width="3"/>
    `;
  } else if (a.glasses === "square") {
    glasses = `
      <rect x="38" y="52" width="19" height="17" rx="3" fill="rgba(255,255,255,0.25)" stroke="${ink}" stroke-width="3"/>
      <rect x="63" y="52" width="19" height="17" rx="3" fill="rgba(255,255,255,0.25)" stroke="${ink}" stroke-width="3"/>
      <line x1="57" y1="60" x2="63" y2="60" stroke="${ink}" stroke-width="3"/>
    `;
  } else if (a.glasses === "sunglasses") {
    glasses = `
      <rect x="38" y="52" width="20" height="16" rx="5" fill="#18181b" stroke="${ink}" stroke-width="3"/>
      <rect x="62" y="52" width="20" height="16" rx="5" fill="#18181b" stroke="${ink}" stroke-width="3"/>
      <line x1="58" y1="59" x2="62" y2="59" stroke="${ink}" stroke-width="3"/>
      <line x1="42" y1="56" x2="48" y2="56" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
      <line x1="66" y1="56" x2="72" y2="56" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
    `;
  }

  // Hat
  let hat = "";
  if (a.hat === "cap") {
    hat = `
      <path d="M29 44 C30 18, 90 18, 91 44 Z" fill="#3b82f6" stroke="${ink}" stroke-width="3.5"/>
      <path d="M24 44 L98 44 Q90 50 60 47 Q30 50 24 44 Z" fill="#1d4ed8" stroke="${ink}" stroke-width="3"/>
    `;
  } else if (a.hat === "beanie") {
    hat = `
      <path d="M30 46 C30 16, 90 16, 90 46 Z" fill="#f97316" stroke="${ink}" stroke-width="3.5"/>
      <rect x="27" y="40" width="66" height="10" rx="5" fill="#ea580c" stroke="${ink}" stroke-width="3"/>
    `;
  } else if (a.hat === "pirate") {
    hat = `
      <path d="M20 44 Q60 4 100 44 Q60 36 20 44 Z" fill="#27272a" stroke="${ink}" stroke-width="3.5"/>
      <circle cx="60" cy="30" r="6" fill="#fef08a" stroke="${ink}" stroke-width="2"/>
    `;
  } else if (a.hat === "crown") {
    hat = `
      <path d="M34 40 L34 18 L48 28 L60 12 L72 28 L86 18 L86 40 Z" fill="#facc15" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round"/>
    `;
  } else if (a.hat === "wizard") {
    hat = `
      <ellipse cx="60" cy="40" rx="38" ry="8" fill="#7e22ce" stroke="${ink}" stroke-width="3.5"/>
      <path d="M38 40 L60 4 L82 40 Z" fill="#9333ea" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round"/>
    `;
  }

  // Shoulders / Shirt
  const shirt = `
    <path d="M18 120 C18 96, 40 94, 60 94 C80 94, 102 96, 102 120 Z" fill="${a.shirtColor}" stroke="${ink}" stroke-width="3.5"/>
  `;

  return `
    <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="120" height="120" fill="#f0f9ff"/>
      ${backHair}
      ${shirt}
      ${ears}
      ${face}
      ${beard}
      ${lashes}
      ${eyes}
      ${brows}
      ${mouth}
      ${glasses}
      ${frontHair}
      ${hat}
    </svg>
  `;
}

// Avatare anderer Spieler kommen aus der gemeinsamen Tabelle: nur bekannte Werte zulassen
const AVATAR_FELDER = { gender: "genders", faceShape: "faceShapes", expression: "expressions", hair: "hairs", beard: "beards", glasses: "glasses", hat: "hats", skin: "skins", hairColor: "hairColors", shirtColor: "shirtColors" };
function cleanAvatar(a) {
  const out = defaultAvatar(0);
  for (const k in AVATAR_FELDER) {
    const ok = AVATAR_CONFIG[AVATAR_FELDER[k]].map(x => x.id || x);
    if (a && ok.includes(a[k])) out[k] = a[k];
  }
  return out;
}
// Fester Start-Avatar je Spieler, bis er sich selbst einen baut
function seedAvatar(n) {
  const pick = (arr, d) => { const x = arr[Math.floor(n / d) % arr.length]; return x.id || x; };
  const c = AVATAR_CONFIG;
  return { gender: "neutral", faceShape: pick(c.faceShapes, 3), expression: pick(c.expressions.slice(0, 3), 7), skin: pick(c.skins, 11), hair: pick(c.hairs.slice(0, 5), 23), hairColor: pick(c.hairColors, 41), beard: "none", glasses: "none", hat: "none", shirtColor: pick(c.shirtColors, 97) };
}
