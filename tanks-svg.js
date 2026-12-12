// 超重型机械巨兽坦克 SVG 角色库（参考 Valhalla Toons / Gerand 经典多炮塔巨兽画风）

window.PAINT_THEMES = [
  { id: 'classic', name: '原版涂装', cost: 0, primary: '#6B8E23', dark: '#3F5219', accent: '#A3C447', glow: '#38BDF8' },
  { id: 'steel', name: '银灰战列', cost: 60, primary: '#94A3B8', dark: '#475569', accent: '#E2E8F0', glow: '#F43F5E' },
  { id: 'desert', name: '沙漠风暴', cost: 90, primary: '#D97706', dark: '#78350F', accent: '#FCD34D', glow: '#FDE047' },
  { id: 'crimson', name: '暗红钢铁', cost: 130, primary: '#B91C1C', dark: '#5C1111', accent: '#F87171', glow: '#FB923C' },
  { id: 'neon', name: '雷霆暗紫', cost: 180, primary: '#6D28D9', dark: '#3B0764', accent: '#C084FC', glow: '#22D3EE' },
  { id: 'gold', name: '王者黄金', cost: 260, primary: '#CA8A04', dark: '#713F12', accent: '#FEF08A', glow: '#FFFFFF' }
];

window.AMMO_EFFECTS = [
  { id: 'plasma', name: '重装穿甲弹', icon: '🔵', cost: 0, color: '#38BDF8', trail: '#0284C7', desc: '经典高爆穿甲主炮弹' },
  { id: 'fire', name: '烈焰流星炮', icon: '🔥', cost: 80, color: '#FB923C', trail: '#DC2626', desc: '炽热火球爆裂冲击' },
  { id: 'lightning', name: '雷霆闪电束', icon: '⚡', cost: 140, color: '#FDE047', trail: '#7C3AED', desc: '高压电弧瞬间击穿' },
  { id: 'frost', name: '冰霜寒晶弹', icon: '❄️', cost: 200, color: '#67E8F9', trail: '#0891B2', desc: '冰晶爆散冻结怪兽' },
  { id: 'rainbow', name: '彩虹超级激光', icon: '🌈', cost: 300, color: '#F472B6', trail: '#FACC15', desc: '全炮塔炫彩激光齐射' }
];

window.HERO_TANKS = [
  {
    id: 'morgan',
    name: '摩根巨兽堡垒',
    enName: 'MORGAN-44',
    badge: '初始主力',
    unlockLevels: 0,
    unlockGears: 0,
    desc: '经典金字塔多层多炮塔钢铁堡垒！配备火箭巢、粗口主炮与三段巨型履带！',
    barrels: 3
  },
  {
    id: 'karl44',
    name: '卡尔44',
    enName: 'KARL-44',
    badge: '人气王牌',
    unlockLevels: 3,
    unlockGears: 100,
    desc: '超重型银灰钢铁巨兽！獠牙巨炮、四座立式巨型炮塔与满身侧舷副炮！',
    barrels: 4
  },
  {
    id: 'maus',
    name: '重装鼠式巨无霸',
    enName: 'MEGA MAUS',
    badge: '钢铁壁垒',
    unlockLevels: 10,
    unlockGears: 260,
    desc: '超厚重双层堡垒装甲，一炮震天动地！',
    barrels: 3
  },
  {
    id: 'volt',
    name: '闪电堡垒战车',
    enName: 'VOLT-44',
    badge: '电弧先锋',
    unlockLevels: 20,
    unlockGears: 450,
    desc: '高能电磁多炮塔巨兽，专克怪兽能量护盾！',
    barrels: 3
  },
  {
    id: 'pyro',
    name: '烈焰卡尔巨炮',
    enName: 'PYRO-KARL',
    badge: '爆裂火神',
    unlockLevels: 35,
    unlockGears: 750,
    desc: '赤红獠牙巨炮喷射炽热熔岩，所向披靡！',
    barrels: 4
  },
  {
    id: 'frost',
    name: '极寒巨兽要塞',
    enName: 'FROST-44',
    badge: '极寒战神',
    unlockLevels: 55,
    unlockGears: 1100,
    desc: '冰晶重甲多炮塔战舰，冷静精准锁定每一个目标！',
    barrels: 4
  },
  {
    id: 'titan',
    name: '黄金钢铁巨神',
    enName: 'TITAN-MAX',
    badge: '终极元帅',
    unlockLevels: 80,
    unlockGears: 1600,
    desc: '传说级黄金三层堡垒巨神，全炮塔彩虹激光毁天灭地！',
    barrels: 5
  }
];

