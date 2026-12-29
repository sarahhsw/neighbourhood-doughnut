/**
 * Doughnut Chart Renderer
 * Matches official Doughnut Economics visualization style
 *
 * Structure:
 * - Center circle = "Safe and Just Space"
 * - Inner boundary ring = Social Foundation (floor)
 * - Outer boundary ring = Ecological Ceiling (ceiling)
 * - Bars extend FROM the safe space:
 *   - INWARD (toward center) = Social shortfall
 *   - OUTWARD (beyond ceiling) = Ecological overshoot
 */

// Colours (December 2026 design spec). Named tokens, defined once. Shared beyond this chart -
// app.js uses severityFillColor/severityTextColor for the sidebar dimension-card dot and the
// dimension-page status pill, so all three surfaces (ring, dot, pill) always agree. This
// replaced the older, separate --met/--shortfall/--overshoot/--descriptive CSS custom
// properties for exactly those elements (trend-chart line colours elsewhere in app.js are
// unrelated and still use their own palette).
const COLORS = {
    ring: '#7F958F',              // Both boundary bands (social foundation + ecological ceiling)
    safeSpace: '#D3EBE0',         // Band between the two rings
    met: '#00897B',               // Within limit
    moderate: '#F9A98B',          // Moderate overshoot/shortfall (either boundary, same hue)
    significant: '#EE5A2A',       // Significant overshoot/shortfall (either boundary, same hue)
    descriptive: '#B5ADA0',       // No threshold set yet
    outline: '#FFFFFF',           // Centre disc and bar outlines
    paper: '#F2E7D2'              // Page background (matches the site's own --paper)
};

// Significant vs moderate is a single cut-off on extent (0-1), shared by every surface's
// colour and the text severity label so none of them ever disagree. Placeholder value - kept
// as one named constant so it's a one-line change, not a hunt through two files.
const SIGNIFICANT_EXTENT = 0.5;

// Met/moderate/significant, plus a separate grey "no threshold set" state that isn't part of
// the severity scale at all (status === 'descriptive_only' - there's no measured extent behind
// it, so it never reads as a severity, however long its placeholder bar happens to be drawn).
function severityBucket(status, extent) {
    if (status === 'met' || status === 'within') return 'met';
    if (status === 'shortfall' || status === 'overshoot') {
        return extent >= SIGNIFICANT_EXTENT ? 'significant' : 'moderate';
    }
    return 'descriptive';
}
function severityFillColor(status, extent) {
    return COLORS[severityBucket(status, extent)];
}
// Text colour that reads clearly on each of the four fill colours above (met and significant
// are dark/saturated enough for light text; moderate and descriptive are pale enough that
// light text loses contrast, so they get dark text instead).
const SEVERITY_TEXT_COLOR = { met: COLORS.outline, moderate: '#241226', significant: COLORS.outline, descriptive: '#241226' };
function severityTextColor(status, extent) {
    return SEVERITY_TEXT_COLOR[severityBucket(status, extent)];
}
window.severityFillColor = severityFillColor;
window.severityTextColor = severityTextColor;

// Worst-status-wins across a dimension's indicators (shortfall/overshoot > descriptive_only >
// met). Shared by the central ring (blendDimension below) and app.js's sidebar cards/detail
// pill, so a dimension never shows one status on the ring and a different one elsewhere.
function blendStatus(indicators) {
    if (indicators.some(ind => ind.status === 'shortfall' || ind.status === 'overshoot')) {
        return indicators[0].lens === 'local_social' ? 'shortfall' : 'overshoot';
    }
    if (indicators.some(ind => ind.status === 'descriptive_only')) return 'descriptive_only';
    return 'met';
}
window.blendStatus = blendStatus;

// Display names for dimensions whose ids don't title-case cleanly
// (e.g. peace_justice would otherwise render as "Peace Justice").
// Shared with app.js, which loads after this file.
const DIMENSION_DISPLAY_NAMES = {
    peace_justice: 'Peace & Justice',
    wellbeing: 'Access to Nature'
};
window.DIMENSION_DISPLAY_NAMES = DIMENSION_DISPLAY_NAMES;

