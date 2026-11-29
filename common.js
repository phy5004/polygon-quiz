// common.js
// 1. 서버 시계 오차 보정 유틸리티
let serverTimeOffsetMs = 0;

async function syncServerTime() {
    try {
        const clientBefore = Date.now();
        const { data, error } = await db.rpc('get_server_time');
        const clientAfter = Date.now();
        if (error) throw error;

        const rtt = clientAfter - clientBefore;
        const serverMs = new Date(data).getTime();
        serverTimeOffsetMs = (serverMs + rtt / 2) - clientAfter;
    } catch (e) {
        console.warn('서버 시간 동기화 실패 (로컬 시계 사용):', e);
    }
}

function getSyncedNow() {
    return Date.now() + serverTimeOffsetMs;
}

// 2. 동물 아바타 목록
const ANIMAL_AVATARS = [
    { id: 'rabbit', emoji: '🐰', name: '토끼' },
    { id: 'bear', emoji: '🐻', name: '곰' },
    { id: 'fox', emoji: '🦊', name: '여우' },
    { id: 'cat', emoji: '🐱', name: '고양이' },
    { id: 'dog', emoji: '🐶', name: '강아지' },
    { id: 'tiger', emoji: '🐯', name: '호랑이' },
    { id: 'panda', emoji: '🐼', name: '판다' },
    { id: 'koala', emoji: '🐨', name: '코알라' },
    { id: 'lion', emoji: '🦁', name: '사자' },
    { id: 'frog', emoji: '🐸', name: '개구리' },
    { id: 'penguin', emoji: '🐧', name: '펭귄' },
    { id: 'chick', emoji: '🐥', name: '병아리' }
];

function getAvatarEmoji(avatarId) {
    const found = ANIMAL_AVATARS.find(a => a.id === avatarId);
    return found ? found.emoji : '🐰';
}

// 3. 다각형 도형 SVG 렌더러
function renderShapeSVG(shapeType) {
    if (!shapeType || shapeType === 'none') return '';

    const commonStyle = `fill="rgba(99, 102, 241, 0.22)" stroke="#4f46e5" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
    const highlightStyle = `fill="rgba(236, 72, 153, 0.2)" stroke="#db2777" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;

    const shapes = {
        triangle: `<polygon points="100,25 30,165 170,165" ${commonStyle} />`,
        quadrilateral: `<polygon points="45,35 165,45 150,160 30,150" ${commonStyle} />`,
        pentagon: `<polygon points="100,20 175,75 145,165 55,165 25,75" ${commonStyle} />`,
        hexagon: `<polygon points="100,20 170,60 170,140 100,180 30,140 30,60" ${commonStyle} />`,
        regular_triangle: `
            <polygon points="100,25 25,155 175,155" ${commonStyle} />
            <line x1="56" y1="86" x2="68" y2="93" stroke="#4f46e5" stroke-width="3"/>
            <line x1="144" y1="86" x2="132" y2="93" stroke="#4f46e5" stroke-width="3"/>
            <line x1="100" y1="148" x2="100" y2="162" stroke="#4f46e5" stroke-width="3"/>
        `,
        rectangle: `
            <rect x="25" y="55" width="150" height="90" ${commonStyle} />
            <polyline points="25,70 40,70 40,55" fill="none" stroke="#4f46e5" stroke-width="2.5"/>
            <polyline points="160,55 160,70 175,70" fill="none" stroke="#4f46e5" stroke-width="2.5"/>
            <polyline points="25,130 40,130 40,145" fill="none" stroke="#4f46e5" stroke-width="2.5"/>
            <polyline points="160,145 160,130 175,130" fill="none" stroke="#4f46e5" stroke-width="2.5"/>
        `,
        rhombus: `
            <polygon points="100,20 155,100 100,180 45,100" ${commonStyle} />
            <line x1="67" y1="56" x2="77" y2="64" stroke="#4f46e5" stroke-width="3"/>
            <line x1="133" y1="56" x2="123" y2="64" stroke="#4f46e5" stroke-width="3"/>
            <line x1="67" y1="144" x2="77" y2="136" stroke="#4f46e5" stroke-width="3"/>
            <line x1="133" y1="144" x2="123" y2="136" stroke="#4f46e5" stroke-width="3"/>
        `,
        regular_hexagon: `<polygon points="100,20 169,60 169,140 100,180 31,140 31,60" ${commonStyle} />`,
        circle: `<circle cx="100" cy="100" r="72" ${highlightStyle} />`,
        open_shape: `
            <polyline points="40,45 160,45 140,155 45,145 45,95" fill="none" stroke="#db2777" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" />
            <circle cx="40" cy="45" r="5" fill="#db2777" />
            <circle cx="45" cy="95" r="5" fill="#db2777" />
        `,
        irregular_pentagon: `<polygon points="35,40 155,25 175,120 95,175 25,135" ${commonStyle} />`,
        semicircle: `<path d="M 25,125 A 75,75 0 0,1 175,125 Z" ${highlightStyle} />`
    };

    const content = shapes[shapeType];
    if (!content) return '';

    return `
        <div class="shape-box">
            <svg viewBox="0 0 200 200" width="160" height="160" aria-label="${shapeType}">
                ${content}
            </svg>
        </div>
    `;
}

// 4. 시간 포맷팅 (mm:ss) 및 XSS 방지
function formatMMSS(totalSeconds) {
    const sec = Math.max(0, Math.ceil(totalSeconds));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function escapeHTML(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}