window.BOSS_TANKS = {
  dozra: {
    id: 'dozra',
    name: '多兹拉怪兽',
    enName: 'DOZRA MONSTER',
    hull: '#9AA5B1',
    hullDark: '#64748B',
    accent: '#475569',
    eye: '#FACC15',
    mouth: '#DC2626',
    style: 'dozra'
  },
  roller: {
    id: 'roller',
    name: '暗钢卡尔巨怪',
    enName: 'DARK KARL',
    hull: '#64748B',
    hullDark: '#334155',
    accent: '#EF4444',
    eye: '#EF4444',
    mouth: '#F97316',
    style: 'karl_boss'
  },
  turret: {
    id: 'turret',
    name: '钢铁巨尾恐龙',
    enName: 'STEEL DOZRA',
    hull: '#7C8794',
    hullDark: '#475569',
    accent: '#A855F7',
    eye: '#FDE047',
    mouth: '#E11D48',
    style: 'dozra'
  },
  frost_boss: {
    id: 'frost_boss',
    name: '极寒多兹拉',
    enName: 'FROST DOZRA',
    hull: '#38BDF8',
    hullDark: '#0369A1',
    accent: '#BAE6FD',
    eye: '#FEF08A',
    mouth: '#0284C7',
    style: 'dozra'
  },
  magma: {
    id: 'magma',
    name: '熔岩卡尔巨兽',
    enName: 'MAGMA KARL',
    hull: '#991B1B',
    hullDark: '#450A0A',
    accent: '#F97316',
    eye: '#FACC15',
    mouth: '#FB923C',
    style: 'karl_boss'
  },
  dozra_king: {
    id: 'dozra_king',
    name: '超级多兹拉魔王',
    enName: 'KING DOZRA',
    hull: '#581C87',
    hullDark: '#2E1065',
    accent: '#FACC15',
    eye: '#22D3EE',
    mouth: '#F43F5E',
    style: 'dozra'
  }
};

function getHeroPalette(tankId, paintId) {
  if (paintId && paintId !== 'classic') {
    const found = window.PAINT_THEMES.find(p => p.id === paintId);
    if (found) return found;
  }
  const map = {
    morgan: { primary: '#7A9A3A', dark: '#4B6320', accent: '#A8C65B', glow: '#F97316' }, // 图3 经典橄榄绿
    karl44: { primary: '#B8C4D0', dark: '#64748B', accent: '#E2E8F0', glow: '#EF4444' }, // 图1 经典银灰钢铁
    maus:   { primary: '#788492', dark: '#475569', accent: '#CBD5E1', glow: '#38BDF8' },
    volt:   { primary: '#5B67C9', dark: '#312E81', accent: '#A5B4FC', glow: '#FDE047' },
    pyro:   { primary: '#C2410C', dark: '#7C2D12', accent: '#FDBA74', glow: '#FACC15' },
    frost:  { primary: '#0284C7', dark: '#075985', accent: '#BAE6FD', glow: '#E0F2FE' },
    titan:  { primary: '#D4A017', dark: '#78550A', accent: '#FEF08A', glow: '#FFFFFF' }
  };
  return map[tankId] || map.morgan;
}