// How far past its threshold(s) a dimension sits, 0-1 (capped at 100% deviation), averaged
// across whichever of its indicators carry a real numeric threshold and snapshot. Shared by
// the central ring's bar length (below) and the per-dimension page's severity label in
// app.js, so the two always agree. `hasTarget` is false when none of the dimension's
// indicators carry a real threshold - callers must not word a severity claim in that case,
// only a bare status; `extent` still defaults to 0.5 then, to keep the ring's existing bar
// length for purely descriptive dimensions unchanged.
function computeDimensionExtent(indicators) {
    const indicatorsWithTargets = indicators.filter(ind =>
        ind.threshold && ind.threshold.value !== null && ind.threshold.value !== undefined &&
        ind.snapshot && typeof ind.snapshot.value === 'number'
    );
    if (indicatorsWithTargets.length === 0) {
        return { extent: 0.5, hasTarget: false };
    }
    const deviations = indicatorsWithTargets.map(ind => Math.abs((ind.snapshot.value - ind.threshold.value) / ind.threshold.value));
    const avgExtent = Math.min(deviations.reduce((a, b) => a + b, 0) / deviations.length, 1.0);
    return { extent: avgExtent, hasTarget: true };
}
window.computeDimensionExtent = computeDimensionExtent;

// Plain-word severity bucket for a status + extent. Not an official Doughnut Economics
// Action Lab category - DEAL's own city portraits draw bar length and prose, not named
// severity tiers - this project adds words for accessibility, using the same magnitude the
// bar already encodes. Graded only when hasTarget is true: with no real threshold behind it,
// "extent" is just the ring's default bar length, not a measured magnitude, so grading it
// would claim a severity the data doesn't support (worse than the plain label it replaces).
function severityLabel(status, extent, hasTarget) {
    const baseLabel = { met: 'Within bounds', shortfall: 'Shortfall', overshoot: 'Overshoot' }[status] || 'No data';
    if (!hasTarget || status === 'met' || status === 'unknown' || status === 'descriptive_only') return baseLabel;
    const bucket = extent < 0.15 ? 'Slight' : (extent < SIGNIFICANT_EXTENT ? 'Moderate' : 'Significant');
    return `${bucket} ${baseLabel.toLowerCase()}`;
}
window.severityLabel = severityLabel;

class DoughnutChart {
    constructor(containerId, data) {
        this.container = document.getElementById(containerId);
        this.data = data;

        // Fixed geometry (December 2026 design spec) - centre and viewBox are specified
        // absolutes, not derived from content size.
        this.centerX = 210;
        this.centerY = 210;
        this.viewBox = { x: -80, y: -80, size: 580 };

        this.centerHoleRadius = 35;           // Empty center
        this.socialFoundationRadius = 83;     // Inner boundary (social foundation floor)
        this.ecologicalCeilingRadius = 154;   // Outer boundary (ecological ceiling)
        this.ringBandWidth = 12;              // Thickness of the boundary bands

        // Inner (social/shortfall) bars: start at the foundation ring's inner edge and grow
        // toward the centre hole. innerBarStart - innerBarTravel == centerHoleRadius exactly
        // (77 - 42 == 35), per spec.
        this.innerBarStart = this.socialFoundationRadius - this.ringBandWidth / 2; // 77
        this.innerBarTravel = this.innerBarStart - this.centerHoleRadius;          // 42
        this.innerMetLength = 10;             // Met bars, and very small extents, floor here
        this.innerFillFraction = 0.78;        // Portion of each slot's angle the bar fills

        // Outer (ecological/overshoot) bars: start at the ceiling ring's outer edge and grow
        // outward. The length-per-extent scale (240) is an independent spec parameter, not
        // derived from the ring radii.
        this.outerBarStart = this.ecologicalCeilingRadius + this.ringBandWidth / 2; // 160
        this.outerLengthScale = 240;
        this.outerMinLength = 16;             // Met bars, and very small extents, floor here
        this.outerFillFraction = 0.68;        // Portion of each slot's angle the bar fills
    }

