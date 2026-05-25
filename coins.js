/**
 * coins.js - Embedded SVG assets and Mascot renderings
 * Contains high-fidelity vector drawings of Gold Coins, Plastic Coins, and Pilot Mascot
 */

const Coins = {
  // Ancient French Louis d'Or Gold Coin
  getGoldCoinSVG(size = 100) {
    return `
      <svg width="${size}" height="${size}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <!-- Outer gold metallic gradient -->
          <linearGradient id="gold-metal" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fffbcf" />
            <stop offset="25%" stop-color="#ffd700" />
            <stop offset="50%" stop-color="#cca600" />
            <stop offset="75%" stop-color="#ffd700" />
            <stop offset="100%" stop-color="#665300" />
          </linearGradient>
          <!-- Inner coin relief gradient -->
          <radialGradient id="gold-relief" cx="50%" cy="50%" r="50%" fx="30%" fy="30%">
            <stop offset="0%" stop-color="#fff5ab" />
            <stop offset="40%" stop-color="#ffd700" />
            <stop offset="85%" stop-color="#a68700" />
            <stop offset="100%" stop-color="#4d3e00" />
          </radialGradient>
          <!-- Dark gold for engraving depth -->
          <linearGradient id="gold-depth" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#544300" />
            <stop offset="100%" stop-color="#2a2100" />
          </linearGradient>
        </defs>

        <!-- Main Coin Body -->
        <circle cx="50" cy="50" r="48" fill="url(#gold-metal)" stroke="#544300" stroke-width="1.5" />
        <!-- Inner Border Lip -->
        <circle cx="50" cy="50" r="43" fill="url(#gold-relief)" stroke="#ffea75" stroke-width="1" />
        
        <!-- Ancient French Beaded Rim Pattern -->
        <circle cx="50" cy="50" r="40" fill="none" stroke="#a68700" stroke-width="1.5" stroke-dasharray="1.5, 3.5" />

        <!-- Ancient Engravings Group (Fleur-de-lis and text) -->
        <g transform="translate(0, 0)">
          <!-- Royal Latin Motto Inscriptions (Simulated) -->
          <path id="text-path-top" d="M 18 50 A 32 32 0 0 1 82 50" fill="none" />
          <path id="text-path-bottom" d="M 82 50 A 32 32 0 0 1 18 50" fill="none" />
          
          <!-- Latin: LUD.XV.D.G.FR.ET.NAV.REX (Louis XV, King of France and Navarre) -->
          <text font-family="'Times New Roman', serif" font-size="6.5" font-weight="bold" fill="#4d3e00" letter-spacing="1">
            <textPath href="#text-path-top" startOffset="50%" text-anchor="middle">
              LUD.XV.D.G.FR.ET.NAV.REX
            </textPath>
          </text>
          
          <text font-family="'Times New Roman', serif" font-size="6.5" font-weight="bold" fill="#4d3e00" letter-spacing="1">
            <textPath href="#text-path-bottom" startOffset="50%" text-anchor="middle">
              CHRS.REGN.VINC.IMP
            </textPath>
          </text>

          <!-- Inner Fleur-de-lis Ring boundary -->
          <circle cx="50" cy="50" r="23" fill="none" stroke="#806800" stroke-width="1" stroke-dasharray="3, 3" />

          <!-- Center Coat of Arms Shield/Fleur-de-lis -->
          <!-- We draw a stylized ancient French Fleur-de-lis -->
          <g transform="translate(50, 52) scale(0.6)">
            <!-- Central petal -->
            <path d="M 0 -22 C 3 -12 6 -6 8 0 C 8 7 4 11 0 11 C -4 11 -8 7 -8 0 C -6 -6 -3 -12 0 -22 Z" fill="#4d3e00" />
            <!-- Left petal -->
            <path d="M 0 -7 C -6 -7 -14 -6 -17 -1 C -20 4 -16 11 -12 11 C -7 11 -4 4 0 -2 C -1 -4 -1 -6 0 -7 Z" fill="#4d3e00" />
            <!-- Right petal -->
            <path d="M 0 -7 C 6 -7 14 -6 17 -1 C 20 4 16 11 12 11 C 7 11 4 4 0 -2 C 1 -4 1 -6 0 -7 Z" fill="#4d3e00" />
            <!-- Crossbar band -->
            <rect x="-10" y="-2" width="20" height="4" rx="1.5" fill="#ffd700" stroke="#4d3e00" stroke-width="1.5" />
            <!-- Base ribbon leaves -->
            <path d="M -7 3 C -10 8 -9 15 -5 16 C -2 17 -4 10 0 5 C -4 10 -2 17 5 16 C 9 15 10 8 7 3 Z" fill="#4d3e00" />
          </g>
        </g>
        
        <!-- Gloss Shimmer Overlay -->
        <path d="M 10 30 Q 50 15 90 30 Q 50 20 10 30 Z" fill="rgba(255,255,255,0.15)" />
      </svg>
    `;
  },

  // Premium Plastic Casino-style Coin
  getPlasticCoinSVG(size = 100) {
    return `
      <svg width="${size}" height="${size}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <!-- Cyan Plastic Gradient -->
          <linearGradient id="plastic-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#80f1ff" />
            <stop offset="50%" stop-color="#00c8ff" />
            <stop offset="100%" stop-color="#006c8a" />
          </linearGradient>
          <!-- Inner face shadow -->
          <radialGradient id="plastic-inner" cx="50%" cy="50%" r="50%">
            <stop offset="70%" stop-color="#004a5e" />
            <stop offset="100%" stop-color="#002b36" />
          </radialGradient>
          <!-- Stripe gradient -->
          <linearGradient id="stripe-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#ffffff" />
            <stop offset="100%" stop-color="#bceaff" />
          </linearGradient>
        </defs>

        <!-- Outer Ring -->
        <circle cx="50" cy="50" r="48" fill="url(#plastic-grad)" stroke="#003542" stroke-width="2" />

        <!-- 8 Casino Striped Inserts -->
        <g stroke="#003542" stroke-width="1.5">
          <!-- 12 o'clock -->
          <path d="M 45 2 L 55 2 L 54 12 L 46 12 Z" fill="url(#stripe-grad)" />
          <!-- 1:30 -->
          <path d="M 82 18 L 89 25 L 81 33 L 74 26 Z" fill="url(#stripe-grad)" />
          <!-- 3 o'clock -->
          <path d="M 98 45 L 98 55 L 88 54 L 88 46 Z" fill="url(#stripe-grad)" />
          <!-- 4:30 -->
          <path d="M 82 82 L 89 75 L 81 67 L 74 74 Z" fill="url(#stripe-grad)" />
          <!-- 6 o'clock -->
          <path d="M 45 98 L 55 98 L 54 88 L 46 88 Z" fill="url(#stripe-grad)" />
          <!-- 7:30 -->
          <path d="M 18 82 L 11 75 L 19 67 L 26 74 Z" fill="url(#stripe-grad)" />
          <!-- 9 o'clock -->
          <path d="M 2 45 L 2 55 L 12 54 L 12 46 Z" fill="url(#stripe-grad)" />
          <!-- 10:30 -->
          <path d="M 18 18 L 11 25 L 19 33 L 26 26 Z" fill="url(#stripe-grad)" />
        </g>

        <!-- Inner Groove Circle -->
        <circle cx="50" cy="50" r="36" fill="url(#plastic-inner)" stroke="#001d24" stroke-width="1.5" />
        
        <!-- White Ring Accent -->
        <circle cx="50" cy="50" r="30" fill="none" stroke="rgba(255, 255, 255, 0.2)" stroke-width="1" stroke-dasharray="4, 4" />

        <!-- Center Aviation Design (Propeller & 3D text) -->
        <g transform="translate(50, 50)">
          <!-- Propeller -->
          <path d="M -18 -3 L 18 3 C 24 0 24 -6 18 -3 L -18 3 C -24 0 -24 -6 -18 -3 Z" fill="rgba(255, 255, 255, 0.15)" transform="rotate(45)" />
          <path d="M -18 -3 L 18 3 C 24 0 24 -6 18 -3 L -18 3 C -24 0 -24 -6 -18 -3 Z" fill="rgba(255, 255, 255, 0.15)" transform="rotate(-45)" />
          
          <circle cx="0" cy="0" r="14" fill="#007d9c" stroke="#003542" stroke-width="1" />
          <!-- Wings logo -->
          <path d="M -12 -2 C -6 -5 6 -5 12 -2 C 9 2 -9 2 -12 -2 Z" fill="#80f1ff" />
          <circle cx="0" cy="0" r="5" fill="#fff" />
        </g>
        
        <!-- Plastic Glossy Glare -->
        <path d="M 15 25 Q 50 10 85 25 A 38 38 0 0 0 15 25 Z" fill="rgba(255, 255, 255, 0.15)" />
      </svg>
    `;
  },

  /**
   * Colorful, attractive pilot mascot - Captain Jack.
   * Can render different expressions: "IDLE", "TAKE_OFF", "WIN", "LOSE", "TOP_UP"
   */
  getMascotSVG(expression = "IDLE", size = 130) {
    let eyes = "";
    let mouth = "";
    let eyebrows = "";
    let cheeks = "";
    let accessories = "";
    let backgroundGlow = "#007aff";

    switch (expression) {
      case "TAKE_OFF":
        // Determined look, smiling slightly, goggles down on eyes
        backgroundGlow = "#ff9500";
        eyebrows = `
          <path d="M 38 35 Q 48 30 54 36" stroke="#4a2c00" stroke-width="3" fill="none" stroke-linecap="round" />
          <path d="M 82 35 Q 72 30 66 36" stroke="#4a2c00" stroke-width="3" fill="none" stroke-linecap="round" />
        `;
        // Goggles covering eyes with flight reflection
        eyes = `
          <!-- Left Lens -->
          <rect x="36" y="38" width="22" height="18" rx="6" fill="#00ddff" stroke="#222" stroke-width="2" />
          <path d="M 39 41 L 52 51" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity="0.6" />
          <!-- Right Lens -->
          <rect x="62" y="38" width="22" height="18" rx="6" fill="#00ddff" stroke="#222" stroke-width="2" />
          <path d="M 65 41 L 78 51" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity="0.6" />
          <!-- Strap middle -->
          <rect x="58" y="44" width="4" height="6" fill="#111" />
        `;
        mouth = `<path d="M 44 72 Q 50 78 56 72" stroke="#4a0e00" stroke-width="3.5" fill="none" stroke-linecap="round" />`;
        break;

      case "WIN":
        // Extremely happy, huge smile, thumbs up, stars in eyes
        backgroundGlow = "#34c759";
        eyebrows = `
          <path d="M 34 32 Q 44 26 54 30" stroke="#4a2c00" stroke-width="3" fill="none" stroke-linecap="round" />
          <path d="M 86 32 Q 76 26 66 30" stroke="#4a2c00" stroke-width="3" fill="none" stroke-linecap="round" />
        `;
        // Laughing eyes
        eyes = `
          <path d="M 38 46 Q 45 38 52 46" stroke="#222" stroke-width="3.5" fill="none" stroke-linecap="round" />
          <path d="M 68 46 Q 75 38 82 46" stroke="#222" stroke-width="3.5" fill="none" stroke-linecap="round" />
        `;
        // Rosy cheeks
        cheeks = `
          <circle cx="35" cy="56" r="6" fill="#ff4f70" opacity="0.4" />
          <circle cx="85" cy="56" r="6" fill="#ff4f70" opacity="0.4" />
        `;
        // Big open smile with tongue
        mouth = `
          <path d="M 42 66 Q 50 82 58 66 Z" fill="#8a1800" stroke="#4a0e00" stroke-width="2.5" />
          <path d="M 46 72 Q 50 78 54 72" fill="#ff6b8b" />
        `;
        // Thumbs up in accessory corner
        accessories = `
          <g transform="translate(90, 85) rotate(-10)">
            <circle cx="10" cy="10" r="14" fill="#34c759" stroke="#fff" stroke-width="1.5" />
            <!-- Thumbs icon -->
            <path d="M 6 13 C 6 13 4 10 4 8 C 4 6 6 5 7 5 C 8 5 8 7 8 7 C 8 7 7 3 9 2 C 10.5 1.5 12 3 12 6 C 12 7 13 8 14 8 C 15 8 16 9 16 10 C 16 11 15 12 14 12 L 11 12 C 10 12 9 14 8 14 Z" fill="#ffe0b2" stroke="#4a2c00" stroke-width="1" />
          </g>
        `;
        break;

      case "LOSE":
        // Shocked, wide eyes, downward mouth, sweat droplet
        backgroundGlow = "#ff3b30";
        eyebrows = `
          <path d="M 34 26 Q 44 32 54 30" stroke="#4a2c00" stroke-width="3" fill="none" stroke-linecap="round" />
          <path d="M 86 26 Q 76 32 66 30" stroke="#4a2c00" stroke-width="3" fill="none" stroke-linecap="round" />
        `;
        // Wide circle eyes
        eyes = `
          <circle cx="45" cy="46" r="8" fill="#fff" stroke="#222" stroke-width="2" />
          <circle cx="45" cy="46" r="3.5" fill="#000" />
          <circle cx="75" cy="46" r="8" fill="#fff" stroke="#222" stroke-width="2" />
          <circle cx="75" cy="46" r="3.5" fill="#000" />
          <path d="M 48 43 L 49 43" stroke="#fff" stroke-width="1" />
        `;
        // Shocked mouth
        mouth = `<circle cx="60" cy="70" r="7" fill="#4a0e00" />`;
        // Sweat droplet
        accessories = `
          <path d="M 24 35 C 24 35 20 40 20 43 C 20 46 22 47 24 47 C 26 47 28 46 28 43 C 28 40 24 35 24 35 Z" fill="#00d4ff" opacity="0.8" />
        `;
        break;

      case "TOP_UP":
        // Cool sunglasses, money signs in background, happy grin
        backgroundGlow = "#ffd700";
        eyebrows = `
          <path d="M 35 30 Q 45 26 53 31" stroke="#4a2c00" stroke-width="3" fill="none" stroke-linecap="round" />
          <path d="M 85 30 Q 75 26 67 31" stroke="#4a2c00" stroke-width="3" fill="none" stroke-linecap="round" />
        `;
        // Gold tinted Aviator Sunglasses
        eyes = `
          <!-- Left Glass Lens -->
          <path d="M 32 38 Q 45 34 56 38 C 58 45 52 56 42 54 C 33 52 30 45 32 38 Z" fill="url(#gold-metal)" stroke="#222" stroke-width="2" />
          <path d="M 36 41 L 46 51" stroke="#fff" stroke-width="2" opacity="0.6" />
          <!-- Right Glass Lens -->
          <path d="M 88 38 Q 75 34 64 38 C 62 45 68 56 78 54 C 87 52 90 45 88 38 Z" fill="url(#gold-metal)" stroke="#222" stroke-width="2" />
          <path d="M 68 41 L 78 51" stroke="#fff" stroke-width="2" opacity="0.6" />
          <!-- Bridge -->
          <path d="M 56 39 H 64" stroke="#111" stroke-width="3.5" />
        `;
        // Big confident smirk
        mouth = `<path d="M 44 66 Q 54 74 64 64" stroke="#4a0e00" stroke-width="3.5" fill="none" stroke-linecap="round" />`;
        // Flying gold coins in background
        accessories = `
          <g transform="translate(10, 75) scale(0.35)">
            ${Coins.getGoldCoinSVG(50)}
          </g>
          <g transform="translate(95, 20) scale(0.3)">
            ${Coins.getGoldCoinSVG(50)}
          </g>
        `;
        break;

      case "IDLE":
      default:
        // Friendly pilot smiling, goggles up on leather helmet
        eyebrows = `
          <path d="M 36 32 Q 45 28 54 32" stroke="#4a2c00" stroke-width="2.5" fill="none" stroke-linecap="round" />
          <path d="M 84 32 Q 75 28 66 32" stroke="#4a2c00" stroke-width="2.5" fill="none" stroke-linecap="round" />
        `;
        // Happy twinkling eyes
        eyes = `
          <circle cx="45" cy="46" r="5" fill="#222" />
          <circle cx="43" cy="44" r="1.5" fill="#fff" />
          <circle cx="75" cy="46" r="5" fill="#222" />
          <circle cx="73" cy="44" r="1.5" fill="#fff" />
        `;
        // Cheerful smile
        mouth = `<path d="M 44 66 Q 60 78 76 66" stroke="#4a0e00" stroke-width="3.5" fill="none" stroke-linecap="round" />`;
        break;
    }

    return `
      <svg width="${size}" height="${size}" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="mascot-bg" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="${backgroundGlow}" stop-opacity="0.3" />
            <stop offset="100%" stop-color="#000" stop-opacity="0" />
          </radialGradient>
          <linearGradient id="skin" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#ffe0b2" />
            <stop offset="100%" stop-color="#ffb74d" />
          </linearGradient>
          <linearGradient id="helmet" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#6d4c41" />
            <stop offset="50%" stop-color="#4e342e" />
            <stop offset="100%" stop-color="#3e2723" />
          </linearGradient>
          <linearGradient id="jacket" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#8d6e63" />
            <stop offset="100%" stop-color="#5d4037" />
          </linearGradient>
          <!-- Outer gold metallic gradient for sunglasses if needed -->
          <linearGradient id="gold-metal" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fffbcf" />
            <stop offset="50%" stop-color="#ffd700" />
            <stop offset="100%" stop-color="#a68700" />
          </linearGradient>
        </defs>

        <!-- Ambient Backdrop Light -->
        <circle cx="60" cy="60" r="58" fill="url(#mascot-bg)" />

        <!-- 1. Leather Aviator Jacket Shoulders -->
        <path d="M 20 110 C 20 90 35 85 60 85 C 85 85 100 90 100 110 Z" fill="url(#jacket)" stroke="#3e2723" stroke-width="2" />
        <!-- White fur collar -->
        <path d="M 40 86 Q 60 98 80 86 Q 70 85 60 85 Z" fill="#fafafa" stroke="#d5d5d5" stroke-width="1" />
        <path d="M 30 88 C 30 88 38 82 45 86 C 50 88 55 96 60 96 C 65 96 70 88 75 86 C 82 82 90 88 90 88 C 85 96 75 102 60 102 C 45 102 35 96 30 88 Z" fill="#f0f0f0" />

        <!-- 2. Main Neck -->
        <rect x="50" y="70" width="20" height="20" fill="url(#skin)" stroke="#d84315" stroke-width="0.5" />

        <!-- 3. Helmet ear-flaps (Back Layer of Face) -->
        <path d="M 28 50 C 24 62 25 76 33 80 Q 36 82 38 74 Z" fill="url(#helmet)" stroke="#2d1c18" stroke-width="1.5" />
        <path d="M 92 50 C 96 62 95 76 87 80 Q 84 82 82 74 Z" fill="url(#helmet)" stroke="#2d1c18" stroke-width="1.5" />
        <!-- Strap buckle chin -->
        <path d="M 38 80 Q 60 92 82 80" fill="none" stroke="#2d1c18" stroke-width="4" stroke-linecap="round" />

        <!-- 4. Pilot Face Base -->
        <circle cx="60" cy="56" r="30" fill="url(#skin)" stroke="#cc7a00" stroke-width="1" />
        
        <!-- Nose -->
        <path d="M 60 52 Q 57 60 60 62 Q 63 60 60 52" fill="#ffb74d" stroke="#e65100" stroke-width="1" />

        <!-- 5. Eyebrows & Eyes & Mouth -->
        ${eyebrows}
        ${eyes}
        ${cheeks}
        ${mouth}

        <!-- 6. Leather Helmet Top Cap -->
        <path d="M 28 50 C 28 20 92 20 92 50 C 92 50 85 45 60 45 C 35 45 28 50 28 50 Z" fill="url(#helmet)" stroke="#2d1c18" stroke-width="2" />
        <!-- Helmet seam lines -->
        <path d="M 60 20 V 45" stroke="#222" stroke-width="1.5" stroke-dasharray="2, 2" />

        <!-- 7. Goggles on Forehead (Only if not TAKEOFF/Covering eyes) -->
        ${expression !== "TAKE_OFF" ? `
          <g transform="translate(0, -6)">
            <!-- Goggle strap -->
            <path d="M 28 42 C 28 42 40 40 60 40 C 80 40 92 42 92 42" fill="none" stroke="#111" stroke-width="5" />
            <!-- Goggle Left Frame -->
            <circle cx="46" cy="38" r="11" fill="#444" stroke="#111" stroke-width="2" />
            <circle cx="46" cy="38" r="8" fill="url(#gold-metal)" />
            <path d="M 41 33 L 51 43" stroke="#fff" stroke-width="2" opacity="0.6" />
            <!-- Goggle Right Frame -->
            <circle cx="74" cy="38" r="11" fill="#444" stroke="#111" stroke-width="2" />
            <circle cx="74" cy="38" r="8" fill="url(#gold-metal)" />
            <path d="M 69 33 L 79 43" stroke="#fff" stroke-width="2" opacity="0.6" />
            <!-- Connector -->
            <rect x="55" y="36" width="10" height="4" fill="#111" />
          </g>
        ` : ""}

        <!-- Accessories Overlay -->
        ${accessories}
      </svg>
    `;
  }
};