// =========================================================================
// 模板 A：图3风格 —— 多层金字塔钢铁堡垒（摩根巨兽堡垒 / KV-44 风格，朝右）
// =========================================================================
function renderFortressTankSVG(c, opts = {}) {
  const starColor = opts.starColor || '#DC2626';
  const eyeColor = opts.eyeColor || '#FF5722';
  const isGold = opts.isGold || false;

  // 三段式重型履带滚轮
  let trackWheels = '';
  for (let seg = 0; seg < 3; seg++) {
    const baseX = 48 + seg * 84;
    for (let w = 0; w < 5; w++) {
      const cx = baseX + w * 15;
      trackWheels += `<circle cx="${cx}" cy="176" r="6" fill="#475569" stroke="#1E293B" stroke-width="1.8"/>
                      <circle cx="${cx}" cy="176" r="2.2" fill="#94A3B8"/>`;
    }
  }

  return `<svg viewBox="0 0 340 198" class="tank-svg hero-svg">
    <ellipse cx="170" cy="188" rx="146" ry="8" fill="rgba(0,0,0,0.22)"/>

    <!-- 顶部高射机枪与胜利红旗 -->
    <g stroke="#1E293B" stroke-width="2" stroke-linecap="round">
      <line x1="126" y1="48" x2="120" y2="10" stroke="#475569" stroke-width="2.5"/>
      <path d="M121 12 Q138 8 150 14 L147 28 Q135 23 122 26 Z" fill="${starColor}"/>
      <polygon points="134,15 135.5,19 139,19 136,21 137,24.5 134,22.5 131,24.5 132,21 129,19 132.5,19" fill="#FACC15" stroke="none"/>
      <!-- 后置防空双管机枪 -->
      <line x1="106" y1="42" x2="114" y2="18" stroke="#334155" stroke-width="3"/>
      <line x1="101" y1="44" x2="109" y2="20" stroke="#334155" stroke-width="3"/>
      <!-- 披风战旗 -->
      <path d="M108 42 L144 42 L142 74 Q124 80 106 72 Z" fill="${starColor}" stroke="#1E293B" stroke-width="2"/>
      <polygon points="125,49 128,57 136,57 130,62 132,69 125,65 118,69 120,62 114,57 122,57" fill="#FACC15" stroke="none"/>
    </g>

    <!-- 顶层巨型主炮塔 + 粗大散热巨炮（朝右） -->
    <g class="turret-group">
      <!-- 粗大阶梯散热主炮管 -->
      <rect x="192" y="42" width="44" height="32" rx="4" fill="${c.primary}" stroke="#1E293B" stroke-width="3"/>
      <rect x="234" y="45" width="22" height="26" rx="3" fill="${c.dark}" stroke="#1E293B" stroke-width="3"/>
      <!-- 炮口散热槽 -->
      <line x1="239" y1="47" x2="239" y2="69" stroke="#1E293B" stroke-width="2"/>
      <line x1="244" y1="47" x2="244" y2="69" stroke="#1E293B" stroke-width="2"/>
      <line x1="249" y1="47" x2="249" y2="69" stroke="#1E293B" stroke-width="2"/>
      <!-- 顶部瞄准镜 -->
      <rect x="180" y="28" width="16" height="12" rx="3" fill="#334155" stroke="#1E293B" stroke-width="2.2"/>
      <rect x="194" y="34" width="22" height="6" rx="2" fill="#94A3B8" stroke="#1E293B" stroke-width="2"/>

      <!-- 顶层主炮塔本体 -->
      <rect x="142" y="38" width="54" height="44" rx="5" fill="${c.primary}" stroke="#1E293B" stroke-width="3"/>
      <rect x="146" y="42" width="46" height="7" rx="2" fill="${c.accent}" opacity="0.5"/>
      <!-- 机械红眼 + 发光炉膛嘴（图3核心神韵） -->
      <rect x="158" y="50" width="24" height="13" rx="3" fill="${c.dark}" stroke="#1E293B" stroke-width="2"/>
      <circle cx="174" cy="56" r="4.5" fill="${eyeColor}" stroke="#1E293B" stroke-width="1.5"/>
      <circle cx="175" cy="55" r="1.5" fill="#FEF08A"/>
      <rect x="155" y="64" width="25" height="11" rx="2" fill="#7F1D1D" stroke="#1E293B" stroke-width="2"/>
      <rect x="157" y="67" width="21" height="5" fill="#FB923C"/>
    </g>

    <!-- 第二层金字塔堡垒 + 左右双出中口径炮 -->
    <rect x="86" y="88" width="56" height="8" rx="3" fill="${c.primary}" stroke="#1E293B" stroke-width="2.2"/>
    <rect x="78" y="86" width="12" height="12" rx="2" fill="${c.accent}" stroke="#1E293B" stroke-width="2"/>
    <rect x="194" y="88" width="56" height="8" rx="3" fill="${c.primary}" stroke="#1E293B" stroke-width="2.2"/>
    <rect x="246" y="86" width="12" height="12" rx="2" fill="${c.accent}" stroke="#1E293B" stroke-width="2"/>
    <polygon points="142,82 194,82 204,104 132,104" fill="#94A3B8" stroke="#1E293B" stroke-width="2.8"/>
    <polygon points="168,85 171,92 178,92 172.5,96.5 174.5,103 168,99 161.5,103 163.5,96.5 158,92 165,92" fill="${starColor}" stroke="#FFF" stroke-width="1"/>

    <!-- 第三层宽体金字塔 + 粗长双出副炮 -->
    <rect x="64" y="109" width="68" height="11" rx="3" fill="${c.primary}" stroke="#1E293B" stroke-width="2.5"/>
    <rect x="204" y="109" width="76" height="11" rx="3" fill="${c.primary}" stroke="#1E293B" stroke-width="2.5"/>
    <rect x="272" y="106" width="16" height="17" rx="3" fill="${c.dark}" stroke="#1E293B" stroke-width="2.5"/>
    <polygon points="130,104 206,104 220,130 116,130" fill="${c.primary}" stroke="#1E293B" stroke-width="3"/>
    <polygon points="168,108 171.5,116 180,116 173,121 175.5,129 168,124 160.5,129 163,121 156,116 164.5,116" fill="${starColor}" stroke="#FFF" stroke-width="1"/>

    <!-- 左侧斜向喀秋莎火箭发射巢（图3标志细节！） -->
    <g transform="translate(54, 114) rotate(-32)">
      <rect x="0" y="0" width="46" height="16" rx="2" fill="#CBD5E1" stroke="#1E293B" stroke-width="2.2"/>
      <line x1="2" y1="5" x2="44" y2="5" stroke="#475569" stroke-width="1.8"/>
      <line x1="2" y1="11" x2="44" y2="11" stroke="#475569" stroke-width="1.8"/>
      <polygon points="46,1 52,3 46,5" fill="#DC2626"/>
      <polygon points="46,6 52,8 46,10" fill="#DC2626"/>
      <polygon points="46,11 52,13 46,15" fill="#DC2626"/>
    </g>

    <!-- 底层左右双侧三联装小炮塔 + 中间双金字塔装甲 -->
    <!-- 左侧三联小炮 -->
    <rect x="24" y="133" width="38" height="6" rx="2" fill="${c.primary}" stroke="#1E293B" stroke-width="2"/>
    <rect x="18" y="143" width="42" height="7" rx="2" fill="${c.primary}" stroke="#1E293B" stroke-width="2"/>
    <rect x="10" y="155" width="48" height="9" rx="2" fill="${c.primary}" stroke="#1E293B" stroke-width="2.2"/>
    <polygon points="62,126 84,126 98,166 50,166" fill="${c.primary}" stroke="#1E293B" stroke-width="2.6"/>

    <!-- 右侧三联小炮（朝右主攻方向！） -->
    <rect x="274" y="133" width="38" height="6" rx="2" fill="${c.primary}" stroke="#1E293B" stroke-width="2"/>
    <rect x="278" y="143" width="42" height="7" rx="2" fill="${c.primary}" stroke="#1E293B" stroke-width="2"/>
    <rect x="282" y="155" width="46" height="9" rx="2" fill="${c.primary}" stroke="#1E293B" stroke-width="2.2"/>
    <polygon points="252,126 274,126 288,166 240,166" fill="${c.primary}" stroke="#1E293B" stroke-width="2.6"/>

    <!-- 中间双装甲锥塔 -->
    <polygon points="122,124 148,124 166,166 106,166" fill="${c.primary}" stroke="#1E293B" stroke-width="2.8"/>
    <circle cx="136" cy="150" r="10" fill="${c.dark}" stroke="#1E293B" stroke-width="2.2"/>
    <circle cx="136" cy="150" r="4.5" fill="${c.accent}"/>
    <polygon points="188,124 214,124 232,166 172,166" fill="${c.primary}" stroke="#1E293B" stroke-width="2.8"/>
    <circle cx="202" cy="150" r="10" fill="${c.dark}" stroke="#1E293B" stroke-width="2.2"/>
    <circle cx="202" cy="150" r="4.5" fill="${c.accent}"/>

    <!-- 底部超长重装车体裙甲 -->
    <rect x="38" y="162" width="262" height="14" rx="4" fill="${c.dark}" stroke="#1E293B" stroke-width="2.8"/>
    <!-- 三段重型履带 -->
    <rect x="40" y="168" width="84" height="16" rx="7" fill="#1E293B" stroke="#0F172A" stroke-width="2.5"/>
    <rect x="126" y="168" width="84" height="16" rx="7" fill="#1E293B" stroke="#0F172A" stroke-width="2.5"/>
    <rect x="212" y="168" width="84" height="16" rx="7" fill="#1E293B" stroke="#0F172A" stroke-width="2.5"/>
    ${trackWheels}

    <!-- 前置重型装甲推土铲（右下方，带红星！） -->
    <polygon points="274,158 312,158 326,184 304,184 294,168 274,168" fill="#64748B" stroke="#1E293B" stroke-width="2.8"/>
    <polygon points="308,165 310,170 315,170 311,173 312.5,178 308,175 303.5,178 305,173 301,170 306,170" fill="${starColor}"/>
    ${isGold ? `<polygon points="156,38 168,20 180,38" fill="#FEF08A" stroke="#1E293B" stroke-width="2.2"/>` : ''}
  </svg>`;
}

