/**
 * Homepage hero: ward search + decorative half-doughnut chart.
 * Ported from the Claude Design prototype "Homepage Concepts" (2a desktop / 2d mobile).
 * The doughnut uses placeholder dimension data — it's a decorative "any neighbourhood"
 * visual, not tied to the currently searched ward.
 */

const HERO_COLORS = {
    met: '#3F8F5B',
    shortfall: '#E8A23A',
    overshoot: '#C22E4A',
    descriptive: '#8C8478',
    ink: '#241226',
    card: '#FBF3E2',
    paper: '#F2E7D2',
    ringA: '#E8542D',
    ringB: '#4B3F8F'
};

const PLACEHOLDER_DIMS = [
    { id: 'health', ring: 'social', name: 'Health', status: 'shortfall', extent: 0.42 },
    { id: 'housing', ring: 'social', name: 'Housing', status: 'shortfall', extent: 0.6 },
    { id: 'income', ring: 'social', name: 'Income', status: 'met', extent: 0 },
    { id: 'education', ring: 'social', name: 'Education', status: 'shortfall', extent: 0.3 },
    { id: 'community', ring: 'social', name: 'Community', status: 'descriptive', extent: 0.22 },
    { id: 'energy', ring: 'social', name: 'Energy', status: 'descriptive', extent: 0.22 },
    { id: 'climate', ring: 'ecological', name: 'Climate', status: 'overshoot', extent: 0.75 },
    { id: 'materials', ring: 'ecological', name: 'Materials', status: 'overshoot', extent: 0.2 },
    { id: 'ecofootprint', ring: 'ecological', name: 'Eco. footprint', status: 'met', extent: 0 }
];

// Wards whose doughnut is live. The full list of London wards by borough comes from
// data/london_wards.json (built by data/pipeline/build_ward_list.py).
const LIVE_WARDS = new Set(['E05013725']); // Ladywell
const wardListReady = fetch('data/london_wards.json')
    .then(r => r.json())
    .then(data => Object.entries(data.boroughs).map(([name, wards]) => ({
        name,
        wards: wards
            .map(([id, ward]) => ({ id, name: ward, borough: name, available: LIVE_WARDS.has(id) }))
            .sort((a, b) => b.available - a.available)
    })));

function heroStatusColor(status) {
    return HERO_COLORS[status] || HERO_COLORS.descriptive;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl(tag, attrs) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const key in attrs) node.setAttribute(key, attrs[key]);
    return node;
}

/**
 * Builds a half-doughnut SVG. `orientation` is 'up' (dome, bottom-cropped — desktop)
 * or 'right' (bulges left, right-cropped — mobile). `size` is only a viewBox coordinate
 * scale; actual rendered size is controlled by CSS on the container.
 */