    groupDimensions(dimensions) {
        // Group indicators by dimension name
        const grouped = {};
        dimensions.forEach(dim => {
            if (!grouped[dim.dimension]) {
                grouped[dim.dimension] = [];
            }
            grouped[dim.dimension].push(dim);
        });
        return grouped;
    }

    blendDimension(indicators) {
        // Blend multiple indicators into a single dimension assessment
        const status = blendStatus(indicators);

        // Calculate average shortfall/overshoot extent (shared with app.js's severity label)
        const { extent: avgExtent } = computeDimensionExtent(indicators);

        return {
            dimension: indicators[0].dimension,
            status: status,
            extent: avgExtent,
            indicatorCount: indicators.length,
            // Keep first indicator's metadata for display
            snapshot: indicators[0].snapshot,
            threshold: indicators[0].threshold
        };
    }

    render() {
        this.container.innerHTML = '';

        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        this.svgEl = svg;
        const { x, y, size } = this.viewBox;
        svg.setAttribute('width', size);
        svg.setAttribute('height', size);
        svg.setAttribute('viewBox', `${x} ${y} ${size} ${size}`);
        // Attach to the document now, before any content is added - addDimensionLabel's
        // shrink-to-fit uses getBBox(), which needs real layout and returns a zero/empty rect
        // on an element still sitting in a detached (not-yet-in-document) SVG tree.
        this.container.appendChild(svg);

        // The site covers the local lenses only (local social and local ecological)
        const socialIndicators = this.data.local_social;
        const ecologicalIndicators = this.data.local_ecological;

        // Group indicators by dimension and blend
        const socialGrouped = this.groupDimensions(socialIndicators);
        const ecologicalGrouped = this.groupDimensions(ecologicalIndicators);

        const socialDimensions = Object.keys(socialGrouped).map(dimName =>
            this.blendDimension(socialGrouped[dimName])
        );
        const ecologicalDimensions = Object.keys(ecologicalGrouped).map(dimName =>
            this.blendDimension(ecologicalGrouped[dimName])
        );

        const totalDimensions = socialDimensions.length + ecologicalDimensions.length;

        if (totalDimensions === 0) {
            this.drawEmptyState(svg);
            return;
        }

        // Layering (bottom to top): safe space band + centre disc, then bars, then both
        // rings (so a bar's base tucks under the ring band rather than sitting on top of
        // it), then every dimension label last, on top of everything.
        this.drawZones(svg);
        const labelQueue = [];
        this.drawDimensionBars(svg, socialDimensions, ecologicalDimensions, labelQueue);
        this.drawBoundaryRings(svg);
        labelQueue.forEach(l => this.addDimensionLabel(svg, l.dimensionName, l.angle, l.ringRadius, l.tipRadius, l.type));

        this.drawLegend();
    }

    drawZones(svg) {
        // Safe and just space (between social foundation and ecological ceiling)
        const safeSpace = this.createRing(
            this.centerX, this.centerY,
            this.socialFoundationRadius,
            this.ecologicalCeilingRadius,
            COLORS.safeSpace
        );
        svg.appendChild(safeSpace);

        // Centre disc - matches the page background, so the hole reads as "outside the
        // doughnut" rather than a separate white zone.
        const innerZone = this.createCircle(
            this.centerX, this.centerY,
            this.socialFoundationRadius,
            COLORS.paper
        );
        svg.appendChild(innerZone);
    }