// =========================================================================
// 模板 B：图1风格 —— 卡尔44 超重型银灰钢铁巨兽（朝右；Boss模式水平镜像朝左）
// =========================================================================
function renderKarl44SVG(c, opts = {}) {
  const isBoss = opts.isBoss || false;
  const isDizzy = opts.isDizzy || false;
  const eyeColor = opts.eyeColor || '#EF4444';

  // 后甲板 4 座高耸立式排气管/迫击炮筒
  let chimneys = '';
  for (let i = 0; i < 4; i++) {
    const x = 34 + i * 28;
    chimneys += `
      <rect x="${x}" y="58" width="20" height="44" rx="2" fill="${c.primary}" stroke="#1E293B" stroke-width="2.2"/>
      <line x1="${x}" y1="70" x2="${x + 20}" y2="70" stroke="#1E293B" stroke-width="2"/>
      <line x1="${x}" y1="84" x2="${x + 20}" y2="84" stroke="#1E293B" stroke-width="2"/>
      <rect x="${x - 3}" y="96" width="26" height="22" rx="3" fill="${c.accent}" stroke="#1E293B" stroke-width="2.2"/>
      <circle cx="${x + 10}" cy="107" r="6" fill="#475569" stroke="#1E293B" stroke-width="1.8"/>
    `;
  }

  // 车体满排侧舷炮与炮口模块（图1极具压迫感的钢铁战舰细节）
  let sideModules = '';
  [44, 92, 140].forEach(x => {
    sideModules += `
      <rect x="${x}" y="132" width="18" height="38" rx="2" fill="#475569" stroke="#1E293B" stroke-width="2"/>
      <circle cx="${x + 9}" cy="139" r="3.6" fill="#0F172A" stroke="#CBD5E1" stroke-width="1"/>
      <circle cx="${x + 9}" cy="148" r="3.6" fill="#0F172A" stroke="#CBD5E1" stroke-width="1"/>
      <circle cx="${x + 9}" cy="157" r="3.6" fill="#0F172A" stroke="#CBD5E1" stroke-width="1"/>
      <circle cx="${x + 9}" cy="165" r="3.6" fill="#0F172A" stroke="#CBD5E1" stroke-width="1"/>
      <rect x="${x + 18}" y="135" width="18" height="5" rx="1.5" fill="${c.accent}" stroke="#1E293B" stroke-width="1.6"/>
      <rect x="${x + 18}" y="143" width="22" height="5" rx="1.5" fill="${c.accent}" stroke="#1E293B" stroke-width="1.6"/>
      <rect x="${x + 18}" y="151" width="18" height="5" rx="1.5" fill="${c.accent}" stroke="#1E293B" stroke-width="1.6"/>
      <rect x="${x + 18}" y="159" width="22" height="5" rx="1.5" fill="${c.accent}" stroke="#1E293B" stroke-width="1.6"/>
    `;
  });

  // 底部密集重型履带滚轮
  let wheels = '';
  for (let i = 0; i < 16; i++) {
    wheels += `<circle cx="${38 + i * 16.5}" cy="178" r="5.2" fill="#475569" stroke="#0F172A" stroke-width="1.6"/>`;
  }

  const eyeSVG = isDizzy
    ? `<g stroke="#FACC15" stroke-width="3" stroke-linecap="round">
         <line x1="204" y1="62" x2="216" y2="74"/><line x1="216" y1="62" x2="204" y2="74"/>
       </g>
       <text x="190" y="34" font-size="22">⭐💫⭐</text>`
    : `<circle cx="212" cy="68" r="6" fill="${eyeColor}" stroke="#1E293B" stroke-width="2"/>
       <circle cx="214" cy="66" r="1.8" fill="#FFF"/>
       <polygon points="200,59 220,63 218,68 202,65" fill="${c.accent}" stroke="#1E293B" stroke-width="2"/>`;

  const flipAttr = isBoss ? 'transform="translate(340, 0) scale(-1, 1)"' : '';

  return `<svg viewBox="0 0 340 198" class="tank-svg ${isBoss ? 'boss-svg' : 'hero-svg'} ${isDizzy ? 'boss-dizzy' : ''}">
    <ellipse cx="170" cy="188" rx="150" ry="8" fill="rgba(0,0,0,0.22)"/>
    <g ${flipAttr}>
      <!-- 后甲板 4 座高耸立式炮筒/烟囱 -->
      ${chimneys}

      <!-- 巨型卡尔44 头部主炮塔 -->
      <g class="turret-group">
        <!-- 头部后方的导弹网格舱 + 后掠尖角（图1招牌造型！） -->
        <rect x="130" y="62" width="38" height="24" rx="3" fill="${c.accent}" stroke="#1E293B" stroke-width="2.2"/>
        <line x1="138" y1="62" x2="138" y2="86" stroke="#475569" stroke-width="1.5"/>
        <line x1="146" y1="62" x2="146" y2="86" stroke="#475569" stroke-width="1.5"/>
        <line x1="154" y1="62" x2="154" y2="86" stroke="#475569" stroke-width="1.5"/>
        <line x1="130" y1="70" x2="168" y2="70" stroke="#475569" stroke-width="1.5"/>
        <line x1="130" y1="78" x2="168" y2="78" stroke="#475569" stroke-width="1.5"/>

        <!-- 超粗三段阶梯主炮管（朝右） -->
        <rect x="234" y="48" width="34" height="44" rx="2" fill="${c.primary}" stroke="#1E293B" stroke-width="3"/>
        <rect x="268" y="51" width="30" height="38" rx="2" fill="${c.accent}" stroke="#1E293B" stroke-width="3"/>
        <rect x="298" y="53" width="32" height="34" rx="2" fill="${c.primary}" stroke="#1E293B" stroke-width="3"/>

        <!-- 怪兽钢铁头颅 + 后掠尖角 + 锯齿獠牙下巴 -->
        <path d="M168 48 L142 32 L178 44 L236 44 L236 106 L176 106 L166 90 Z" fill="${c.primary}" stroke="#1E293B" stroke-width="3" stroke-linejoin="round"/>
        <!-- 第二根后掠小尖角 -->
        <polygon points="154,54 128,44 162,62" fill="${c.accent}" stroke="#1E293B" stroke-width="2.2"/>
        <!-- 锯齿獠牙咬合线 -->
        <polyline points="236,80 229,92 222,82 215,93 208,83 201,94 194,84 187,93 180,82" fill="none" stroke="#1E293B" stroke-width="2.8" stroke-linejoin="round"/>
        <!-- 颈部机械大齿轮 -->
        <circle cx="164" cy="96" r="13" fill="#94A3B8" stroke="#1E293B" stroke-width="2.6"/>
        <circle cx="164" cy="96" r="5" fill="#334155"/>
        <!-- 猩红怒目 -->
        ${eyeSVG}
      </g>

      <!-- 超长战列舰装甲车体 -->
      <path d="M22 118 L254 118 L294 140 L294 172 L22 172 Z" fill="${c.primary}" stroke="#1E293B" stroke-width="3" stroke-linejoin="round"/>
      <rect x="28" y="122" width="222" height="8" fill="${c.accent}" opacity="0.6"/>

      <!-- 车头双层前射副炮 -->
      <rect x="242" y="109" width="36" height="8" rx="2" fill="${c.dark}" stroke="#1E293B" stroke-width="2"/>
      <rect x="274" y="128" width="34" height="9" rx="2" fill="${c.accent}" stroke="#1E293B" stroke-width="2.2"/>
      <rect x="284" y="144" width="28" height="8" rx="2" fill="${c.accent}" stroke="#1E293B" stroke-width="2.2"/>

      <!-- 中前部大型四联炮口模块 -->
      <rect x="206" y="124" width="22" height="46" rx="2" fill="#334155" stroke="#1E293B" stroke-width="2.4"/>
      <circle cx="217" cy="133" r="5" fill="#0F172A" stroke="#E2E8F0" stroke-width="1.3"/>
      <circle cx="217" cy="145" r="5" fill="#0F172A" stroke="#E2E8F0" stroke-width="1.3"/>
      <circle cx="217" cy="157" r="5" fill="#0F172A" stroke="#E2E8F0" stroke-width="1.3"/>
      <rect x="228" y="130" width="22" height="6" rx="2" fill="${c.accent}" stroke="#1E293B" stroke-width="1.8"/>
      <rect x="228" y="141" width="26" height="6" rx="2" fill="${c.accent}" stroke="#1E293B" stroke-width="1.8"/>
      <rect x="228" y="152" width="22" height="6" rx="2" fill="${c.accent}" stroke="#1E293B" stroke-width="1.8"/>

      <!-- 车体中部与后部侧舷炮阵 -->
      ${sideModules}

      <!-- 底部三段式重型长履带 -->
      <rect x="28" y="170" width="262" height="16" rx="8" fill="#1E293B" stroke="#0F172A" stroke-width="2.8"/>
      ${wheels}
    </g>
  </svg>`;
}