function buildHeroDoughnut(size, orientation, containerAspect) {
    const side = orientation === 'right';
    // Mobile's circle is scaled up 1.2x. Desktop keeps scale 1 (untouched).
    const mobileScale = side ? 1.2 : 1;
    const cx = side ? size * 0.58 * 0.9655 : size / 2;
    const holeR = size * 0.135 * mobileScale;
    const socialR = size * 0.335 * mobileScale;
    const ecoR = size * 0.445 * mobileScale;
    const maxR = size * 0.5 * mobileScale;
    const cy = side ? size - maxR : size * 0.56;

    const all = PLACEHOLDER_DIMS.filter(d => d.ring === 'social')
        .concat(PLACEHOLDER_DIMS.filter(d => d.ring === 'ecological'));
    const angleStep = Math.PI / all.length;
    const startAngle = side ? Math.PI / 2 : -Math.PI;

    const svg = svgEl('svg', {});
    svg.style.animation = 'doughnutIn .7s cubic-bezier(.2,.8,.2,1)';

    svg.appendChild(svgEl('circle', { cx, cy, r: maxR, fill: '#EADFC8' }));
    svg.appendChild(svgEl('circle', { cx, cy, r: ecoR, fill: HERO_COLORS.card }));
    svg.appendChild(svgEl('circle', { cx, cy, r: socialR, fill: HERO_COLORS.card }));
    svg.appendChild(svgEl('circle', { cx, cy, r: ecoR, fill: 'none', stroke: HERO_COLORS.ringB, 'stroke-width': 1.5, 'stroke-dasharray': '2 4', opacity: 0.6 }));
    svg.appendChild(svgEl('circle', { cx, cy, r: socialR, fill: 'none', stroke: HERO_COLORS.ringA, 'stroke-width': 1.5, 'stroke-dasharray': '2 4', opacity: 0.6 }));
    svg.appendChild(svgEl('circle', { cx, cy, r: holeR, fill: HERO_COLORS.paper, stroke: 'rgba(0,0,0,0.14)', 'stroke-width': 1 }));

    all.forEach((dim, i) => {
        const angle = startAngle + angleStep * (i + 0.5);
        const isSocial = dim.ring === 'social';
        const extent = Math.max(dim.extent, dim.status === 'met' ? 0.03 : 0.14);
        let barInner, barOuter;
        if (isSocial) {
            barOuter = socialR;
            barInner = socialR - (socialR - holeR) * extent;
        } else {
            barInner = ecoR;
            barOuter = ecoR + (maxR - ecoR) * extent;
        }
        const halfW = angleStep * 0.36;
        const a1 = angle - halfW, a2 = angle + halfW;
        const x1 = cx + barInner * Math.cos(a1), y1 = cy + barInner * Math.sin(a1);
        const x2 = cx + barOuter * Math.cos(a1), y2 = cy + barOuter * Math.sin(a1);
        const x3 = cx + barOuter * Math.cos(a2), y3 = cy + barOuter * Math.sin(a2);
        const x4 = cx + barInner * Math.cos(a2), y4 = cy + barInner * Math.sin(a2);

        const labelR = isSocial ? socialR + 15 * mobileScale : ecoR + (maxR - ecoR) + 16 * mobileScale;
        const lx = cx + labelR * Math.cos(angle), ly = cy + labelR * Math.sin(angle);
        const label = svgEl('text', {
            x: lx, y: ly, 'text-anchor': 'middle', 'dominant-baseline': 'middle',
            'font-size': size * 0.03 * mobileScale, 'font-family': 'Inter, sans-serif', 'font-weight': 500,
            fill: HERO_COLORS.ink + '99'
        });
        label.textContent = dim.name;

        const bar = svgEl('path', {
            d: `M ${x1} ${y1} L ${x2} ${y2} L ${x3} ${y3} L ${x4} ${y4} Z`,
            fill: heroStatusColor(dim.status), stroke: HERO_COLORS.card, 'stroke-width': 1
        });
        bar.style.transformBox = 'fill-box';
        bar.style.transformOrigin = 'center';
        bar.style.transition = 'transform .3s cubic-bezier(.34,1.56,.64,1)';
        bar.style.cursor = 'pointer';
        bar.addEventListener('mouseenter', () => {
            bar.style.transform = 'scale(1.12)';
            label.setAttribute('font-weight', '700');
            label.setAttribute('fill', HERO_COLORS.ink);
        });
        bar.addEventListener('mouseleave', () => {
            bar.style.transform = 'scale(1)';
            label.setAttribute('font-weight', '500');
            label.setAttribute('fill', HERO_COLORS.ink + '99');
        });

        svg.appendChild(bar);
        svg.appendChild(label);
    });

    let viewBox;
    if (side) {
        const padBottom = size * 0.1, acrossBase = size * 0.58;
        // The topmost dimension (last item, furthest from the "down" start angle) sits
        // furthest from center — its label's y-position scales with mobileScale, so the top
        // padding needed to keep it on-screen is derived rather than a fixed fraction of size
        // (a fixed fraction only happened to work when mobileScale was 1).
        const outerLabelR = maxR + 16 * mobileScale;
        const topmostAngle = startAngle + angleStep * (all.length - 0.5);
        const topLabelY = cy + outerLabelR * Math.sin(topmostAngle);
        const labelBuffer = size * 0.05;
        const padTop = Math.max(padBottom, labelBuffer - topLabelY);
        const vbH = padTop + size + padBottom;
        // The container's real aspect ratio varies a lot with how tall the copy above it
        // renders (short phones leave a flatter box). Cover-crop ("slice") only crops the
        // intended right edge if the viewBox is at least as wide, relative to its height, as
        // the container — otherwise it crops the top instead. Widen the viewBox (via padH) to
        // guarantee that when a flatter container demands it; on typical containers this is a
        // no-op and falls back to the original fixed padding.
        const minWidthForContainer = containerAspect ? containerAspect * vbH * 1.05 : 0;
        const padH = Math.max(size * 0.16, minWidthForContainer - acrossBase - size * 0.05);
        viewBox = `${-padH} ${-padTop} ${acrossBase + padH + size * 0.05} ${vbH}`;
        // Fill the box (cover-crop): keep the left bulge and the bottom edge, crop the right.
        svg.setAttribute('preserveAspectRatio', 'xMinYMax slice');
    } else {
        // The desktop hero box is short and very wide, so cover-crop (slice) always ends up
        // cutting into either the side labels or the top labels - there's no pad that avoids
        // both. Contain-fit (meet) never crops; padX is tightened to the minimum that still
        // fully contains the longest label ("Eco. footprint") to maximize the render size.
        const padX = size * 0.125, vbH = size * 0.58;
        viewBox = `${-padX} 0 ${size + padX * 2} ${vbH}`;
        svg.setAttribute('preserveAspectRatio', 'xMidYMax meet');
    }
    svg.setAttribute('viewBox', viewBox);

    return svg;
}