    drawBoundaryRings(svg) {
        const half = this.ringBandWidth / 2;

        // Ecological ceiling band (outer boundary) - solid band with curved label
        const ecoBand = this.createRing(
            this.centerX, this.centerY,
            this.ecologicalCeilingRadius - half,
            this.ecologicalCeilingRadius + half,
            COLORS.ring
        );
        svg.appendChild(ecoBand);

        // Social foundation band (inner boundary) - solid band with curved label
        const socialBand = this.createRing(
            this.centerX, this.centerY,
            this.socialFoundationRadius - half,
            this.socialFoundationRadius + half,
            COLORS.ring
        );
        svg.appendChild(socialBand);

        // Curved ring labels, set directly on the bands (top arc, reading left-to-right)
        this.addCurvedRingLabel(svg, 'ecoRingPath', 'ECOLOGICAL CEILING', this.ecologicalCeilingRadius);
        this.addCurvedRingLabel(svg, 'socialRingPath', 'SOCIAL FOUNDATION', this.socialFoundationRadius);
    }

    addCurvedRingLabel(svg, pathId, text, radius) {
        // Invisible arc (top half, left-to-right) for the label to follow
        const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('id', pathId);
        path.setAttribute(
            'd',
            `M ${this.centerX - radius} ${this.centerY} A ${radius} ${radius} 0 0 1 ${this.centerX + radius} ${this.centerY}`
        );
        path.setAttribute('fill', 'none');
        defs.appendChild(path);
        svg.appendChild(defs);

        const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        label.setAttribute('font-size', '10px');
        label.setAttribute('font-weight', 'bold');
        label.setAttribute('fill', '#FFFFFF');
        label.setAttribute('letter-spacing', '2px');
        label.setAttribute('text-anchor', 'middle');
        label.setAttribute('dy', '3.5'); // Vertically centers the text on the band

        const textPath = document.createElementNS('http://www.w3.org/2000/svg', 'textPath');
        textPath.setAttribute('href', `#${pathId}`);
        textPath.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', `#${pathId}`);
        textPath.setAttribute('startOffset', '50%');
        textPath.textContent = text;

        label.appendChild(textPath);
        svg.appendChild(label);
    }

    drawDimensionBars(svg, socialDimensions, ecologicalDimensions, labelQueue) {
        // Each ring spans the full circle independently (12 social dimensions all the way
        // round the hole, 7 ecological ones all the way round the ceiling) - they used to
        // share one combined angle budget sized by both counts together, which gave social
        // 14/21 of the circle and ecological the remaining 7/21 immediately after it, so the
        // ecological ring was squeezed into one clustered third of the circle instead of
        // wrapping all the way round its own ring.
        let angle = -Math.PI / 2; // Start at top
        const socialAngleStep = (2 * Math.PI) / socialDimensions.length;
        const socialHalfWidth = (socialAngleStep * this.innerFillFraction) / 2;
        socialDimensions.forEach(dim => {
            this.drawSocialBar(svg, dim, angle, socialHalfWidth, labelQueue);
            angle += socialAngleStep;
        });

        angle = -Math.PI / 2; // Start at top, independently of the social ring
        const ecoAngleStep = (2 * Math.PI) / ecologicalDimensions.length;
        const ecoHalfWidth = (ecoAngleStep * this.outerFillFraction) / 2;
        ecologicalDimensions.forEach(dim => {
            this.drawEcologicalBar(svg, dim, angle, ecoHalfWidth, labelQueue);
            angle += ecoAngleStep;
        });
    }

    drawSocialBar(svg, dimension, angle, halfWidthRad, labelQueue) {
        // Inner bars start at the foundation ring and grow inward. Every dimension gets a
        // visible bar - including "met" - at a fixed, shorter length, so the ring reads as a
        // full flower of bars rather than a gap where good news lives.
        const outerEdge = this.innerBarStart;
        let barEndRadius = dimension.status === 'met'
            ? outerEdge - this.innerMetLength
            : outerEdge - this.innerBarTravel * dimension.extent;
        // A real but tiny extent would otherwise draw a sliver too short for the on-bar label
        // to sit along; floor every bar at the same length as a "met" one.
        barEndRadius = Math.min(barEndRadius, outerEdge - this.innerMetLength);
        const barColor = severityFillColor(dimension.status, dimension.extent);

        const bar = this.createBar(this.centerX, this.centerY, barEndRadius, outerEdge, angle, halfWidthRad, barColor);
        svg.appendChild(bar);

        // Label drawn later (after both rings), anchored at the social foundation ring (the
        // bar's near edge) and reading inward - not centred on the bar's own length.
        labelQueue.push({ dimensionName: dimension.dimension, angle, ringRadius: outerEdge, tipRadius: barEndRadius, type: 'social' });
    }