// =========================================================================
// 模板 C：图2风格 —— 多兹拉怪兽（高昂巨炮 + 咆哮大嘴 + 机械恐龙长尾，朝左）
// =========================================================================
function renderDozraMonsterSVG(b, isDizzy = false) {
  const isKing = b.id === 'dozra_king';

  // 8 轮重装长履带
  let wheels = '';
  for (let i = 0; i < 7; i++) {
    const cx = 104 + i * 24;
    wheels += `<circle cx="${cx}" cy="173" r="11" fill="#64748B" stroke="#1E293B" stroke-width="2.6"/>
               <circle cx="${cx}" cy="173" r="4.2" fill="#1E293B"/>`;
  }

  // 右侧多节弯曲机械恐龙/蝎子尖刺巨尾（图2最标志性特征！）
  const tailSegments = [
    { x: 256, y: 140, w: 20, h: 24, r: -18 },
    { x: 268, y: 128, w: 18, h: 20, r: -34 },
    { x: 277, y: 114, w: 16, h: 17, r: -46 },
    { x: 284, y: 100, w: 14, h: 15, r: -54 },
    { x: 290, y: 86,  w: 12, h: 13, r: -60 },
    { x: 296, y: 73,  w: 10, h: 11, r: -64 },
    { x: 302, y: 61,  w: 8,  h: 10, r: -68 }
  ].map(s => `<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="3" fill="${b.hull}" stroke="#1E293B" stroke-width="2.2" transform="rotate(${s.r} ${s.x} ${s.y})"/>`).join('');

  // 炮尾上的怪兽表情（正常：亮黄眼+张大咆哮红嘴；击败：X眼+冒星星）
  const faceSVG = isDizzy
    ? `<g stroke="#FACC15" stroke-width="3.5" stroke-linecap="round">
         <line x1="158" y1="64" x2="174" y2="80"/><line x1="174" y1="64" x2="158" y2="80"/>
       </g>
       <text x="148" y="34" font-size="24">⭐💫⭐</text>`
    : `<!-- 亮黄怪兽眼 -->
       <ellipse cx="164" cy="70" rx="8" ry="6" fill="${b.eye}" stroke="#1E293B" stroke-width="2.2"/>
       <circle cx="161" cy="70" r="2.2" fill="#1E293B"/>
       <!-- 标志性张大咆哮红舌大嘴 -->
       <path d="M180 78 Q210 74 216 98 Q196 108 178 96 Z" fill="#1E293B" stroke="#0F172A" stroke-width="2.2"/>
       <path d="M188 92 Q204 84 214 96 Q198 106 186 98 Z" fill="${b.mouth}"/>`;

  return `<svg viewBox="0 0 340 198" class="tank-svg boss-svg ${isDizzy ? 'boss-dizzy' : ''}">
    <ellipse cx="176" cy="188" rx="118" ry="8" fill="rgba(0,0,0,0.24)"/>

    <!-- 右后方机械恐龙尖刺长尾 -->
    <g class="dozra-tail">
      ${tailSegments}
      <polygon points="304,56 322,36 312,62" fill="${b.hull}" stroke="#1E293B" stroke-width="2.2"/>
    </g>

    <!-- 右后方瞭望甲板 + 排烟 -->
    <rect x="218" y="88" width="54" height="26" rx="3" fill="${b.hullDark}" stroke="#1E293B" stroke-width="2.6"/>
    <line x1="218" y1="95" x2="272" y2="95" stroke="#CBD5E1" stroke-width="2"/>
    <rect x="224" y="72" width="24" height="16" rx="2" fill="#1E293B" stroke="#0F172A" stroke-width="2"/>
    <circle cx="236" cy="80" r="5" fill="#FACC15"/>
    ${isKing ? `<polygon points="184,48 194,24 206,40 218,24 228,48" fill="#FACC15" stroke="#1E293B" stroke-width="2.6"/>` : ''}

    <!-- 高昂倾斜 20° 的超粗攻城巨炮（图2最霸气核心，朝左上方！） -->
    <g transform="rotate(19 175 88)">
      <!-- 炮尾底座 -->
      <rect x="214" y="68" width="22" height="36" rx="3" fill="${b.hullDark}" stroke="#1E293B" stroke-width="2.8"/>
      <!-- 炮尾怪兽巨炮主体（带表情） -->
      <rect x="136" y="58" width="82" height="48" rx="4" fill="${b.hull}" stroke="#1E293B" stroke-width="3"/>
      <!-- 顶部小副炮 -->
      <rect x="174" y="45" width="38" height="13" rx="2" fill="${b.hullDark}" stroke="#1E293B" stroke-width="2.2"/>
      <!-- 三段巨型加长炮管（指向左侧） -->
      <rect x="98" y="64" width="40" height="34" rx="2" fill="${b.hull}" stroke="#1E293B" stroke-width="3"/>
      <rect x="58" y="68" width="42" height="26" rx="2" fill="#CBD5E1" stroke="#1E293B" stroke-width="3"/>
      <rect x="22" y="70" width="38" height="22" rx="2" fill="${b.hull}" stroke="#1E293B" stroke-width="3"/>
      <!-- 怪兽眼睛与张嘴表情 -->
      ${faceSVG}
    </g>

    <!-- 炮座支撑块 -->
    <polygon points="132,118 144,96 208,96 218,118" fill="${b.hullDark}" stroke="#1E293B" stroke-width="2.8"/>

    <!-- 重型斜甲怪兽车体 -->
    <path d="M84 140 L132 116 L220 116 L262 138 L262 164 L84 164 Z" fill="${b.hull}" stroke="#1E293B" stroke-width="3" stroke-linejoin="round"/>
    <!-- 车体装甲折线装饰 -->
    <path d="M84 148 L124 148 L138 158 L216 158 L228 148 L262 148" fill="none" stroke="${b.hullDark}" stroke-width="3"/>
    <!-- 左侧车头尖刺獠牙撞角（图2标志细节！） -->
    <polygon points="84,132 64,137 84,142" fill="#E2E8F0" stroke="#1E293B" stroke-width="2.2"/>
    <polygon points="84,146 68,150 84,154 68,158 84,162" fill="#CBD5E1" stroke="#1E293B" stroke-width="2"/>

    <!-- 重型 8 轮长履带 -->
    <rect x="86" y="160" width="174" height="26" rx="12" fill="#1E293B" stroke="#0F172A" stroke-width="3"/>
    ${wheels}
  </svg>`;
}