class WardSearch {
    constructor(root) {
        this.input = root.querySelector('[data-search-input]');
        this.resultsEl = root.querySelector('[data-search-results]');
        this.pickedEl = root.querySelector('[data-search-picked]');
        this.query = '';
        this.picked = null;
        this.boroughs = [];
        wardListReady.then(boroughs => {
            this.boroughs = boroughs;
            if (this.query.trim()) this.render();
        }).catch(e => console.error('Could not load the ward list', e));

        // Keep focus in the box while the list is clicked or its scrollbar dragged.
        this.resultsEl.addEventListener('mousedown', e => e.preventDefault());

        this.input.addEventListener('input', (e) => {
            this.query = e.target.value;
            this.picked = null;
            this.render();
        });
        this.input.addEventListener('focus', () => {
            if (this.query.trim() && !this.picked) this.render();
        });
        this.input.addEventListener('blur', () => {
            setTimeout(() => this.resultsEl.classList.add('hidden'), 150);
        });
    }

    // A borough's name lists its wards; if several boroughs match, they are offered first.
    // Ward names that match come after.
    matches() {
        const q = this.query.trim().toLowerCase();
        if (!q) return { boroughs: [], wards: [] };
        const startsWord = name => (' ' + name.toLowerCase()).includes(' ' + q);
        const exact = this.boroughs.filter(b => b.name.toLowerCase() === q);
        const boroughs = exact.length ? exact : this.boroughs.filter(b => startsWord(b.name)).slice(0, 5);
        const open = boroughs.length === 1 ? boroughs[0] : null;
        const wards = this.boroughs.filter(b => b !== open).flatMap(b => b.wards)
            .filter(w => w.name.toLowerCase().includes(q))
            .sort((a, b) => b.available - a.available || startsWord(b.name) - startsWord(a.name))
            .slice(0, 5);
        return { boroughs, wards };
    }

    pick(ward) {
        const msg = ward.available
            ? `Opening ${ward.name}’s doughnut →`
            : `${ward.name} isn’t drawn yet — we’re hand-loading wards one at a time.`;
        this.picked = { name: ward.name, msg, available: ward.available };
        this.query = ward.name;
        this.input.value = ward.name;
        this.render();
        if (ward.available) {
            setTimeout(() => { window.location.href = 'ward.html'; }, 500);
        }
    }

    addHeading(text) {
        const heading = document.createElement('div');
        heading.className = 'search-heading';
        heading.textContent = text;
        this.resultsEl.appendChild(heading);
    }

    addRow(text, tagText, tagClass, onClick, detail) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'search-result';

        const name = document.createElement('span');
        name.textContent = text;
        if (detail) {
            const small = document.createElement('span');
            small.className = 'search-detail';
            small.textContent = detail;
            name.appendChild(small);
        }

        const tag = document.createElement('span');
        tag.className = 'search-tag ' + tagClass;
        tag.textContent = tagText;

        btn.append(name, tag);
        btn.addEventListener('click', onClick);
        this.resultsEl.appendChild(btn);
    }

    addWard(ward, showBorough) {
        this.addRow(ward.name, ward.available ? 'Live' : 'Coming soon', ward.available ? 'live' : 'soon',
            () => this.pick(ward), showBorough ? ward.borough : '');
    }

    render() {
        const showResults = this.query.trim().length > 0 && !this.picked && this.boroughs.length > 0;
        this.resultsEl.classList.toggle('hidden', !showResults);
        this.resultsEl.innerHTML = '';
        this.resultsEl.scrollTop = 0;

        if (showResults) {
            const { boroughs, wards } = this.matches();
            if (boroughs.length === 1) {
                this.addHeading(`Wards in ${boroughs[0].name}`);
                boroughs[0].wards.forEach(w => this.addWard(w, false));
            } else if (boroughs.length > 1) {
                this.addHeading('Boroughs');
                boroughs.forEach(b => this.addRow(b.name, `${b.wards.length} wards`, 'soon', () => {
                    this.query = this.input.value = b.name;
                    this.render();
                }));
            }
            if (wards.length > 0) {
                if (boroughs.length > 0) this.addHeading('Wards with a matching name');
                wards.forEach(w => this.addWard(w, true));
            }
            if (boroughs.length === 0 && wards.length === 0) {
                const empty = document.createElement('div');
                empty.className = 'search-empty';
                empty.textContent = `No London ward or borough matches "${this.query}".`;
                this.resultsEl.appendChild(empty);
            }
        }

        this.pickedEl.classList.toggle('hidden', !this.picked);
        if (this.picked) {
            this.pickedEl.textContent = this.picked.msg;
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new WardSearch(document.getElementById('hero-desktop'));
    new WardSearch(document.getElementById('hero-mobile'));

    document.getElementById('doughnut-desktop').appendChild(buildHeroDoughnut(1400, 'up'));

    const mobileContainer = document.getElementById('doughnut-mobile');
    const mobileRect = mobileContainer.getBoundingClientRect();
    const mobileAspect = mobileRect.height > 0 ? mobileRect.width / mobileRect.height : null;
    mobileContainer.appendChild(buildHeroDoughnut(560, 'right', mobileAspect));
});