    drawEcologicalBar(svg, dimension, angle, halfWidthRad, labelQueue) {
        // Outer bars start at the ceiling ring and grow outward.
        const innerEdge = this.outerBarStart;
        let barEndRadius = (dimension.status === 'met' || dimension.status === 'within')
            ? innerEdge + this.outerMinLength
            : innerEdge + this.outerLengthScale * dimension.extent;
        // A real but tiny extent would otherwise draw a sliver too short for the on-bar label
        // to sit along; floor every bar at the same length as a "met" one.
        barEndRadius = Math.max(barEndRadius, innerEdge + this.outerMinLength);
        const barColor = severityFillColor(dimension.status, dimension.extent);

        const bar = this.createBar(this.centerX, this.centerY, innerEdge, barEndRadius, angle, halfWidthRad, barColor);
        svg.appendChild(bar);

        // Label drawn later (after both rings), anchored at the ecological ceiling ring (the
        // bar's near edge) and reading outward - not centred on the bar's own length.
        labelQueue.push({ dimensionName: dimension.dimension, angle, ringRadius: innerEdge, tipRadius: barEndRadius, type: 'ecological' });
    }

    createBar(cx, cy, innerR, outerR, angle, halfWidthRad, color) {
        // Calculate bar corners
        const startAngle = angle - halfWidthRad;
        const endAngle = angle + halfWidthRad;

        const x1 = cx + innerR * Math.cos(startAngle);
        const y1 = cy + innerR * Math.sin(startAngle);
        const x2 = cx + outerR * Math.cos(startAngle);
        const y2 = cy + outerR * Math.sin(startAngle);
        const x3 = cx + outerR * Math.cos(endAngle);
        const y3 = cy + outerR * Math.sin(endAngle);
        const x4 = cx + innerR * Math.cos(endAngle);
        const y4 = cy + innerR * Math.sin(endAngle);

        const path = `
            M ${x1} ${y1}
            L ${x2} ${y2}
            L ${x3} ${y3}
            L ${x4} ${y4}
            Z
        `;

        const bar = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        bar.setAttribute('d', path);
        bar.setAttribute('fill', color);
        bar.setAttribute('stroke', COLORS.outline);
        bar.setAttribute('stroke-width', '1');

        return bar;
    }