// ==================== 对外统一渲染接口 ====================
window.renderHeroTankSVG = function (tankId, paintId = 'classic', isCharging = false) {
  const c = getHeroPalette(tankId, paintId);
  let svg = '';
  if (tankId === 'karl44' || tankId === 'pyro' || tankId === 'frost') {
    svg = renderKarl44SVG(c, { isBoss: false });
  } else {
    svg = renderFortressTankSVG(c, {
      isGold: tankId === 'titan',
      starColor: tankId === 'volt' ? '#38BDF8' : '#DC2626',
      eyeColor: tankId === 'volt' ? '#FDE047' : '#FF5722'
    });
  }
  if (isCharging) {
    return svg.replace('class="tank-svg', `style="filter:drop-shadow(0 0 14px ${c.glow})" class="tank-svg`);
  }
  return svg;
};

window.renderBossTankSVG = function (bossKey = 'dozra', state = 'idle') {
  const b = window.BOSS_TANKS[bossKey] || window.BOSS_TANKS.dozra;
  const isDizzy = state === 'defeated';
  if (b.style === 'karl_boss') {
    return renderKarl44SVG(
      { primary: b.hull, dark: b.hullDark, accent: b.accent },
      { isBoss: true, isDizzy, eyeColor: b.eye }
    );
  }
  return renderDozraMonsterSVG(b, isDizzy);
};