    addDimensionLabel(svg, dimensionName, angle, ringRadius, tipRadius, type) {
        // Anchored at the boundary ring, reading along the bar towards its tip - not centred
        // on the bar. The SVG rotate() transform maps local +X to the outward radial direction
        // when not flipped, and to the inward direction when flipped 180° for readability - so
        // which text-anchor ('start' or 'end') reads "towards the tip" depends on BOTH that
        // flip AND which way this bar actually grows (outward for ecological, inward for
        // social): they must agree (outward-growth + flip, or inward-growth + no flip) to read
        // "end", and disagree to read "start". Getting this wrong (as a previous version did,
        // by using the ecological-only answer for both ring types) anchors the inner ring's
        // labels at the wrong end of the bar - flush with the tip instead of the ring.
        const rotation = (angle * 180 / Math.PI);
        const flip = rotation > 90 && rotation < 270;
        const adjustedRotation = flip ? rotation + 180 : rotation;
        const outwardGrowth = tipRadius > ringRadius;
        const textAnchor = (outwardGrowth === flip) ? 'end' : 'start';

        // Small inset so the label starts just inside the bar, not flush on the ring stroke.
        // Always anchored at the ring (never the tip), so even a short label stays flush
        // against the ring instead of floating near the tip with a gap before it.
        const inset = 6;
        const anchorRadius = ringRadius + Math.sign(tipRadius - ringRadius) * inset;
        const x = this.centerX + anchorRadius * Math.cos(angle);
        const y = this.centerY + anchorRadius * Math.sin(angle);

        // Format name
        const label = DIMENSION_DISPLAY_NAMES[dimensionName] || dimensionName
            .replace(/_/g, ' ')
            .split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');

        // Outer (ecological) labels run along longer bars and get the larger size; inner
        // (social) bars are shorter, so their labels are smaller to match.
        const fontSize = type === 'ecological' ? 9.5 : 7.5;

        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', x);
        text.setAttribute('y', y);
        text.setAttribute('text-anchor', textAnchor);
        text.setAttribute('dominant-baseline', 'middle');
        text.setAttribute('font-size', `${fontSize}px`);
        text.setAttribute('font-weight', '600');
        // White fill with a dark semi-transparent outline (not a solid colour) so the label
        // reads over any of the bar colours it sits on top of.
        text.setAttribute('fill', COLORS.outline);
        text.setAttribute('stroke', 'rgba(0,0,0,0.45)');
        text.setAttribute('stroke-width', '3px');
        text.setAttribute('paint-order', 'stroke');
        text.setAttribute('transform', `rotate(${adjustedRotation}, ${x}, ${y})`);

        text.textContent = label;
        svg.appendChild(text);
    }

    drawLegend() {
        const legend = document.createElement('div');
        legend.style.cssText = 'display:flex; flex-wrap:wrap; justify-content:center; gap:16px 24px; margin-top:12px; font-family:inherit;';
        [
            ['Met / within limit', COLORS.met],
            ['Moderate', COLORS.moderate],
            ['Significant', COLORS.significant],
            ['No threshold yet', COLORS.descriptive]
        ].forEach(([label, color]) => {
            const item = document.createElement('span');
            item.style.cssText = 'display:inline-flex; align-items:center; gap:7px; font-size:12px; font-weight:600;';
            const swatch = document.createElement('span');
            swatch.style.cssText = `display:inline-block; width:12px; height:12px; border-radius:3px; background:${color}; border:1px solid rgba(0,0,0,0.15); flex-shrink:0;`;
            item.appendChild(swatch);
            item.appendChild(document.createTextNode(label));
            legend.appendChild(item);
        });
        this.container.appendChild(legend);
    }

    drawEmptyState(svg) {
        const text = this.createText(
            this.centerX,
            this.centerY,
            'No dimension data available',
            '16px',
            'normal',
            '#999'
        );
        svg.appendChild(text);
    }

    createRing(cx, cy, innerR, outerR, fill) {
        const path = `
            M ${cx - outerR} ${cy}
            A ${outerR} ${outerR} 0 1 1 ${cx + outerR} ${cy}
            A ${outerR} ${outerR} 0 1 1 ${cx - outerR} ${cy}
            M ${cx - innerR} ${cy}
            A ${innerR} ${innerR} 0 1 0 ${cx + innerR} ${cy}
            A ${innerR} ${innerR} 0 1 0 ${cx - innerR} ${cy}
        `;

        const ring = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        ring.setAttribute('d', path);
        ring.setAttribute('fill', fill);
        ring.setAttribute('fill-rule', 'evenodd');
        return ring;
    }

    createCircle(cx, cy, r, fill, stroke = 'none', strokeWidth = 0) {
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', cx);
        circle.setAttribute('cy', cy);
        circle.setAttribute('r', r);
        circle.setAttribute('fill', fill);
        circle.setAttribute('stroke', stroke);
        circle.setAttribute('stroke-width', strokeWidth);
        return circle;
    }

    createText(x, y, content, fontSize, fontWeight, fill) {
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', x);
        text.setAttribute('y', y);
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('font-size', fontSize);
        text.setAttribute('font-weight', fontWeight);
        text.setAttribute('fill', fill);
        text.textContent = content;
        return text;
    }
}

// Export for use in app.js
window.DoughnutChart = DoughnutChart;
