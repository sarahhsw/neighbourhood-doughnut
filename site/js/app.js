// Neighbourhood Doughnut Portrait - Main App

let wardData = null;
let currentChart = null;

// Global function to initialize tooltips for trend charts
function initializeTooltips(chartKey) {
    const chartId = 'trend-chart-' + chartKey;
    const tooltipId = 'html-tooltip-' + chartKey;

    const chartSvg = document.getElementById(chartId);
    const tooltip = document.getElementById(tooltipId);
    const periodElem = document.getElementById('html-tooltip-period-' + chartKey);
    const valueElem = document.getElementById('html-tooltip-value-' + chartKey);

    if (!chartSvg || !tooltip) {
        return;
    }

    const circles = chartSvg.querySelectorAll('.chart-hit-area');

    if (circles.length === 0) {
        return;
    }

    let hideTimer;
    circles.forEach(function(circle, idx) {
        const show = function() {
            clearTimeout(hideTimer);
            const period = this.getAttribute('data-period');
            const value = this.getAttribute('data-value');
            const unit = this.getAttribute('data-unit') || '';

            periodElem.textContent = period;
            valueElem.textContent = value + (unit ? ' ' + unit : '');

            // Dots drawn on top of each other can't be hovered one by one, so list them all
            const stacked = [...circles].filter(c => c.getAttribute('cx') === this.getAttribute('cx')
                && Math.abs(c.getAttribute('cy') - this.getAttribute('cy')) < 6);
            if (stacked.length > 1) {
                periodElem.textContent = period.split(' · ')[0];
                valueElem.textContent = stacked.map(c =>
                    `${c.getAttribute('data-series')}: ${c.getAttribute('data-value')}${unit ? ' ' + unit : ''}`).join('\n');
            }

            const rect = chartSvg.getBoundingClientRect();
            const circleX = parseFloat(this.getAttribute('cx'));
            const circleY = parseFloat(this.getAttribute('cy'));

            const svgWidth = chartSvg.viewBox.baseVal.width;
            const svgHeight = chartSvg.viewBox.baseVal.height;
            const scaleX = rect.width / svgWidth;
            const scaleY = rect.height / svgHeight;

            const pageX = rect.left + (circleX * scaleX);
            const pageY = rect.top + (circleY * scaleY);

            // Position tooltip
            tooltip.style.left = '0px'; // measure at full width before placing
            tooltip.style.top = (pageY - 55) + 'px';
            tooltip.style.display = 'block';
            const maxLeft = document.documentElement.clientWidth - tooltip.offsetWidth - 8;
            tooltip.style.left = Math.max(8, Math.min(pageX + 15, maxLeft)) + 'px';

            // Trigger fade-in animation
            setTimeout(() => {
                tooltip.style.opacity = '1';
            }, 10);
        };
        const hide = function() {
            tooltip.style.opacity = '0';
            hideTimer = setTimeout(() => {
                tooltip.style.display = 'none';
            }, 200);
        };
        // Mouse: hover. Touch: tap to show, and the tooltip stays until the next tap elsewhere
        // (browsers send a mouse-leave straight after a tap, which would hide it at once).
        circle.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') show.call(circle); });
        circle.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hide(); });
        circle.addEventListener('click', show);
    });

    document.addEventListener('pointerdown', function hideOnTapElsewhere(e) {
        if (!chartSvg.isConnected) {
            document.removeEventListener('pointerdown', hideOnTapElsewhere);
        }
        if (!chartSvg.isConnected || !e.target.closest('.chart-hit-area')) {
            tooltip.style.opacity = '0';
            tooltip.style.display = 'none';
        }
    });
}

async function loadWardData() {
    try {
        // Add cache-busting parameter
        const [data, { targets }] = await Promise.all(
            ['data/wards/ladywell.json', 'data/doughnut_targets.json'].map(async file => {
                const response = await fetch(file + '?v=' + Date.now());
                if (!response.ok) throw new Error('Failed to load ' + file);
                return response.json();
            })
        );
        // Each indicator's target for the doughnut (see indicatorExtent in chart.js)
        [...data.local_social, ...data.local_ecological].forEach(ind => {
            ind.score = targets.find(t => t.dimension === ind.dimension && t.indicator === ind.indicator);
        });
        return data;
    } catch (error) {
        console.error('Error loading data:', error);
        document.getElementById('dimensions-detail').innerHTML = `
            <p class="loading" style="color: #ef5350;">
                Error loading ward data. Please ensure ladywell.json exists in data/wards/
            </p>
        `;
        return null;
    }
}

function updateCounts() {
    document.getElementById('generated-at').textContent = new Date(wardData.generated_at)
        .toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

function renderPinnedCards() {
    const socialDims = wardData.local_social;
    const ecologicalDims = wardData.local_ecological;

    const socialGrouped = groupDimensions(socialDims);
    const ecoGrouped = groupDimensions(ecologicalDims);

    // Render social cards
    const socialCardsContainer = document.getElementById('social-cards');
    if (Object.keys(socialGrouped).length === 0) {
        const emptyNote = 'No social data loaded yet.';
        socialCardsContainer.innerHTML = `<p class="empty-state">${emptyNote}</p>`;
    } else {
        socialCardsContainer.innerHTML = Object.keys(socialGrouped).sort((a, b) => formatDimensionName(a).localeCompare(formatDimensionName(b))).map(dimName => {
            const indicators = socialGrouped[dimName];
            // Same status/extent/colour logic as the central ring (chart.js), so the dot
            // always agrees with that dimension's wedge.
            const status = blendStatus(indicators);
            const { extent } = computeDimensionExtent(indicators);
            const dotColor = severityFillColor(status, extent);

            return `
                <button class="dimension-card" data-dimension="${dimName}" data-ring="social">
                    ${formatDimensionName(dimName)}
                    <span class="status-dot" style="background:${dotColor}"></span>
                </button>
            `;
        }).join('');
    }

    // Render ecological cards
    const ecoCardsContainer = document.getElementById('ecological-cards');
    if (Object.keys(ecoGrouped).length === 0) {
        const emptyNote = 'No ecological data loaded yet.';
        ecoCardsContainer.innerHTML = `<p class="empty-state">${emptyNote}</p>`;
    } else {
        ecoCardsContainer.innerHTML = Object.keys(ecoGrouped).sort((a, b) => formatDimensionName(a).localeCompare(formatDimensionName(b))).map(dimName => {
            const indicators = ecoGrouped[dimName];
            // Same status/extent/colour logic as the central ring (chart.js), so the dot
            // always agrees with that dimension's wedge.
            const status = blendStatus(indicators);
            const { extent } = computeDimensionExtent(indicators);
            const dotColor = severityFillColor(status, extent);

            return `
                <button class="dimension-card" data-dimension="${dimName}" data-ring="ecological">
                    ${formatDimensionName(dimName)}
                    <span class="status-dot" style="background:${dotColor}"></span>
                </button>
            `;
        }).join('');
    }

    // Add click handlers to dimension cards
    document.querySelectorAll('.dimension-card').forEach(card => {
        card.addEventListener('click', () => {
            const dimName = card.dataset.dimension;
            const ring = card.dataset.ring;
            openDimensionDetail(dimName, ring);
        });
    });
}

function renderChart() {
    if (!wardData) return;

    currentChart = new DoughnutChart('doughnut-chart', wardData);
    currentChart.render();
    updateCounts();
    renderPinnedCards();
}

function openDimensionDetail(dimName, ring) {
    const allDims = [...wardData.local_social, ...wardData.local_ecological];

    const grouped = groupDimensions(allDims);
    const indicators = grouped[dimName];

    if (!indicators || indicators.length === 0) return;

    // Use first indicator as representative (or blend later)
    const dimension = indicators[0];

    // Render detail view
    renderDimensionDetail(dimension, indicators, ring);

    // Show overlay
    const overlay = document.getElementById('dimension-overlay');
    overlay.classList.remove('hidden');
    overlay.classList.add('visible');
}

function closeDimensionDetail() {
    const overlay = document.getElementById('dimension-overlay');
    overlay.classList.remove('visible');
    overlay.classList.add('hidden');
}

// On phones a chart is drawn at the width it will be shown, so it fills the column and its
// labels keep their real size instead of shrinking with a 600px drawing.
const PHONE_MAX_WIDTH = 767;
const PAGE_SIDE_PADDING = 44;
function chartFrame() {
    const compact = window.innerWidth <= PHONE_MAX_WIDTH;
    return { compact, width: compact ? Math.min(600, Math.max(260, window.innerWidth - PAGE_SIDE_PADDING)) : 600 };
}

// Legend as HTML under a chart. items: [{label, color}]
function chartLegend(items) {
    return `<div class="chart-legend">${items.map(i =>
        `<span><i style="background:${i.color}"></i>${i.label}</span>`).join('')}</div>`;
}

// The headline value already carries its "%", so don't repeat the sign in the label beside it:
// "32%" + "% of properties at risk" reads "32% of properties at risk".
function labelBesideValue(label, unit) {
    if (!unit || !unit.startsWith('%')) return label;
    return label
        .replace(` (${unit})`, '')
        .replace(`(${unit}, `, '(')
        .replace(/^% /, '')
        .replace('% of', 'share of');
}

// Source lines name the publisher and dataset only. Table numbers, release dates and secondary
// releases stay in the data files' full source names and notes.
const SHORT_SOURCE_NAMES = {
    "DESNZ - Clean Power 2030 metrics: data tables (April 2026), Table 1; Energy Trends Table 6.1 (December 2026), generation by nation": "DESNZ - Clean Power 2030 metrics",
    "DLUHC / MHCLG Statutory Homelessness - Detailed Local Authority Level Tables (Table TA1)": "MHCLG - Statutory homelessness tables",
    "ONS Annual Survey of Hours and Earnings (ASHE) Table 8 - place of residence by local authority": "ONS - Annual Survey of Hours and Earnings",
    "OCSI - Extreme Heat Vulnerability Index (August 2026), LSOA scores and ranks": "OCSI - Extreme Heat Vulnerability Index, August 2026",
    "OHID Fingertips Diabetes Profile - QOF prevalence, 17+": "OHID - Diabetes profile",
    "Environment Agency - Water Resources Management Plan (WRMP) Annual Review Data, with 2017/18 to 2019/20 leakage from Thames Water's Annual Performance Report 2025/26": "Environment Agency - Water resources annual review; Thames Water annual report 2025/26",
    "Environment Agency - Water Resources Management Plan (WRMP) Annual Review Data, published December 2026": "Environment Agency - Water resources annual review, December 2026",
    "Environment Agency - Catchment Data Explorer, Ravensbourne (Catford to Deptford) water body GB106039023270": "Environment Agency - Catchment Data Explorer",
    "Environment Agency - Thames Water Environmental Performance Assessment data report 2025 (November 2026)": "Environment Agency - Thames Water performance report, 2025",
    "Environment Agency - Risk of Flooding from Rivers and Sea (December 2026) and Risk of Flooding from Surface Water (November 2026)": "Environment Agency - Flood risk maps, November and December 2026",
    "thinkbroadband Local Broadband Statistics (Lewisham), derived from Ofcom's postcode-level open coverage data": "thinkbroadband - Local broadband statistics, from Ofcom data",
    "Ofcom Connected Nations data (January 2026), via ONS 'Explore local statistics' - 5G coverage (Lewisham)": "Ofcom Connected Nations, January 2026, via ONS",
    "Lewisham Council: Main Grants Programme Allocations 2026-2029 (Mayor & Cabinet, 21 Jan 2026); Main Grants and Arts and Culture Grants Programme Allocations 2022-25 (Mayor & Cabinet, 2 Feb 2022)": "Lewisham Council - Main grants and arts grants allocations, 2022 and 2026",
    "DCMS Community and Engagement Survey 2025/26 - Arts (data tables I7 and I8); DCMS Participation Survey annual reports 2022/23-2024/25": "DCMS - Community and Engagement Survey 2025/26 and Participation Survey",
    "Department for Education - Participation in education, training and NEET age 16 to 17 by local authority, 2025-26": "Department for Education - Participation in education and training, 2025-26",
    "Ofsted - Childcare providers and inspections: management information (as at 30 June 2026); ONS mid-year population estimates": "Ofsted - Childcare providers, June 2026; ONS population estimates",
    "ONS - Energy Performance Certificate (EPC) Band C or above, England and Wales (March 2025 edition, released 28 October 2025), MSOA Table 3a; household weights from DESNZ Sub-regional fuel poverty 2026 (2024 data), Table 4": "ONS - Energy Performance Certificates, March 2025; DESNZ household numbers",
    "DESNZ - Sub-regional fuel poverty statistics, 2026 (2024 data) and earlier LILEE releases (2019-2023 data), LSOA and local authority tables": "DESNZ - Sub-regional fuel poverty statistics, 2026 and earlier",
    "Metropolitan Police Service - MPS Recorded Crime: Geographic Breakdown (London Datastore); ONS small-area population estimates (Nomis)": "Metropolitan Police - Recorded crime; ONS population estimates",
    "MOPAC Public Attitude Survey - Police and Crime Plan Dashboard (results by borough)": "Mayor's Office for Policing and Crime - Public Attitude Survey",
    "Community and Engagement Survey 2025/26 - Civic engagement (Table A3, by local authority); Community Life Survey 2024/25 annual data tables (Timeseries, Table X1c)": "DCMS - Community and Engagement Survey 2025/26; Community Life Survey 2024/25",
    "Community and Engagement Survey 2025/26 - Influencing local decisions (Table B3, by local authority); Community Life Survey 2024/25 annual data tables (Timeseries, Table B5c)": "DCMS - Community and Engagement Survey 2025/26; Community Life Survey 2024/25",
    "Community and Engagement Survey 2025/26 - Loneliness (Table C3, by local authority); Community Life Survey 2024/25 annual data tables (Timeseries, Table A1c)": "DCMS - Community and Engagement Survey 2025/26; Community Life Survey 2024/25",
    "Community and Engagement Survey 2025/26 - Neighbourhood and community (Table D15, by local authority); Community Life Survey 2024/25 annual data tables (Timeseries, Table B6c)": "DCMS - Community and Engagement Survey 2025/26; Community Life Survey 2024/25",
    "Community and Engagement Survey 2025/26 - Volunteering and charitable giving (Table G13, by local authority); Community Life Survey 2024/25 annual data tables (Table C1c(F))": "DCMS - Community and Engagement Survey 2025/26; Community Life Survey 2024/25",
    "ONS Annual Population Survey via NOMIS (dataset NM_17_5) - employment rates by sex, ethnicity and disability": "ONS - Annual Population Survey, via Nomis",
    "OHID National Dental Epidemiology Programme (NDEP) - oral health surveys of 5-year-olds and Year 6 children": "OHID - National Dental Epidemiology Programme",
    "Greater London Authority - Tree Canopy Cover, 2024 edition, based mainly on 2022 aerial images (ward and borough statistics)": "Greater London Authority - Tree canopy cover, 2024 edition",
    "Greater London Authority - Green Cover, 2024 edition, based mainly on 2022 aerial images (ward and borough statistics)": "Greater London Authority - Green cover, 2024 edition",
    "Greater London Authority / GiGL - London Local Nature Recovery Strategy (LNRS) open data layers (April 2026)": "Greater London Authority / GiGL - London Local Nature Recovery Strategy data",
    "DESNZ - Total final energy consumption at regional and local authority level: 2005 to 2024 (July 2026)": "DESNZ - Local energy consumption, 2005 to 2024",
    "DESNZ - Regional Renewable Statistics: renewable electricity by local authority 2014-2025 (September 2026); Digest of UK Energy Statistics, Table 6.2 (July 2026)": "DESNZ - Regional Renewable Statistics; Digest of UK Energy Statistics",
    "Defra - Local authority collected waste management: annual results 2024/25 (March 2026), Tables 3 and 3a": "Defra - Local authority waste statistics, 2024/25",
    "Defra - Air quality compliance assessment 2025: modelled data and reports (CMAQ-Urban); UK-AIR PCM background maps, 2015-2024": "Defra - Air quality assessment 2025 and UK-AIR background maps",
    "DESNZ - UK local authority and regional greenhouse gas emissions statistics, 2005 to 2024 (June 2026), Table 1.1": "DESNZ - Local greenhouse gas emissions, 2005 to 2024",
    "Defra - Access to green and blue space in England (official statistics in development, March 2026)": "Defra - Access to green and blue space in England, March 2026",
    "Our calculation from Copernicus Sentinel-2 satellite images (May to August 2026), the Environment Agency's laser-scanned height map (2022 edition) and Ordnance Survey's OS Open Rivers": "Our calculation from Copernicus satellite images, 2026, Environment Agency height data and Ordnance Survey rivers"
};
function sourceLabel(name) {
    return SHORT_SOURCE_NAMES[name] || name;
}

function renderTrendChart(allIndicators, dimension) {
    console.log('renderTrendChart called with:', allIndicators, dimension);

    // Check if any indicators have trend data
    const indicatorsWithTrend = allIndicators.filter(ind => ind.trend && ind.trend.length > 0);

    console.log('Indicators with trend:', indicatorsWithTrend.length);

    if (indicatorsWithTrend.length === 0) {
        console.log('No trend data available - returning empty string');
        return ''; // No trend data available
    }

    // Split each indicator's trend into series. A trend point may carry an optional
    // `series` label (e.g. "England", "Lewisham") when one indicator's chart mixes
    // geographies or survey versions - each label gets its own line, colour and legend
    // entry, so a change of geography or method is never drawn as one continuous line.
    // Points without a label form a single series per indicator, as before.
    const chartTitle = indicatorsWithTrend[0].indicator.replace(/\s*\((Male|Female|Reception|Year 6|Owner-occupied|Private rented|Social rented|Women vs men|Ethnic minority vs White|Disabled vs non-disabled|Nitrogen dioxide, NO2|Fine particles, PM2\.5|All particles up to 10 microns, PM10)\)$/, '');
    // A page can hold several charts, so ids carry the indicator as well as the dimension
    const chartKey = `${dimension.dimension}-${chartTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    const seriesList = [];
    indicatorsWithTrend.forEach(ind => {
        const labels = [...new Set(ind.trend.map(t => t.series || ''))];
        labels.forEach(label => {
            const fallbackLabel = ind.indicator.replace(chartTitle, '').trim().replace(/^\(|\)$/g, '') || ind.indicator;
            seriesList.push({
                ind,
                label: label || fallbackLabel,
                points: ind.trend.filter(t => (t.series || '') === label)
            });
        });
    });
    const showLegend = seriesList.length > 1;

    // Chart dimensions - the legend sits in the right margin when its labels are short. On
    // phones, or when they are long, it goes under the chart so the plot takes the full width.
    const { compact, width } = chartFrame();
    const longestLabel = showLegend ? Math.max(...seriesList.map(s => s.label.length)) : 0;
    const legendBelow = showLegend && (compact || longestLabel > 20);
    const height = legendBelow && !compact ? 340 : 280;
    const margin = compact
        ? { top: 12, right: 20, bottom: 30, left: 40 }
        : { top: 20, right: legendBelow ? 28 : Math.max(120, Math.ceil(40 + longestLabel * 6.2)), bottom: 35, left: 50 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    // Get all unique periods and sort them
    // "Mar 2026" must sort after "Nov 2025", so month labels are ordered by year, then month
    const periodSortKey = period => {
        const m = /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* (\d{4})/.exec(period);
        if (!m) return period;
        const month = 'JanFebMarAprMayJunJulAugSepOctNovDec'.indexOf(m[1]) / 3 + 1;
        return `${m[2]}-${String(month).padStart(2, '0')}`;
    };
    const allPeriods = [...new Set(indicatorsWithTrend.flatMap(ind => ind.trend.map(t => t.period)))]
        .sort((a, b) => (periodSortKey(a) < periodSortKey(b) ? -1 : 1));

    // Get min/max values for Y axis
    const allValues = indicatorsWithTrend.flatMap(ind => ind.trend.map(t => t.value));
    const minValue = Math.min(...allValues);
    const maxValue = Math.max(...allValues);
    const valueRange = maxValue - minValue;
    const paddedMin = Math.floor(minValue - valueRange * 0.1);
    const yMin = minValue >= 0 ? Math.max(0, paddedMin) : paddedMin; // no negative axis for data that has none
    const yMax = Math.ceil(maxValue + valueRange * 0.1);

    // Create scales
    const xScale = (index) => margin.left + (allPeriods.length > 1 ? (index / (allPeriods.length - 1)) * chartWidth : chartWidth / 2);
    const yScale = (value) => margin.top + chartHeight - ((value - yMin) / (yMax - yMin)) * chartHeight;

    // Colors for different series
    const colors = ['#E8542D', '#4B3F8F', '#3F8F5B', '#E8A23A'];

    let svg = `
        <div class="detail-section">
            <h3>${chartTitle}</h3>
            <svg width="100%" ${compact ? '' : `height="${height}"`} viewBox="0 0 ${width} ${height}" style="max-width: 600px;${compact ? ' height: auto; display: block;' : ''}" id="trend-chart-${chartKey}">
                <!-- Y axis -->
                <line x1="${margin.left}" y1="${margin.top}" x2="${margin.left}" y2="${height - margin.bottom}" stroke="#999" stroke-width="1"/>
                <!-- X axis -->
                <line x1="${margin.left}" y1="${height - margin.bottom}" x2="${width - margin.right}" y2="${height - margin.bottom}" stroke="#999" stroke-width="1"/>
    `;

    // Draw a line for each series
    // Named series keep the same colour on every chart, so "Lewisham" always reads as the
    // local line and "England" as the national one.
    const namedColors = { 'England': '#E8542D', 'England, new survey': '#E8A23A', 'Lewisham': '#4B3F8F', 'Inner London East': '#4B3F8F', 'London': '#7A7A7A', 'Ladywell': '#3F8F5B', 'Ladywell area (est.)': '#3F8F5B' };
    const seriesColor = (series, i) => namedColors[series.label] || colors[i % colors.length];
    seriesList.forEach((series, seriesIndex) => {
        const color = seriesColor(series, seriesIndex);
        const ind = series.ind;

        // A point can carry `break: true` to mean "not continuous with the previous
        // point" (e.g. a modelling-method change the reader doesn't need a second
        // legend entry to understand) - split the line into separate polyline
        // segments there, same colour, no extra legend entry.
        const segments = [[]];
        series.points.forEach(point => {
            if (point.break && segments[segments.length - 1].length > 0) {
                segments.push([]);
            }
            segments[segments.length - 1].push(point);
        });
        segments.forEach(segment => {
            if (segment.length === 0) return;
            const points = segment.map(point => {
                const x = xScale(allPeriods.indexOf(point.period));
                const y = yScale(point.value);
                return `${x},${y}`;
            }).join(' ');
            svg += `
                <!-- Line for ${ind.indicator} - ${series.label} -->
                <polyline points="${points}" fill="none" stroke="${color}" stroke-width="2"/>
            `;
        });

        svg += `
            <!-- Data points -->
        `;

        series.points.forEach((point, i) => {
            const x = xScale(allPeriods.indexOf(point.period));
            const y = yScale(point.value);
            const unit = ind.snapshot.unit || '';
            const periodLabel = point.series ? `${point.period} · ${point.series}` : point.period;
            const dataPointId = `datapoint-${chartKey}-${seriesIndex}-${i}`;
            svg += `
                <!-- Larger invisible hit area -->
                <circle cx="${x}" cy="${y}" r="12" fill="transparent" style="cursor: pointer;"
                    data-period="${periodLabel}" data-value="${point.value}" data-unit="${unit}" data-series="${series.label}" class="chart-hit-area"></circle>
                <!-- Visible data point -->
                <circle id="${dataPointId}" cx="${x}" cy="${y}" r="4" fill="${color}" style="pointer-events: none;"></circle>
            `;
        });

        // Legend (only needed to distinguish multiple lines - the chart title
        // already names the indicator when there's just one). Labels come from the
        // series label, or the same suffix extraction as the headline value-readout
        // labels, not the full indicator name - otherwise a long base name (e.g. "% of
        // children with obesity (Reception)") gets clipped instead of just reading "Reception".
        if (showLegend && !legendBelow) {
            const legendY = margin.top + seriesIndex * 20;
            svg += `
                <line x1="${width - margin.right + 10}" y1="${legendY}" x2="${width - margin.right + 30}" y2="${legendY}" stroke="${color}" stroke-width="2"/>
                <circle cx="${width - margin.right + 20}" cy="${legendY}" r="3" fill="${color}"/>
                <text x="${width - margin.right + 35}" y="${legendY + 4}" font-size="11px" fill="#333">${series.label}</text>
            `;
        }
    });

    // X-axis labels - use midpoint year for rolling periods
    const periodLabel = period => {
        // Extract midpoint year from period like "2011-2013" or "2011 to 2013"
        const years = period.match(/\d{4}/g);
        return years && years.length === 2
            ? Math.round((parseInt(years[0]) + parseInt(years[1])) / 2).toString()
            : period;
    };
    // On phones, count back from the latest period and skip as many labels as they need to fit
    const longestPeriod = Math.max(...allPeriods.map(p => periodLabel(p).length));
    const labelStep = Math.ceil((longestPeriod * 5.8 + 8) / (chartWidth / Math.max(allPeriods.length - 1, 1)));
    allPeriods.forEach((period, i) => {
        const last = allPeriods.length - 1;
        if (compact ? (last - i) % labelStep === 0 : (allPeriods.length <= 6 || i % 2 === 0 || i === last)) {
            const x = xScale(i);
            const label = periodLabel(period);
            // A long last label is right-aligned so the chart edge can't cut it off
            const overruns = compact && x + label.length * 2.9 > width;
            svg += `
                <text x="${overruns ? width : x}" y="${height - margin.bottom + 20}"
                      text-anchor="${overruns ? 'end' : 'middle'}" font-size="10px" fill="#666">${label}</text>
            `;
        }
    });

    // Y-axis labels
    const yTicks = 5;
    for (let i = 0; i <= yTicks; i++) {
        const value = yMin + (yMax - yMin) * (i / yTicks);
        const y = yScale(value);
        svg += `
            <text x="${margin.left - 10}" y="${y + 4}"
                  text-anchor="end" font-size="10px" fill="#666">${maxValue >= 10000 ? Math.round(value / 1000).toLocaleString('en-GB') + 'k' : maxValue >= 1000 ? Math.round(value).toLocaleString('en-GB') : value.toFixed(1)}</text>
            <line x1="${margin.left - 5}" y1="${y}" x2="${margin.left}" y2="${y}" stroke="#999" stroke-width="1"/>
        `;
    }

    svg += `
            </svg>
            ${legendBelow ? chartLegend(seriesList.map((s, i) => ({ label: s.label, color: seriesColor(s, i) }))) : ''}
        </div>
    `;

    // Create tooltip and append to body (outside stacking context)
    const dimName = chartKey;
    setTimeout(() => {
        // Remove any existing tooltip
        const existingTooltip = document.getElementById('html-tooltip-' + dimName);
        if (existingTooltip) {
            existingTooltip.remove();
        }

        // Create new tooltip appended to body
        const tooltip = document.createElement('div');
        tooltip.id = 'html-tooltip-' + dimName;
        tooltip.style.cssText = 'position: fixed; display: none; background: rgba(255, 255, 255, 0.98); border: 1px solid rgba(0, 0, 0, 0.15); border-radius: 8px; padding: 10px 14px; box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15), 0 2px 8px rgba(0, 0, 0, 0.1); pointer-events: none; z-index: 99999; font-family: var(--font-sans); white-space: nowrap; opacity: 0; transition: opacity 0.2s ease; backdrop-filter: blur(8px);';

        const periodDiv = document.createElement('div');
        periodDiv.id = 'html-tooltip-period-' + dimName;
        periodDiv.style.cssText = 'font-weight: 600; margin-bottom: 3px; color: #241226; font-size: 13px; letter-spacing: -0.01em;';

        const valueDiv = document.createElement('div');
        valueDiv.id = 'html-tooltip-value-' + dimName;
        valueDiv.style.cssText = 'white-space: pre-line; color: #4B3F8F; font-size: 15px; font-weight: 700; letter-spacing: -0.02em;';

        tooltip.appendChild(periodDiv);
        tooltip.appendChild(valueDiv);
        document.body.appendChild(tooltip);

        initializeTooltips(dimName);
    }, 100);

    console.log('Trend chart SVG generated, length:', svg.length);
    return svg;
}

// Stacked bars showing the parts of an indicator's total for each year (indicator.breakdown,
// see schema.py). Largest current part sits on the baseline. Each year is one hover/tap/focus
// target whose tooltip lists every part.
const BREAKDOWN_COLORS = ['#E8542D', '#5F50B8', '#E09A2E', '#3F8F5B', '#7A9BE0'];
function renderBreakdownChart(indicator) {
    const { title, unit, note, periods, parts, total } = indicator.breakdown;
    const colorOf = k => parts[k].color || BREAKDOWN_COLORS[k];
    const suffix = unit === '%' ? '%' : ` ${unit}`;
    const { compact, width } = chartFrame();
    const height = 280;
    const margin = { top: 12, right: compact ? 0 : 10, bottom: 35, left: compact ? (unit === '%' ? 32 : 24) : 50 };
    const plotW = width - margin.left - margin.right;
    const plotH = height - margin.top - margin.bottom;
    const totals = periods.map((_, i) => parts.reduce((sum, p) => sum + p.values[i], 0));
    const highest = Math.max(...totals);
    // Shares of a whole always fill a 0-100 axis (rounded parts can add up to 100.01)
    const tickStep = unit === '%' ? 20 : highest > 12 ? 10 : 1;
    const yMax = unit === '%' ? 100 : Math.ceil(highest / tickStep) * tickStep;
    const y = v => margin.top + plotH - (v / yMax) * plotH;
    const slot = plotW / periods.length;
    const barW = Math.min(32, slot * 0.7);
    const baseline = height - margin.bottom;

    let svg = '';
    for (let tick = 0; tick <= yMax; tick += tickStep) {
        svg += `<line x1="${margin.left}" y1="${y(tick)}" x2="${width - margin.right}" y2="${y(tick)}" stroke="${tick === 0 ? '#999' : '#DDD3BE'}" stroke-width="1"/>
            <text x="${margin.left - 10}" y="${y(tick) + 4}" text-anchor="end" font-size="10px" fill="#666">${tick}</text>`;
    }
    periods.forEach((period, i) => {
        const x = margin.left + slot * i + (slot - barW) / 2;
        let base = 0;
        const bars = parts.map((p, k) => {
            const top = y(base + p.values[i]);
            const h = y(base) - top;
            base += p.values[i];
            // 1.5px gap between segments so neighbours read apart without relying on colour
            return `<rect x="${x}" y="${top}" width="${barW}" height="${Math.max(h - 1.5, 1)}" fill="${colorOf(k)}"/>`;
        }).join('');
        const rows = parts.map(p => `${p.label}: ${p.values[i].toFixed(tickStep > 1 ? 1 : 2)}${suffix}`).reverse()
            .concat(total ? [`${total.label}: ${total.values[i].toFixed(1)}${suffix}`] : []).join('|');
        svg += `<g class="mark-tip" tabindex="0" role="img" aria-label="${period}. ${rows.replace(/\|/g, ', ')}" data-tip-title="${period}" data-tip-rows="${rows}">
                <rect x="${margin.left + slot * i}" y="${margin.top}" width="${slot}" height="${plotH}" fill="transparent"/>${bars}
            </g>`;
        if (periods.length <= 6 || i % 2 === 0 || i === periods.length - 1) {
            svg += `<text x="${x + barW / 2}" y="${baseline + 20}" text-anchor="middle" font-size="10px" fill="#666">${period}</text>`;
        }
    });
    return `
        <div class="detail-section">
            <h3>${title}</h3>
            <svg class="breakdown-chart" viewBox="0 0 ${width} ${height}" style="width: 100%; max-width: 600px; height: auto; display: block;">${svg}</svg>
            ${chartLegend(parts.map((p, k) => ({ label: p.label, color: colorOf(k) })))}
            ${note ? `<p class="chart-note">${note}</p>` : ''}
        </div>
    `;
}

// One shared tooltip for any mark with class "mark-tip" (data-tip-title, data-tip-rows split
// on "|"). Works on hover, tap and keyboard focus; native SVG <title> tooltips do nothing on
// touch screens and are slow to appear with a mouse.
function attachMarkTooltips(root) {
    let tip = document.getElementById('mark-tooltip');
    if (!tip) {
        tip = document.createElement('div');
        tip.id = 'mark-tooltip';
        document.body.appendChild(tip);
        const hide = () => { tip.style.display = 'none'; };
        window.addEventListener('scroll', hide, { passive: true });
        document.addEventListener('pointerdown', e => { if (!e.target.closest('.mark-tip')) hide(); });
        document.getElementById('back-button').addEventListener('click', hide);
    }
    const show = (mark, x, y) => {
        tip.currentMark = mark;
        const heading = document.createElement('strong');
        heading.textContent = mark.dataset.tipTitle;
        tip.replaceChildren(heading, ...mark.dataset.tipRows.split('|').filter(Boolean).map(row => {
            const line = document.createElement('div');
            // "Label::text" puts the label in bold
            const [text, name] = row.split('::').reverse();
            if (name) {
                const label = document.createElement('strong');
                label.textContent = name + ': ';
                line.append(label);
                if (name !== 'Benefit') line.style.marginTop = '6px';
            }
            line.append(text);
            return line;
        }));
        tip.style.display = 'block';
        const box = tip.getBoundingClientRect();
        tip.style.left = Math.max(8, Math.min(x + 14, window.innerWidth - box.width - 8)) + 'px';
        const below = Math.max(8, Math.min(y + 18, window.innerHeight - box.height - 8));
        tip.style.top = (y - box.height - 14 > 8 ? y - box.height - 14 : below) + 'px';
    };
    root.querySelectorAll('.mark-tip').forEach(mark => {
        ['pointerenter', 'pointermove', 'pointerdown'].forEach(type =>
            mark.addEventListener(type, e => show(mark, e.clientX, e.clientY)));
        mark.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') tip.style.display = 'none'; });
        mark.addEventListener('focus', () => {
            if (!mark.matches(':focus-visible')) return;
            const r = mark.getBoundingClientRect();
            show(mark, r.left + r.width / 2, r.top + r.height / 2);
        });
        // Tapping a second mark blurs the first after the new tooltip is already showing
        mark.addEventListener('blur', () => { if (tip.currentMark === mark) tip.style.display = 'none'; });
    });
}

// Human-readable label for each geography_of_data value - see DIMENSION_PAGE_SPECIFICATION.md
// for the full taxonomy. Anything not WARD means the figure shown is inherited from a wider
// area applied uniformly to every ward in it, not measured for Ladywell specifically.
const GEOGRAPHY_LABELS = {
    'ward': 'Ward',
    'lsoa_aggregated': 'Neighbourhood (LSOA)',
    'msoa_aggregated': 'Neighbourhood (MSOA)',
    'postcode_aggregated': 'Postcode area',
    'borough_inherited': 'Borough (Lewisham)',
    'water_company': 'Water company (Thames Water)',
    'water_body': 'River water body (Ravensbourne)',
    'london_inherited': 'London-wide',
    'england': 'England-wide',
    'great_britain': 'Great Britain',
    'uk': 'UK-wide',
    'national_inherited': 'England/UK-wide'
};

function geographyLabel(geo) {
    return GEOGRAPHY_LABELS[geo] || null;
}

function renderDimensionDetail(dimension, allIndicators, ring) {
    const container = document.getElementById('detail-container');

    // Same status/extent/colour logic as the central ring and the sidebar card's dot
    // (chart.js's blendStatus/severityFillColor), so this page never disagrees with either.
    const status = blendStatus(allIndicators);

    const ringLabel = ring === 'social' ? 'SOCIAL FOUNDATION' : 'ECOLOGICAL CEILING';
    // Graded label (e.g. "Moderate overshoot") where the dimension has a target
    // behind it, same magnitude the central ring's bar length already encodes
    // (computeDimensionExtent/severityLabel, chart.js); otherwise the plain status word.
    const { extent, hasTarget } = computeDimensionExtent(allIndicators);
    const statusLabel = severityLabel(status, extent, hasTarget);
    const pillBg = severityFillColor(status, extent);
    const pillText = severityTextColor(status, extent);

    // Group indicators by their base name (without gender/age-group suffix)
    const indicatorGroups = {};
    allIndicators.forEach(ind => {
        const baseName = ind.indicator.replace(/\s*\((Male|Female|Reception|Year 6|Owner-occupied|Private rented|Social rented|Women vs men|Ethnic minority vs White|Disabled vs non-disabled|Nitrogen dioxide, NO2|Fine particles, PM2\.5|All particles up to 10 microns, PM10)\)$/, '');
        if (!indicatorGroups[baseName]) {
            indicatorGroups[baseName] = [];
        }
        indicatorGroups[baseName].push(ind);
    });

    // An indicator that helps explain another is shown inside that one's section: both headline
    // values, one chart, one text and both sources.
    const foldedInto = {
        'Sewage pollution incidents, Thames Water area': 'River water body status (Ravensbourne, Catford to Deptford)',
        'Local renewable generation capacity (megawatts)': '% of Great Britain\'s electricity from clean sources'
    };
    Object.entries(foldedInto).forEach(([from, to]) => {
        if (!indicatorGroups[from] || !indicatorGroups[to]) return;
        indicatorGroups[to].push(...indicatorGroups[from]);
        delete indicatorGroups[from];
    });

    // Custom descriptions for specific dimensions
    const dimensionDescriptions = {
        'health': "On the latest estimate, people in Lewisham can expect about 58 years of good health, against about 63 across London. That is down from about 65 just over a decade ago. Healthy years have fallen in every English region recently, so part of the drop is a wider trend. But where people live within the borough is linked to how long they live. Men in its least deprived areas can expect to live almost nine years longer than men in its most deprived.",
        'housing': "Renting takes a large share of pay in Lewisham, and some residents are left without a settled home. The average rent for a one-bedroom home equals about 44% of median pay, and has stayed near that level for a decade. Rising rents and evictions push people into temporary accommodation, where the average stay in London is nearly four years. At the sharpest end, 345 people were seen sleeping rough in 2025/26, nearly a third more than four years earlier. Private renters are also the most likely to live in poor conditions: 16% of private rented homes fall below the government's basic standard, a higher share than for owner-occupied or social homes.",
        'food': "Foodbanks in Lewisham give out far more emergency food than before the pandemic, and diet-related health is mixed. Those in the Trussell network gave out about three times as many emergency parcels in 2025 as in 2018, though the number has eased since its 2023 peak. Child obesity roughly doubles between Reception and Year 6, when it affects about one in four children, slightly more than across London. Tooth decay in five-year-olds and diagnosed diabetes are both below the England average, though diabetes is rising.",
        'water': "Virtually everyone in the UK has safe tap water at home. The harder problems are affording it and the ageing network that carries it. Across Thames Water's area, one in ten households is considered to be in water poverty. Bills have jumped, though more people now get a discount, and Lewisham is in a scheme that signs some households up automatically. More than a fifth of the company's water leaks from its pipes before reaching a tap, a bigger share than at any other company in England. Blocked sewers still push sewage into hundreds of buildings a year.",
        'mobility': "Public transport access in Ladywell is best near the station: planning assessments rate it excellent (PTAL 6) right by Ladywell station and good (PTAL 4) a few streets away. Across Lewisham, 71.6% of residents' trips are made on foot, by bike or by public transport. That is well below the 82.1% Inner London average and short of the Mayor's target of 80% by 2041.",
        'equality': "Pay, work and wealth are all unevenly shared. Jobs near the top of Lewisham residents' pay scale pay nearly two and a half times as much per hour as jobs near the bottom, a wider gap than across England. Across London, 56% of disabled working-age residents are in work, against 80% of non-disabled residents. Women and ethnic minority residents are also less likely to be in work than men and White residents. London households in the bottom half of Britain's households held just 3.8% of the city's wealth in 2016-18. Property makes up about half of London households' wealth, and fewer than half of Lewisham households own their home.",
        'political_voice': "Turnout in Lewisham's mayoral election rose to 42% in May 2026, when the Green Party won control of the council and the mayoralty for the first time. Between elections, residents are unusually active: 48% contacted a councillor or MP, signed a petition or went to a public meeting or protest in the past year, against 41% across London. Yet only about a third, 32%, feel they can personally influence decisions affecting their area, the same as across London.",
        'culture': "Lewisham residents take part in the arts a lot, but local venues and council grants are limited. In 2025/26, 88.5% engaged with the arts at least once, against 83.2% across London. Council grants to arts organisations have been cut by almost 40%. Arts spending has also fallen at councils across England since 2010. Ladywell has only five open venues, about 60% of the borough's density. Many of Lewisham's venues are in Deptford and Brockley instead.",
        'education': "Fewer Lewisham pupils leave school with the basics than across London. In 2025/26, 65.5% got at least a standard pass in both English and Maths GCSE, against 70.9% across London, so about one in three left without it. After 16, few young people drop out of the system altogether: 1.9% of 16 and 17 year olds were not in education, employment or training, close to the London rate. Childcare for the youngest is comparatively plentiful, with about 62 registered places for every 100 children under five, against 47 across London. A fall in the number of young children in the borough has helped.",
        'connectivity': "Lewisham is well connected: about four in five homes and businesses can get full fibre broadband, and outdoor 5G covers the whole borough. Having a connection is only part of it, because people also need to be able to use it. Ladywell's overall risk of digital exclusion is low, at 2.5 out of 10. But that is an average, and it can hide pockets of risk. A third of Ladywell's children live in income-deprived households, and 15% of residents are disabled. London research identifies both groups as more vulnerable to digital exclusion.",
        'energy': "Ladywell's homes are among the least energy-efficient in Lewisham. Around 38% of those with an energy certificate are rated Band C or better, the national benchmark, against 56% across the borough. Many are old: more than half of Ladywell's homes were built before 1930, and only about a quarter of Lewisham's homes that old reach Band C. Fuel poverty is about average, though. Around one in ten Ladywell households are fuel poor, similar to Lewisham and England. The two are linked, because the official measure only counts low-income households living in less efficient homes.",
        'social_cohesion': "Lewisham's communities mostly hold together well. More than four in five adults say people from different backgrounds get on well locally. About three in five volunteered or helped someone out in the past year. Both figures are above the England average. Even so, 8% of Lewisham adults feel lonely often or always. Nationally, loneliness is far more common among disabled adults and people living in the most deprived areas.",
        'income': "Deprivation is patchy within Ladywell: one of its seven neighbourhoods is among England's most deprived for income and employment. In Lewisham, more than a quarter of residents live in poverty after housing costs, close to the London average, and around two-thirds of them are in a family where someone works. Out-of-work benefits reach 18% of working-age residents, above London's 15.4%, while the claimant count of job-seekers equals only about two in five of that total. Since 2020, the rise has mostly come among recipients not required to look for work, a group that includes people too ill to work. Nationally, the number out of work through long-term sickness rose after the pandemic, often alongside depression or anxiety.",
        'peace_justice': "Nearly three in four Lewisham residents feel safe walking alone after dark. For the others, feeling unsafe can decide where they go and when. Recorded crime is higher in Ladywell itself: 119 crimes for every 1,000 residents in the year to October 2026, against 100 across Lewisham. Crime here has risen since 2022, and about half the increase is violence that left nobody injured. Fewer residents trust the service meant to protect them. In the year to March 2026, 60% said they trust the Metropolitan Police, well below the London figure.",
        // Local ecological dimensions (November 2026)
        'water_provisioning': "Ladywell's river and its water supply are both under strain. About a third of homes and businesses are in areas at risk of flooding, partly because rain runs off roofs and roads faster than drains can take it. The Ravensbourne is in moderate health, short of the good standard it is meant to reach. Sewage is part of the pressure on rivers: Thames Water causes far more pollution incidents than the Environment Agency's target allows. Its customers also use more water than the national target for 2038, in an area the government classes as seriously water-stressed.",
        'carbon_sequestration': "Trees and plants help slow climate change. They take in carbon dioxide, the main greenhouse gas that people add to the air, and trees lock the carbon in their wood as they grow. Less carbon dioxide in the air means less warming, and so fewer extreme heatwaves and downpours. Ladywell has more tree cover to do this than London on average: a quarter of the ward lies under tree canopy, against about a fifth. Counting grass, gardens and shrubs too, almost half the ward is green. Its trees take up only a small share of what residents emit, though, so keeping and planting them helps alongside cutting emissions, but can't replace it.",
        'biodiversity_support': "Ladywell's main opportunity for nature is to improve the green spaces it already has. London's nature recovery plan picks out about a quarter of the ward, a larger share than across Lewisham. Most of it is parks and open spaces, and the plan's maps imply that nearly all of it already matters for wildlife. Residents would gain too, because healthy habitats cool the city, reduce flooding and support health. Councils must consider the plan when deciding on new building, and it is meant to steer money for nature to these places.",
        'energy_harvesting': "The electricity reaching Ladywell from the national grid is getting cleaner. Nearly three-quarters of Great Britain's power now comes from clean sources, though reaching the 95% target by 2030 will take many more wind farms. Closer to home, Lewisham could do more. It has less solar power per household than London. Adding more can lower school bills and ease pressure on the national grid. Energy use per resident is low, but mostly because the borough has few workplaces: its homes use about as much as London's. Waste is another gap: only 27.2% is recycled, and food scraps from many flats are burned with other rubbish.",
        'air_quality_regulation': "Ladywell's air is within the law, but still more polluted than the World Health Organization recommends for health. Even away from the busiest roads, nitrogen dioxide is about a third above its guideline, and fine particles are further over. This pollution can trigger asthma attacks and, over time, damage the heart and lungs. Children, older people and those already ill are most at risk. Policy can bring it down: nitrogen dioxide has fallen since 2019, which the Greater London Authority credits to the Ultra Low Emission Zone and cleaner vehicles.",
        'temperature_regulation': "Lewisham's greenhouse gas emissions have more than halved since 2005, to about 2.1 tonnes per resident, below London's 3.0. The council's target is a carbon-neutral borough by 2030. Homes are the largest source, at 45%, and the biggest fall in the past decade came from landfill. Greenhouse gases drive climate change, and hotter summers can be deadly: heat was linked to an estimated 5,258 deaths in England in summer 2026. Three of Ladywell's seven neighbourhoods are among the most vulnerable in England to extreme heat. The biggest difference from the rest of the ward is their housing, scored on overcrowding, energy efficiency and private outdoor space. Parks and water close by lower the risk in most of the ward.",
        'erosion_protection': "Ladywell's parks protect their soil well, but in the streets around them much of the ground has been built or paved over. Soil can be lost in two ways. On slopes and beside the river, rain and running water can carry it off unless plants hold it in place. Ladywell does slightly better at this than Lewisham as a whole, because Ladywell Fields keeps so much of its riverside green. Soil can also be sealed under buildings and paving. Either way, less rain is soaked up and less carbon is stored, and soil that washes away makes the river dirtier. Building new homes on land that was built on before avoids covering more soil, and the council lists several such sites in Ladywell.",
        'wellbeing': "Nearly everyone in Ladywell can walk to nature within 15 minutes, whether a park, woodland or water. Across Lewisham, fewer than two in three households can. But most don't have it on their doorstep: only a quarter have even a small green space very close to home. That matters because good health and wellbeing are more common among people who get two hours or more in nature each week.",
    };

    const plainEnglishText = dimensionDescriptions[dimension.dimension] ||
        `${allIndicators.length} indicator${allIndicators.length > 1 ? 's' : ''} tracked for this dimension. ${status === 'shortfall' ? 'Below the social foundation.' : ''} ${status === 'overshoot' ? 'Exceeding the ecological ceiling.' : ''} ${status === 'met' ? 'Meeting the target.' : ''}`;

    // Function to get contextual "What this measures" text for each indicator
    function getWhatThisMeasures(baseName, firstIndicator, indicators) {
        // Health-specific explanations
        if (baseName === 'Healthy life expectancy at birth') {
            const maleData = indicators.find(ind => ind.indicator.includes('Male'));

            if (maleData && maleData.trend && maleData.trend.length > 0) {
                const latestValue = maleData.snapshot.value;
                const oldestValue = maleData.trend[0].value;
                const decline = oldestValue - latestValue;

                // Lewisham male total life expectancy at birth, 2021-23: 78.3 years
                // (A Picture of Lewisham 2025 - Lewisham Council Public Health)
                const estimatedTotalLE = 78.3;
                const hlePercentage = ((latestValue / estimatedTotalLE) * 100).toFixed(0);

                return `Healthy life expectancy measures the average number of years a person can expect to live in good health from birth. At ${latestValue} years in Lewisham (approximately ${hlePercentage}% of total life expectancy), this sits below London's average of 62.9 years. The indicator has declined by ${decline.toFixed(1)} years from ${oldestValue} years just over a decade ago. Most of that drop came in one step, between 2020-22 and 2021-23. The Office for National Statistics says healthy life expectancy fell in every English region between 2019-21 and 2022-24, but few Lewisham residents are surveyed, so the size of its drop is uncertain. The gap with London points to health inequalities affecting how long residents live without serious illness or disability.`;
            }
        }

        // Housing-specific explanations
        if (baseName === 'Median rent as % of median pay') {
            return `This indicator compares mean rent for a one-bed property to median gross pay - a standard measure of housing affordability. At 43.6% in Lewisham (late 2025), it sits below London's 52% but above England's 42%. A widely used rule of thumb is that housing costs above 30% of income are hard to sustain. The ratio has stayed in the low-to-mid 40s since 2015. That suggests rents here are persistently hard to afford, rather than going through a temporary spike. A ratio this high leaves little room for a rent rise or income shock before a household is at risk.`;
        }

        if (baseName === 'Households in temporary accommodation') {
            return `Temporary accommodation is emergency housing the council must provide to households legally assessed as homeless and in priority need. It includes nightly-paid hotels (the most expensive and often least suitable), council-owned properties, and privately leased units. Nightly-paid hotel stays for families are capped at six weeks by law, but stays overall commonly run for years. As of early 2025, London's average was 3 years 11 months, almost three times the 1 year 4 months outside London. Its use here has been driven by rising rents pricing people out of the market and evictions outpacing the supply of settled homes. Numbers fell in 2025/26. In that time, the council's draft homelessness strategy says, the share of already homeless households it helped into a home rose from 26% to 43%.`;
        }

        if (baseName === '% non-decent homes') {
            return `A home is "non-decent" if it fails to meet basic standards for safety, repair, facilities or thermal comfort - the government's Decent Homes Standard. Private rented homes are typically the least decent of Lewisham's three tenures. A 2021 stock survey found serious safety hazards in 22.7% of local private rented homes. The council then placed Ladywell and four other wards under selective licensing because of poor private-rented conditions. The figures are modelled estimates and the method has changed between years, so the swings may not be real changes in local homes.`;
        }

        if (baseName === 'Rough sleepers') {
            return `Rough sleeping counts people seen sleeping on streets, in doorways, parks, or other outdoor locations by outreach workers over the year - the most visible, and most dangerous, form of homelessness. Lewisham was one of nine London boroughs to achieve a temporary reduction in 2024/25, but the rise since suggests those gains were fragile. The sharp rise in 2023/24 was part of a 19% rise across London, driven partly by more people having to leave asylum accommodation with nowhere else to live. Each person counted here faces acute health risks, vulnerability to violence, and barriers to support. That makes rough sleeping both a symptom of the borough's housing crisis and one of its most severe consequences.`;
        }

        // Food-specific explanations
        if (baseName === 'Emergency food parcels distributed (Trussell network)') {
            return `Lewisham's Trussell-network foodbanks distributed 22,476 emergency parcels in 2025 (7 locations), used here as a proxy for the local food insecurity trend. That's about three times 2018's 7,311. Numbers nearly doubled in 2020, when the pandemic brought a surge in need, then rose again, tracking the national rise Trussell attributes to the cost-of-living crisis. It peaked in 2023 at 25,659 and has eased by over 12% since, as inflation has cooled - though it remains far above pre-pandemic levels.`;
        }

        if (baseName === '% of children with obesity') {
            return `This comes from the National Child Measurement Programme, which weighs and measures children in Reception and Year 6 each year. The near-doubling between the two ages has held in Lewisham every year since measurement began in 2006/07; weight tends to persist or worsen between the two ages in the same children. Lewisham's Year 6 rate has run above the London average in almost every year. Both rates were higher in 2025/26, as across London and England, though Lewisham's rises are within the margin of error. The borough's Whole Systems Approach to Obesity works toward the government's 2018 ambition to halve childhood obesity by 2030. But Lewisham's Year 6 rate has not fallen since then, so the goal looks increasingly out of reach.`;
        }

        if (baseName === '% of children with dental decay') {
            return `Separate national surveys track tooth decay in children. One covers 5-year-olds (Reception age) every two years. The other covered Year 6 children in 2022/23, the only time that age group has been surveyed nationally. Lewisham's most recent Reception figure (18.9%, 2023/24) and Year 6 figure (9.9%, 2022/23) both sit below the London and England averages - one of London's six lowest Reception rates that round. The rate fell to its lowest in 2021/22, in a survey the pandemic had delayed by a year, then rose again.`;
        }

        if (baseName === '% of people over 17 years old with type 2 diabetes') {
            return `This tracks the share of Lewisham residents aged 17+ with diabetes recorded on their GP's disease register. It counts both type 1 and type 2, though type 2 accounts for roughly 90% of diagnosed cases. At 7.2% in 2024/25, up steadily from 5.7% in 2012/13, Lewisham has stayed significantly below the England average (7.9%) throughout, and is now almost level with London's (7.2%). The rise mirrors a national trend in an ageing, increasingly overweight population. Lewisham's Whole Systems Approach to Obesity names preventing type 2 diabetes as one of the direct health benefits of its weight-management work, alongside reducing cardiovascular risk and joint disease.`;
        }

        // Water-specific explanations
        // Water (local social): what water means for people - cost, pipes and sewers
        if (baseName === '% of customers with a discounted water bill') {
            return `About 9% of Thames Water's customers, or 563,000 homes, had a discounted bill in 2025/26, twice the share four years earlier. Numbers rose sharply that year. Thames Water says using data to find people who qualify has helped, including automatic sign-up in 17 boroughs, Lewisham among them. The typical bill also rose by 31% in April 2025, which probably put more households over the scheme's limit of 5% of net income. In 2024/25 one in ten households in its area spent more than 5% of their income after housing costs on water, against 6.8% across England and Wales. This is the usual definition of water poverty. Single parents, single adults of working age and people from ethnic minority communities are more likely to face it.`;
        }

        if (baseName === 'Water leakage (% of total supply)') {
            return `More than a fifth of the water Thames Water puts into its pipes leaks out before it reaches a tap, the highest share of any water company in England. That is about 137 litres a day for every property. Old pipes make it worse: 40% of the company's assets are over 100 years old, and old pipes burst more easily when dry soil shifts or temperatures change quickly. Leakage fell sharply from 2019/20, as the company added repair teams and used sensors to find leaks, but rose again in 2022/23 after a drought and a hard freeze. Water companies have promised to halve leakage by 2050 from its 2017/18 level. Thames Water's has fallen by about 18% so far. It plans to replace 550 km of water mains by 2030.`;
        }

        if (baseName === 'Sewage floods inside buildings, Thames Water area') {
            return `Sewage came up inside homes and other buildings 894 times across Thames Water's area in 2025/26. That is about a fifth fewer than the year before and slightly better than the regulator's target for the company. Flooding outside the building, in places such as gardens, is far more common: 11,083 cases, down by about a tenth. Around nine in ten floods of both kinds came from a blocked sewer, which is why the company asks people not to put wipes or fat down toilets and sinks. Heavy rain can also overload sewers: two extreme storms in July 2021 caused 779 floods inside buildings, the main reason 2021/22 was so high. People who have been flooded describe anxiety, sleepless nights and losing their home insurance.`;
        }

        // Water provisioning (local ecological): the river, its catchment and how much is taken
        if (baseName === '% of properties in areas at long-term flood risk') {
            return `About a third (32%) of Ladywell's homes and businesses are in areas at risk of flooding, against about 28% across Lewisham. About 11% are in areas at high risk, nearly twice Lewisham's 6%. High risk means at least a 1 in 30 chance of flooding each year. River flooding accounts for most of that gap. Heavy rain is the more widespread risk, because roofs and roads shed water faster than drains can take it. Rain gardens and green roofs slow it down. A flood can harm people long after the water has gone: in an English study, a fifth of those flooded at home had probable depression a year later. Climate change is expected to put more homes at risk.`;
        }


        if (baseName === 'Water used per household (litres a day)') {
            return `The average home in Thames Water's area, which includes Lewisham, uses 379 litres a day, or about 139 per person. The national target is 122 by 2038. The area is <strong>seriously water-stressed</strong>, and demand is set to outstrip supply. If nothing changes, Thames Water forecasts a shortfall of over a billion litres a day by 2050, more than a third of today's supply. The population is growing, climate change is making hot, dry summers more likely, and less water can be taken from rivers without harming wildlife. London already gets less rain a year than Rome or Sydney. In July 2026, after months of dry weather, hosepipes were banned and a drought was declared across London. Use jumped in 2020/21, when the pandemic kept people at home.`;
        }

        // Mobility-specific explanations
        if (baseName === 'Public Transport Accessibility Level (TfL 0-6b scale)') {
            return `PTAL (Public Transport Accessibility Level) is Transport for London's score for how easy it is to reach public transport from a particular spot. It is based on the walk to the nearest stops and how often services run. It runs from 0 (worst) to 6b (best), and is worked out spot by spot rather than for a whole ward. Lewisham Council planning assessments show the range within Ladywell: sites right by Ladywell station score 6 ("excellent"), while sites a few streets away score 4 ("good"). So how well connected you are depends on where in the ward you live.`;
        }

        if (baseName === '% of trips by sustainable modes') {
            return `This tracks the share of Lewisham residents' trips made by walking, cycling or public transport. It comes from TfL's London Travel Demand Survey, a household survey rather than a full count of journeys, so borough figures can move around with sample size. At 71.6% in the 2026 Healthy Streets Scorecard, Lewisham is the second-lowest in Inner London, well below the 82.1% Inner London average. The Mayor's Transport Strategy sets a London-wide goal of 80% by 2041, up from a 63% baseline in 2015.`;
        }

        // Equality-specific explanations
        if (baseName === 'Pay inequality (80th:20th percentile ratio)') {
            return `This compares pay at the top and bottom of the scale for jobs held by Lewisham residents. In 2026, the best-paid fifth of jobs paid £38.28 an hour or more, and the lowest-paid fifth £15.44 or less: a ratio of 2.48. That is close to London's 2.61. Across England the gap has narrowed faster over the past decade, to 2.21. The Low Pay Commission says each rise in the National Living Wage lifts the lowest pay closer to middle pay. Lewisham's ups and downs, including the 2020 peak, are within the survey's margin of error. In 2025, 2.7% of Lewisham residents' jobs were paid at or near the minimum wage, against 6.6% across the UK. The figures come from the Office for National Statistics' Annual Survey of Hours and Earnings.`;
        }

        if (baseName === '% of wealth held by the bottom 50%') {
            return `This shows how much of London's household wealth - homes, pensions, savings and possessions, minus debts - belongs to households in the bottom half of all British households. In 2016-18 they made up 46% of London households but held just 3.8% of the city's wealth; across Great Britain, the bottom half held 8.5%. London households in Britain's top tenth held 62%. The bottom half's share fell because its wealth grew 18% between 2010-12 and 2016-18, while London's total grew 79%. Property made up half of London households' wealth in 2020-22, and fewer Lewisham households own their home: 43% in 2024, against 62% across England. The figures come from the Greater London Authority's analysis of the Office for National Statistics' Wealth and Assets Survey.`;
        }

        if (baseName === 'Employment rate gap, percentage points') {
            return `This is the difference, in percentage points, between the shares of two groups of working-age Londoners who are in work. The widest gap is for disability: in the year to June 2026, 55.8% of disabled Londoners were in work against 79.5% of non-disabled Londoners, a gap of 23.7 points. Later figures are needed to confirm its widening since 2025. Women's employment rate was 8.7 points below men's. That gap narrowed sharply in 2020, as women's employment kept rising while men's fell. The Greater London Authority attributes some of what remains to differences in employment between parents and people without children. The gap between White and ethnic minority Londoners was 10.1 points. The figures come from the Office for National Statistics' Annual Population Survey.`;
        }

        // Social cohesion: loneliness (moved from the former community dimension, Nov 2026)
        if (baseName === '% adults reported feeling lonely often or always') {
            return `Lewisham's rate of severe loneliness - feeling lonely often or always - was 8% in 2025/26. Local estimates began in 2023/24, when DCMS boosted its survey sample to report by council. Lewisham has since moved from just below England's rate to just above it, but the changes are within the survey's margin of error. Loneliness is far from evenly spread. Nationally it runs several times higher among disabled adults and residents of England's most deprived areas than among their counterparts. It is highest among younger adults, LGB+ people, and some minority ethnic groups.`;
        }

        // Political voice-specific explanations
        if (baseName === '% turnout in local election') {
            return `This is turnout in the borough-wide election for Mayor of Lewisham, held alongside the council elections. It rose in May 2026, the election in which the Green Party won both the mayoralty and a council majority for the first time, ending Labour's long hold on both. Even so, local turnout stays well below general-election levels: at the July 2024 general election, Lewisham's three constituencies recorded between 56% and 67%.`;
        }

        if (baseName === '% adults that have engaged in civic participation') {
            return `This counts adults who, in the past year, contacted a councillor or MP, signed a petition, or attended a public meeting, rally or protest, in person or online - voting is excluded. Lewisham's 48% is well above London's 41% and among the highest of any council in England. Its own small year-on-year changes since local estimates began in 2023/24 are within the survey's margin of error. Nationally, participation rose in 2025/26, with petition-signing showing the biggest increase, from 25% to 30% of adults.`;
        }

        if (baseName === '% adults agreed they can personally influence decisions affecting local area') {
            return `This asks adults whether they agree that they can personally influence decisions affecting their local area. In 2025/26, 32% of Lewisham adults agreed, the same as across London and above England's 26%. Lewisham's figure has not changed significantly since local estimates began in 2023/24. Nationally, agreement dipped in 2023/24 and 2024/25 to its lowest level since at least 2017/18, before recovering in 2025/26. That is well below the 48% who take part in civic activity.`;
        }

        // Culture-specific explanations
        if (baseName === '# of cultural venue per 1,000 population') {
            return `This counts open cultural spaces in Ladywell - theatres, music venues, galleries, libraries, artist workspaces, rehearsal studios and similar - from the GLA's 2026 Cultural Infrastructure audit, relative to the ward's population. Ladywell has five: a music venue (The Fox and Firkin), a commercial gallery, a dance rehearsal studio, a prop-making workshop and a jewellery workshop. That works out at 0.32 per 1,000 residents, around 60% of both Lewisham's and London's density (0.52 and 0.53), with the borough's venues clustered instead in Deptford and Brockley. Three other Ladywell spaces in the audit are now closed, including the V22 Ladywell Bridge artist studios and the Taco Queer music venue. With numbers this small, a single opening or closure moves the rate noticeably.`;
        }

        if (baseName === '£ local authority funding in art & culture') {
            return `This tracks Lewisham Council's dedicated grants to arts organisations, separate from money they raise themselves or receive from Arts Council England. For 2026-29 the council ended its separate Arts & Culture Fund and moved arts grants into its general voluntary-sector programme. Arts organisations receive £235,000 a year, almost 40% less than the £386,000 a year in 2022-25. The Albany remains the anchor organisation, but its grant falls from £150,000 to £80,000, with smaller grants to groups including Lewisham Youth Theatre, Irie! and Heart n Soul. It excludes the council's wider culture spending. Across England, councils now spend £6.47 per person a year on the arts, down from £18.67 in 2010-11 in real terms.`;
        }

        if (baseName === '% of people aged 16+ who engaged with the arts in the last 12 months') {
            return `This measures the share of residents aged 16 and over who engaged with the arts at least once in the past year. Attending, watching and taking part all count, in person or online. Lewisham's 88.5% in 2025/26 sits above both London (83.2%) and England (84.4%), the first year this combined in-person-or-online measure has been published by borough. England's earlier trend comes from the Participation Survey it replaced. The sharp national drop in 2025/26 coincides with that switch, so it's shown as a separate line. DCMS says it may reflect changes in method, such as where the question was placed, rather than a true fall. It's a distinct measure from council arts funding above: one counts money councils spend, the other what people actually do.`;
        }

        // Education-specific explanations
        if (baseName === 'GCSE attainment (grades 9-4 in English & Maths)') {
            return `This is the share of pupils at state-funded schools who get at least a grade 4, a standard pass, in both English and Maths GCSE. In Lewisham, 65.5% did in 2025/26, below London's 70.9%. That leaves about one in three pupils without it; colleges and sixth forms must keep teaching those students English and Maths to receive their funding. Lewisham's share of disadvantaged pupils, those on free school meals in the past six years or in care, is only slightly higher (38.5% against 36.2%). That doesn't explain the gap: they (53.0% against 57.4%) and other pupils (73.3% against 78.5%) both pass less often than their London peers. Pandemic-era results (2019/20 to 2021/22) are left off the chart because grading changed. Department for Education figures; 2025/26 is provisional.`;
        }

        if (baseName === '% of 16-17 year olds not in education, employment or training (NEET)') {
            return `This is the share of 16 and 17 year olds not in education, employment or training, averaged over December to February. Young people in England must stay in education or training until 18. In Lewisham it was 1.9% in 2025/26, about 134 young people, close to London's 2.0%. Because the numbers are so small, seven more or fewer young people move the rate by a tenth of a point. Young people with an education, health and care plan were far more likely to be out of education or work: 6.2%, against 1.4% of those without special educational needs. For 16 to 24 year olds, only regional survey estimates exist: about 13% of young Londoners in 2025. These figures come from the Department for Education.`;
        }

        if (baseName === 'Registered childcare places per 100 children aged 0-4') {
            return `This compares the number of registered early years childcare places with the number of children under five. In June 2026, Lewisham had 10,577 places at nurseries, pre-schools and childminders: about 62 for every 100 children aged 0 to 4, against 47 across London. Places have grown since 2022 while the number of young children in the borough fell by 7%. A place is the most children a provider may care for at one time, and can include children up to age 7, so this measures capacity, not free spaces or cost. The figures come from Ofsted's register of childcare providers and the Office for National Statistics' population estimates for mid-2025.`;
        }

        // Connectivity-specific explanations
        if (baseName === 'Full fibre broadband coverage (% of premises)') {
            return `Full fibre broadband means the fibre-optic cable runs all the way to the building. Earlier "superfast" broadband usually switches to old copper wiring for the last stretch, which makes it slower and less reliable. UK coverage grew from just 10% of premises in 2019 to 82% by January 2026, one of the fastest infrastructure build-outs in the country's history. It was driven by competing companies (Openreach, Virgin Media O2 and dozens of smaller "altnet" builders) rather than a single programme. Lewisham is close to that, with full fibre at 81% of premises. Gigabit-capable coverage, a broader measure that also includes cable, is higher still, at 90% in January 2026.`;
        }

        if (baseName === '5G mobile coverage (% of landmass, at least one operator)') {
            return `This measures how much of Lewisham's geographic area - not premises or population - has outdoor 5G signal from at least one mobile operator, at Ofcom's "high confidence" reporting threshold. Lewisham reaches 100%, per Ofcom data for January 2026, against 87.6% for England as a whole. The national figure is pulled down by rural areas without 5G, which a small, fully built-up borough like Lewisham doesn't have. Outdoor 4G coverage is also 100% here. No ward-level figure exists; borough is the most granular level available, as with the full-fibre broadband indicator above.`;
        }

        if (baseName === 'Digital exclusion risk score (0-10 scale)') {
            return `<p>Ladywell scores 2.5 out of 10 on the Digital Exclusion Risk Index (DERI). It combines 11 indicators, including age, disability, qualifications, social grade and broadband access, so that areas across Great Britain can be compared. That score is low, consistent with London's younger, well-connected population, though it masks real variation: scores for Ladywell's 7 neighbourhoods range from 2.1 to 3.2. The London Office of Technology and Innovation (LOTI) names the groups most at risk. They are older people, low-income families, unemployed people, disabled residents, small or micro businesses, and ethnic communities, especially Bangladeshi families in low-income households. Applying that framework to Ladywell's own data shows how large each group actually is here.</p>
                <div class="loti-snapshot">
                    <div class="loti-stat"><span class="loti-value">33.6%</span><span class="loti-label">of Ladywell children (aged 0-15) live in income-deprived households</span></div>
                    <div class="loti-stat"><span class="loti-value">10.4%</span><span class="loti-label">of Ladywell's household residents are from ethnic communities and live where someone is out of work: unemployed / long-term sick / disabled</span></div>
                    <div class="loti-stat"><span class="loti-value">15.0%</span><span class="loti-label">of Ladywell residents are disabled under the Equality Act</span></div>
                    <div class="loti-stat"><span class="loti-value">10.0%</span><span class="loti-label">of Ladywell residents are aged 65 and over</span></div>
                    <div class="loti-stat"><span class="loti-value">7.4%</span><span class="loti-label">of economically active Ladywell residents are unemployed</span></div>
                    <div class="loti-stat"><span class="loti-value">93.9%</span><span class="loti-label">of Lewisham businesses are micro-businesses (fewer than 10 employees) in 2026 - no ward figure is published</span></div>
                </div>
                <div class="source-line">Sources: <a href="https://loti.london/wp-content/uploads/2021/07/Mapping-Digital-Exclusion-in-London-LOTI-Toolkit.pdf" target="_blank">Mapping Digital Exclusion in London - LOTI Toolkit (key groups framework)</a> · <a href="https://www.nomisweb.co.uk/sources/census_2021_bulk" target="_blank">ONS Census 2021 - Age, Ethnic group, Disability, Economic activity and Household deprivation by ward</a> · <a href="https://www.gov.uk/government/statistics/english-indices-of-deprivation-2025" target="_blank">English Indices of Deprivation 2025, File 7 (IDACI)</a> · <a href="https://www.nomisweb.co.uk/sources/ukbc" target="_blank">UK Business Counts - ONS</a></div>`;
        }

        // Energy-specific explanations
        if (baseName === '% properties with EPC Band C or above') {
            return `EPC ratings run from A (most efficient) to G (least), based on a home's insulation, heating and construction, not its actual bills. Band C is the national benchmark: the 2030 fuel poverty target uses it, and private rented homes must reach it by October 2030. Ladywell's figure is estimated from the two ONS neighbourhood areas covering most of the ward, both in the least efficient third of Lewisham's 37. They include some older streets outside the ward, so the true figure may be a few points higher. The ward's housing is old: 55% of its homes were built before 1930, against 43% across Lewisham, and only 27% of the borough's pre-1929 homes reach Band C. The figures may miss upgrades, since most don't need a new certificate.`;
        }

        if (baseName === '% households in fuel poverty') {
            return `A household counts as fuel poor if its income, after housing costs and energy needs, is below the poverty line and its home is rated Band D or below. Ladywell's figure adds up government estimates for the ward's seven small areas: about 500 of its 5,100 households were fuel poor in 2024, level with Lewisham and England. These are modelled estimates, so the government advises against reading year-to-year changes for an area this small. It also says the sharp fall across London in 2020 was probably exaggerated, because the pandemic changed how the survey behind it was carried out.`;
        }

        // Social cohesion-specific explanations
        if (baseName === '% adults agreed that people in neighbourhood can be trusted') {
            return `This asks whether many of the people in your neighbourhood can be trusted - a widely used measure of neighbourhood trust. Lewisham sits well below England but level with London, and its estimates since 2023/24 show no statistically significant change. Nationally, trust fell in 2025/26 after several steady years. It is very unevenly spread: across England, 26% of 16-34-year-olds say many neighbours can be trusted, against 56% of people aged 75 and over - and 17% in the most deprived tenth of areas, against 58% in the least deprived tenth.`;
        }

        if (baseName === '% adults agreed people from different backgrounds get along well together') {
            return `This asks whether your local area is a place where people from different backgrounds get on well together. Lewisham sits above England and in line with London, with no statistically significant change since local estimates began in 2023/24. Nationally, agreement has eased since 2021/22, with a further significant fall in 2025/26. Younger adults are the least likely to agree: across England, 75-77% of under-50s do, against 87% of people aged 75 and over.`;
        }

        if (baseName === '% proud to live in their local area') {
            return `This asks whether you are proud to live in your local area, a question first asked in this survey in 2023/24. Lewisham's figure is in line with both London and England, and its year-to-year movement is within the survey's margin of error. Among people across England who are proud of their area, the most common reasons are that it feels safe (70%), has green and natural spaces (64%), and has respectful, friendly people (59%).`;
        }

        if (baseName === '% adults that have participated in formal/informal volunteering') {
            return `This combines formal volunteering through a group, club or organisation with informal unpaid help for people who aren't relatives, such as checking on a neighbour. Around three in five Lewisham adults did at least one in the past year, above the England average, with no statistically significant change since local estimates began in 2023/24. Nationally, volunteering fell in 2021/22, mainly because informal help dropped back from its high level during the pandemic, and has stayed lower, with a small rise in 2025/26.`;
        }

        // Income-specific explanations
        if (baseName === 'Overall poverty rate (after housing costs)') {
            return `Poverty here means household income below 60% of the median, after housing costs. Figures pool several years of survey data, with a wide margin of error, so the fall up to 2023/24 may not be real. The 2024/25 figure starts a new series: income from main benefits now comes from government records, not survey answers. Lewisham is close to London but well above England's 19%. In 2023/24, around two-thirds of residents in poverty lived in a family where someone worked. The Index of Multiple Deprivation 2025 ranks neighbourhoods on income, jobs, health, education, crime, housing and environment. It shows the pressure is uneven: one of Ladywell's seven neighbourhoods is in England's most deprived tenth for income and employment. Lewisham ranks 46th most deprived of 296 council areas overall.`;
        }

        if (baseName === '% paid below London Living Wage') {
            return `The London Living Wage is a voluntary hourly rate, independently calculated from what it costs to live in London and higher than the legal minimum. This measure counts the share of Lewisham residents' jobs, wherever they are based, paid below it. For most of the past decade Lewisham tracked close to the London average; in 2025 it fell clearly below. Low pay dropped sharply across the UK in 2022, largely because that year's Living Wage had been set before the cost-of-living crisis began, while low earners' wages were rising fast. The figure is estimated from a sample survey, so a one-year drop needs the next release to confirm it.`;
        }

        if (baseName === '% on out-of-work benefits') {
            return `This counts working-age residents on any main out-of-work benefit. As well as job-seekers, it includes people Universal Credit doesn't require to look for work. They are assessed as too ill or disabled to work or prepare for work, or care for a disabled person for at least 35 hours a week. Lewisham's 18% in March 2026 was the seventh-highest rate in London, where the average was 15.4%. Job-seekers on the claimant count equal about two in five of the total. The rate shot up in 2020 when the pandemic hit. The claimant count has since fallen well below its pandemic peak, but the wider total is higher, so the later rise has come among recipients who aren't job-seekers. Ladywell's job-seeker rate, 6.3% in November 2026, sits just below Lewisham's.`;
        }

        // Peace & justice-specific explanations
        if (baseName === 'Crime rate per 1,000 residents') {
            return `Ladywell had 1,833 crimes recorded by the Metropolitan Police in the 12 months to October 2026. That is 119 per 1,000 residents, against 100 across Lewisham and 97 across London. About half the rise since 2022 is violence in which nobody was injured, up from 231 to 433 offences a year. These are crimes reported to and recorded by the police, so the figures also move with how willing people are to report them. The rate divides by residents only, although crimes against visitors, patients and commuters are counted too.`;
        }

        if (baseName === '% of residents who feel safe walking alone after dark') {
            return `In the year to September 2026, 73% of Lewisham residents said they felt safe walking alone in their area after dark, against 70% across London. Among women in the borough, 69% did. Feeling unsafe limits where people go and when. Nearly all Londoners who felt unsafe in 2023 said they had changed what they do, often by avoiding certain places or changing their route. Older and disabled people were more likely to stop going out after dark. The figures come from the Mayor's Office for Policing and Crime, which interviews about 600 people in each borough every year. That is too few to give a figure for Ladywell alone.`;
        }

        if (baseName === '% of residents who trust the Metropolitan Police') {
            return `The Mayor's Office for Policing and Crime surveys about 600 residents in every London borough each year. One question asks whether the Metropolitan Police is an organisation they can trust. In the year to March 2026, 60% of Lewisham respondents said yes, against 71% across London. On confidence the borough is level with the capital: 45% think police do a good job in their local area, the same as London. MOPAC publishes the survey by borough, not ward, so there is no Ladywell figure.`;
        }

        if (baseName === 'River water body status (Ravensbourne, Catford to Deptford)') {
            return `The Ravensbourne through Ladywell Fields was in <strong>moderate</strong> health in 2025, the middle of five grades. That is short of the goal of good, and unchanged since 2014. Fish do worst, rated bad when last assessed in 2016. The Environment Agency lists barriers, sewage and wrongly connected household pipes as reasons. It also lists sewage as a source of high phosphate, which feeds algae. Across its area, Thames Water caused 379 sewage pollution incidents in 2025, against a target of 212 or fewer. Blocked sewers are the biggest cause. Incidents jumped in 2024, when a very wet year strained poorly maintained sewers and inspections rose, then fell in a drier 2025. A South Norwood overflow, on a stream feeding the river, released untreated sewage and rain four times that year.`;
        }

        // Local ecological: carbon sequestration and air quality (shared canopy indicator)
        if (baseName === '% tree canopy coverage') {
            return `A quarter of Ladywell (25%) lies under tree canopy, the leafy crowns of trees about 4 metres tall or more, seen from above. That is above the 19.6% for both Lewisham and London. A bigger canopy holds more carbon, because trees take carbon dioxide from the air as they grow and lock the carbon in their wood. Carbon dioxide is the main greenhouse gas that people add to the air. Every tonne emitted adds to global warming, which makes extreme heat and heavy rain more frequent and intense. When a tree dies, its carbon is eventually released, so keeping mature trees matters as well as planting new ones. Ladywell's trees take up only a small share of what its residents emit.`;
        }

        if (baseName === '% green cover') {
            return `Almost half of Ladywell (46.6%) is covered by plants: trees, shrubs, grass, private gardens and parks. That is more than Lewisham's 39.1% but less than London's 51.7%. Plants take up carbon dioxide as they grow, but not all green cover is easy to protect. Lewisham's Local Plan notes that many of the borough's trees grow in private gardens, especially at the ends of rear gardens, where the council has limited control.`;
        }

        // Local ecological: erosion protection
        if (baseName === '% of slopes and riverside land well covered by plants') {
            return `Healthy soil grows food, stores carbon and soaks up rain. On slopes and riverbanks it can wash away easily, and soil that ends up in the water harms wildlife. Plants protect it by breaking the force of rain and holding the ground together. In Ladywell, 71% of this land is well covered by plants, meaning mostly green in summer, against 66% across Lewisham. The lead comes from the riverside in Ladywell Fields, which is almost completely covered, as are the slopes of Hilly Fields. Among streets, gardens and smaller green spaces the share is 59%, largely because of roofs and paving. The type of plant matters too. Invasive Himalayan balsam crowds out native plants, then dies back in winter, leaving riverbanks weaker when the river runs high.`;
        }

        if (baseName === 'Previously built-on land listed for new homes (hectares)') {
            return `Covering soil with buildings or paving stops it soaking up rain and storing carbon. Reusing land that has been built on before, known as brownfield, spares soil elsewhere, and the council's Local Plan prioritises it to protect green spaces. The council's register lists 7 sites in Ladywell as suitable for new homes. They cover 1.5 hectares, less than 1% of the ward, against about 3% of Lewisham. There is room for up to 195 homes, about half of them on the former leisure centre site.`;
        }

        // Local ecological: biodiversity support
        if (baseName === '% of land identified for nature recovery (London Local Nature Recovery Strategy)') {
            return `London's first Local Nature Recovery Strategy marks 26.5% of Ladywell's land as a place where nature could be restored, by managing land differently or creating new habitat. The share is 19.5% in Lewisham and 28.4% in London. In Ladywell, most is parks and open spaces, with woodland, floodplain, meadow, river and other habitats. Healthy habitats give wildlife a home, cool the city, reduce flooding, help clean the air and support physical and mental health. The strategy's maps imply almost all this land already counts as important, so this is mostly about improving existing sites. The council lists Hilly Fields, the cemeteries and the river at Ladywell Fields as wildlife sites. Councils must consider the strategy in planning decisions, and it is meant to steer money for nature towards these places.`;
        }

        // Local ecological: energy harvesting
        if (baseName === 'Energy consumption per resident (MWh per year)') {
            return `Lewisham used about 10.1 megawatt-hours of energy per resident in 2024, against 14.0 across London and 19.2 across England. Homes use about as much as London's; most of the gap is energy used by workplaces. Lewisham has few workplaces for its size: 0.44 jobs for every working-age resident, against London's 1.05. England's figure is higher mainly because transport and workplaces use more. The government puts London's low emissions per person down to its transport system, dense population and few large industrial sites. Lewisham's use per resident has fallen 18% since 2015, slightly more than London's and England's, both 16%. The sharpest falls came in 2020, when pandemic restrictions cut road travel, and in 2022, when homes used less gas, probably because of higher prices.`;
        }

        if (baseName === '% of Great Britain\'s electricity from clean sources') {
            return `<p>Clean sources (nuclear and renewables) made 73.3% of Great Britain's electricity in 2025. The national target is at least 95% by 2030, mostly through new offshore wind farms. Most of the rest is gas, which adds to climate change and ties bills to world gas prices. The clean share rose from 2022 as wind and solar grew. It slipped in 2025 when several reactors had problems and exports rose.</p><p style="margin-top: 0.9rem;">At full output, Lewisham's own sites could produce 46 megawatts (MW). About three-quarters is one plant burning rubbish, only around half of it renewable. Solar panels are the other 11 MW, up 62% since 2021. Shared equally among households, that is 90 watts each, against London's 113. More local solar could cut school bills and ease pressure on the grid.</p>`;
        }

        if (baseName === 'Household recycling and composting rate') {
            return `Lewisham reused, recycled or composted 27.2% of its household waste in 2024/25, short of the 40% target in its Reduction and Recycling Plan. The rate jumped after 2017, when weekly food waste collections began for houses and other rubbish went to every two weeks. It dipped in 2022/23, mainly because about 40% less food and garden waste was collected for recycling than the year before. The plan says recycling is harder for people living in flats, and the borough has a high proportion of them. Its main response is extending separate food waste collections, already offered to houses on kerbside rounds, to estates and flats. The aim is to stop food waste being burned with the rest of the rubbish.`;
        }

        // Local ecological: air quality regulation

        if (baseName === 'Annual average air pollution, micrograms per cubic metre') {
            return `In 2025, Ladywell's modelled background nitrogen dioxide, away from the busiest roads, was 13.3 micrograms per cubic metre of air. That is under the legal limit of 40 but about a third above the World Health Organization's (WHO) guideline of 10. Fine particles were 8.6, against a legal limit of 20 and a WHO guideline of 5. The government changed its model this year, so these figures can't be set against earlier ones. Under the old model, nitrogen dioxide fell from 2019. The Greater London Authority credits the Ultra Low Emission Zone's expansion to inner London and cleaner vehicles. This pollution can harm the airways, heart and lungs, from coughing and asthma attacks to long-term disease; children, older people and those with heart or lung conditions are more vulnerable.`;
        }

        // Local ecological: temperature regulation
        if (baseName === 'Territorial greenhouse gas emissions per resident (tonnes CO2e)') {
            return `Lewisham emitted about 2.1 tonnes of greenhouse gases per resident in 2024, measured in carbon dioxide equivalent, against 3.0 across London. Its total, about 637,000 tonnes, is 54% lower than in 2005. Homes produced 45% and transport 28%; the biggest fall since 2015 came from landfill, where emissions from rotting rubbish dropped by nearly nine-tenths. Greenhouse gases drive climate change. These figures count the electricity the borough uses and the waste it produces, but not making goods bought from elsewhere. The target is net zero, where any emissions left are balanced by removals. Lewisham's Climate Emergency Action Plan aims for this by 2030. The Mayor of London set the same date, but said in May 2026 that London isn't on course. UK law sets 2050.`;
        }

        if (baseName === 'Neighbourhoods in the most heat-vulnerable fifth of England') {
            return `Three of Ladywell's seven neighbourhoods are in the fifth of England most vulnerable to extreme heat; the other four sit in the middle fifth. Across Lewisham, 63% are in that most vulnerable fifth. The three differ most from the other four on housing: overcrowding, energy efficiency and private outdoor space. All seven score badly outdoors, on tree cover, air quality and the expected rise in very hot days. Nearby parks and water lower the risk in six. Residents' age, health and ability to prepare also count. Heat was linked to an estimated 5,258 deaths in England in summer 2026; older people and young children are at greater risk. The index has no target, but government advisers proposed one: by 2050, protect the most vulnerable and stop most homes overheating.`;
        }

        // Local ecological: wellbeing
        if (baseName === '% of households within a 15-minute walk of green or blue space') {
            return `In Ladywell's seven neighbourhoods, 99.8% of households live within a 15-minute walk of green or blue space, along real paths and streets. Green space means places such as parks, playing fields or woodland; blue space means rivers, lakes or large ponds. That compares with 63.4% across Lewisham and 73.2% across London. 94.1% can reach blue space, but only 25.2% have a small green space very close to home, under the government's doorstep standard. Time in nature matters: people who spend at least two hours a week in nature are more likely to report good health and wellbeing.`;
        }

        // Generic fallback
        return null;
    }

    // Function to get a "Why this is happening" explainer for indicators where a reader's
    // natural next question ("why?") isn't answered elsewhere on the page. Returns
    // { localParagraphs, localSources, nationalCard } - localParagraphs is real Ladywell/
    // Lewisham evidence (may not exist for every indicator); nationalCard is the academic/
    // global research consensus, included ONLY as a clearly-labelled fallback for the parts
    // local data can't explain, never presented as a Ladywell-specific finding.
    function getWhyThisIsHappening(baseName) {
        if (baseName === 'Healthy life expectancy at birth') {
            return {
                localParagraphs: [
                    `Lewisham's leading causes of death are cancer (30.4%), circulatory disease (28.6%), and respiratory illness (10.8%) (2024/25). Its rate of deaths before age 75 was 6th-highest in London in 2023-25, and for men it was clearly worse than England's. Length of life is linked to deprivation: men in Lewisham's least deprived areas can expect to live 8.8 years longer than men in the most deprived areas (2022-24).`
                ],
                localSources: [
                    { name: 'A Picture of Lewisham 2025 - Lewisham Council Public Health', url: 'https://www.observatory.lewisham.gov.uk/wp-content/uploads/2025/09/Picture_of_Lewisham_2025_updated_September_2025.pdf' },
                    { name: 'OHID Fingertips - Public Health Outcomes Framework (Inequality in life expectancy at birth, indicator A02a)', url: 'https://fingertips.phe.org.uk/profile/public-health-outcomes-framework' },
                    { name: 'OHID Fingertips - Under 75 mortality rate from all causes (indicator 108)', url: 'https://fingertips.phe.org.uk/search/under%2075%20mortality%20rate%20from%20all%20causes' }
                ],
                nationalCard: {
                    title: 'Perspectives from global health research',
                    summary: `Two strands of research explain what typically drives healthy life expectancy more broadly. The Global Burden of Disease Study 2023 attributes nearly half of all healthy years lost globally to modifiable risk factors, led by high blood pressure, air pollution, high blood glucose, smoking, and low birthweight. Why those risks cluster more heavily in some places is the focus of the UK's Marmot Review: income, employment, education, early-childhood conditions, housing, and access to preventive care - the "causes of the causes." Marmot found healthy life expectancy differs by roughly 12 years between England's most and least deprived areas, a steeper gradient than for life expectancy itself.`,
                    sources: [
                        { name: 'GBD 2023 risk factor analysis - The Lancet / PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/41092926/' },
                        { name: 'Marmot Review 10 Years On - Institute of Health Equity', url: 'https://www.instituteofhealthequity.org/resources-reports/marmot-review-10-years-on/the-marmot-review-10-years-on-full-report.pdf' }
                    ]
                }
            };
        }

        return null;
    }

    // Function to get council/government context for each dimension
    // Returns an ARRAY of { title, year, url, summary } objects - most dimensions have one,
    // but a dimension can have up to 3 when its indicators span genuinely distinct policy
    // areas that no single document covers (see DIMENSION_PAGE_SPECIFICATION.md Section 3).
    function getCouncilContext(dimensionName) {
        function ecoLocalContext(dimensionName) {
        if (dimensionName === 'water_provisioning') {
            return [
                {
                    title: 'Thames Water Resources Management Plan 2024 (WRMP24)',
                    year: '2024',
                    url: 'https://www.thameswater.co.uk/news/2024/oct/thames-water-publishes-its-water-resources-management-plan',
                    summary: `<p>Thames Water forecasts it will need an extra one billion litres of water a day for its customers by 2050. Without further action, several of its supply zones would run short in a severe drought. Its October 2024 plan, approved by government, sets out three strands:</p>
                    <ul>
                        <li><strong>Cutting leakage</strong> - continuing to drive down losses from the distribution network, building on the reduction already achieved since the mid-2000s.</li>
                        <li><strong>Reducing demand</strong> - bringing average consumption down to 110 litres per person per day by 2050, matching the government's national target.</li>
                        <li><strong>New supply</strong> - a new reservoir for the South East and a water recycling project in West London, to close the gap leakage and demand reduction alone can't cover.</li>
                    </ul>
                    <p>Leakage and demand reduction together account for roughly four-fifths of the plan's contribution to closing the supply-demand gap.</p>`
                },
                {
                    title: 'Lewisham Local Plan 2020-2040: flooding, drainage and saving water (Policies SD7, SD8 and SD10)',
                    year: 'Adopted July 2025',
                    sources: [
                        { name: 'Lewisham Local Plan, adopted July 2025 (plain-text version, copy hosted by a planning news publisher)', url: 'https://cached.offlinehbpl.hbpl.co.uk/NewsAttachments/RLP/LocalPlanfinalWordcopyforadoption_150725_final.pdf' },
                        { name: 'Adopted Lewisham Local Plan 2020-2040 - planning.data.gov.uk record', url: 'https://www.planning.data.gov.uk/entity/3801532' }
                    ],
                    summary: `<p>Building over open ground sends more rain into drains and rivers, and climate change is making downpours heavier. The council has identified nine parts of the borough that are especially prone to flooding from heavy rain. Its Local Plan, which sets planning rules until 2040, tells developers to:</p>
                    <ul>
                        <li><strong>Avoid flood-prone land</strong> - building should go first to the places least likely to flood, and must not raise the risk elsewhere.</li>
                        <li><strong>Copy natural drainage</strong> - wherever feasible, rain should leave a site no faster than it would from open ground, using features such as ponds and planting to hold it back.</li>
                        <li><strong>Limit paving</strong> - new hard surfaces, including on front gardens and driveways, will be refused unless they can't be avoided.</li>
                        <li><strong>Save water</strong> - new homes must be designed to use no more than 110 litres per person a day.</li>
                    </ul>
                    <p>Slowing the rain down makes sudden floods in the streets less likely. The rules cover new building, not existing streets and homes.</p>`
                },
                {
                    title: 'Global research on sewage and water use: lessons from Boston and Denmark',
                    summary: `<p>A city's homes put pressure on its rivers in two ways: the sewage they send out and the water they use. Boston and Denmark reduced both by changing the rules.</p>
                    <p>In Boston, sewage reached the Charles River through pipes wrongly joined to rainwater drains. In 1995 the American government ordered local councils to find and fix them. After a court case, the water authority cut sewer overflows by about 99% from 1988 levels. The river's grade for bacteria rose from D in 1995 to B+ in 2014.</p>
                    <p>In the 1990s Denmark made households pay the full cost of their water, and required meters. People had used 50% more before the price change. By 2021 they averaged 105 litres a day. A study of one river area found small streams benefited more than the main river.</p>
                    <p>The Environment Agency lists wrong connections as a problem on 26 of 28 river stretches in its London area. A 2025 briefing blames stretched councils and disagreement over legal powers.</p>`,
                    sources: [
                        { name: 'Charles River Initiative - US Environmental Protection Agency', url: 'https://www.epa.gov/charlesriver/charles-river-initiative' },
                        { name: "Implications of Denmark's water price reform - Pizzol and others, Florida Tax Review (2021)", url: 'https://doi.org/10.5744/ftr.2020.2012' },
                        { name: 'Declining water consumption since 1987 - Danish Water and Wastewater Association', url: 'https://www.danva.dk/om-danva/the-danish-water-sector/declining-water-consumption-since-1987' },
                        { name: 'London rivers, reasons for not achieving good status - Environment Agency', url: 'https://environment.data.gov.uk/catchment-planning/ManagementCatchment/3049' },
                        { name: 'Sewage misconnections: what can be done - briefing hosted by CPRE London (2025)', url: 'https://www.cprelondon.org.uk/wp-content/uploads/sites/10/2025/01/Sewage-Misconnections-what-can-be-done-CURB-and-Environment-Agency-January-2025.pdf' }
                    ]
                }
            ];
        }

        if (dimensionName === 'carbon_sequestration') {
            return [{
                title: 'Lewisham Local Plan 2020-2040: urban greening and trees (Policy GR5)',
                year: 'Adopted July 2025',
                sources: [
                    { name: 'Lewisham Local Plan, adopted July 2025 (plain-text version, copy hosted by a planning news publisher)', url: 'https://cached.offlinehbpl.hbpl.co.uk/NewsAttachments/RLP/LocalPlanfinalWordcopyforadoption_150725_final.pdf' },
                    { name: 'Adopted Lewisham Local Plan 2020-2040 - planning.data.gov.uk record', url: 'https://www.planning.data.gov.uk/entity/3801532' }
                ],
                summary: `<p>Lewisham's Local Plan, adopted in July 2025, sets the planning rules for new development until 2040. It treats the borough's trees as one urban forest, which helps limit climate change and cope with it, by providing shade and soaking up rain. It asks developers to:</p>
                    <ul>
                        <li><strong>Keep and replace trees</strong> - existing trees should stay wherever possible, and any that can't be kept must be replaced. Developers must look to keep trees that have legal protection.</li>
                        <li><strong>Plant more</strong> - new trees should go especially in streets and town centres.</li>
                        <li><strong>Meet a greening score</strong> - major developments must reach the London Plan's Urban Greening Factor, which scores the amount of greening on a site. The score is 0.4 for mainly residential schemes and 0.3 for most commercial ones, unless shown not to be feasible.</li>
                        <li><strong>Consider roofs and walls</strong> - major schemes must show they have looked at green roofs and walls.</li>
                    </ul>`
            }];
        }

        if (dimensionName === 'erosion_protection') {
            return [{
                title: 'Lewisham Local Plan 2020-2040: rivers and ground conditions (Policies SD9 and SD11)',
                year: 'Adopted July 2025',
                sources: [
                    { name: 'Lewisham Local Plan, adopted July 2025 (plain-text version, copy hosted by a planning news publisher)', url: 'https://cached.offlinehbpl.hbpl.co.uk/NewsAttachments/RLP/LocalPlanfinalWordcopyforadoption_150725_final.pdf' },
                    { name: 'Adopted Lewisham Local Plan 2020-2040 - planning.data.gov.uk record', url: 'https://www.planning.data.gov.uk/entity/3801532' }
                ],
                summary: `<p>Many of Lewisham's river channels were rebuilt as artificial channels or buried in pipes in past decades. The council's Local Plan, which sets planning rules until 2040, says this can harm wildlife and water quality. It tells developers to:</p>
                    <ul>
                        <li><strong>Leave room beside rivers</strong> - new buildings should stay at least 8 metres back from a main river such as the Ravensbourne, unless the council and the Environment Agency agree otherwise.</li>
                        <li><strong>Restore rivers</strong> - schemes beside a river must look for ways to return its channel and floodplain to a natural state wherever possible.</li>
                        <li><strong>Check for polluted ground</strong> - where contamination is suspected, or a sensitive use is planned, developers must assess the risk and, where necessary, clean up the site before anyone moves in.</li>
                    </ul>
                    <p>These rules apply only when land is developed. The plan points to recent work on the Ravensbourne and Quaggy, which added flood storage and wildlife habitat, as proof that rivers can be put back at the heart of new development.</p>`
            }];
        }

        if (dimensionName === 'biodiversity_support') {
            return [{
                title: 'London Local Nature Recovery Strategy',
                year: '2026',
                sources: [
                    { name: 'London Local Nature Recovery Strategy (LNRS) - London Datastore (open data layers)', url: 'https://data.london.gov.uk/dataset/london-local-nature-recovery-strategy-lnrs-20gj6' },
                    { name: "GiGL's role in developing London's Local Nature Recovery Strategy - Greenspace Information for Greater London (March 2026)", url: 'https://www.gigl.org.uk/?p=81432' },
                    { name: 'Public consultation of the draft London LNRS - GiGL (October 2025)', url: 'https://www.gigl.org.uk/?p=80324' },
                    { name: 'Local nature recovery strategies - Defra guidance (gov.uk, updated September 2026)', url: 'https://www.gov.uk/government/publications/local-nature-recovery-strategies/local-nature-recovery-strategies' },
                    { name: 'Applying the Local Nature Recovery Strategy - GiGL StoryMap', url: 'https://storymaps.arcgis.com/stories/a3a03dec5ab743f797dcdeb96280c790' },
                    { name: 'Statement of Biodiversity Priorities, public consultation draft - Greater London Authority (September 2025)', url: 'https://res.cloudinary.com/commonplace-digital-limited/image/upload/v1759161729/projects/6824868a7183ea59166c7b03/media-upload/London%20Statement%20of%20Biodiversity%20Priorities.pdf/rsxbudyvqh23jiuuh9qc.pdf' }
                ],
                summary: `<p>The UK is one of the most nature-depleted countries in the world. London's first Local Nature Recovery Strategy sets out how the city can help reverse that, guided by six principles:</p>
                    <ul>
                        <li><strong>Help people enjoy nature</strong> - while protecting the most sensitive places.</li>
                        <li><strong>Bigger, better, more connected, and more habitats</strong> - create, improve and join up a mix of them.</li>
                        <li><strong>Boost wildlife populations</strong> - increase numbers, especially of native and threatened species.</li>
                        <li><strong>Help pollinators and minibeasts thrive</strong> - including bees and butterflies.</li>
                        <li><strong>Support healthy soils</strong> - restore and protect soils and fungi.</li>
                        <li><strong>Protect wildlife from invasive species and disease</strong> - to safeguard valuable habitats.</li>
                    </ul>
                    <p>Its priorities turn these into action: nest boxes on buildings, wilder parks, green corridors, woodland, rivers, wetland, meadows, and deadwood for beetles. Councils must have regard to the strategy in planning, and developers, who must leave habitat at least 10% better than they found it, earn 15% more credit for delivering its measures. Community groups can use its map to seek funding.</p>`
            },
            {
                title: "Environmental Improvement Plan 2025: England's targets for nature",
                year: '2025',
                sources: [
                    { name: 'Environmental Improvement Plan 2025 - Department for Environment, Food and Rural Affairs', url: 'https://www.gov.uk/government/publications/environmental-improvement-plan-2025/environmental-improvement-plan-eip-2025' },
                    { name: 'Kunming-Montreal Global Biodiversity Framework: 2030 targets - Convention on Biological Diversity', url: 'https://www.cbd.int/gbf/targets' },
                    { name: 'Sustainable Development Goal 15: Life on land - United Nations', url: 'https://sdgs.un.org/goals/goal15' },
                    { name: 'Statement of Biodiversity Priorities, public consultation draft (quotes the London Environment Strategy targets) - Greater London Authority (September 2025)', url: 'https://res.cloudinary.com/commonplace-digital-limited/image/upload/v1759161729/projects/6824868a7183ea59166c7b03/media-upload/London%20Statement%20of%20Biodiversity%20Priorities.pdf/rsxbudyvqh23jiuuh9qc.pdf' },
                    { name: 'Environmental Improvement Plan: annual progress report 2025 to 2026 - Department for Environment, Food and Rural Affairs', url: 'https://www.gov.uk/government/publications/environmental-improvement-plan-annual-progress-report-2025-to-2026/environmental-improvement-plan-annual-progress-report' },
                    { name: 'Progress in improving the natural environment in England 2024 to 2025 - Office for Environmental Protection (January 2026)', url: 'https://assets.publishing.service.gov.uk/media/69660de1183e25d7051e0dbd/Progress_in_improving_the_natural_environment_in_England_2024_to_2025.pdf' }
                ],
                summary: `<p>England's targets for nature sit between a global agreement and London's own aims. All apply to whole countries or cities, not to one borough or ward:</p>
                    <ul>
                        <li><strong>World</strong> - under a 2022 global agreement, 30% of land and sea should be conserved by 2030, and 30% of damaged ecosystems should be under restoration. The United Nations' Sustainable Development Goal 15 also calls for a halt to the loss of biodiversity.</li>
                        <li><strong>England</strong> - under the Environment Act 2021, the government must stop the decline in species numbers by 2030, and see more than 500,000 hectares of wildlife-rich habitat restored or created by 2042. By 2026, action had been taken on about 78,000.</li>
                        <li><strong>London</strong> - by 2050, the Mayor aims to add 200 hectares of woodland and 250 of flower-rich grassland, and to restore 40 kilometres of rivers and streams.</li>
                    </ul>
                    <p>Reviewing the year to March 2025, before this plan, the independent Office for Environmental Protection found the government largely off track, including on nature.</p>`
            }];
        }

        if (dimensionName === 'energy_harvesting') {
            return [{
                title: 'Lewisham Reduction and Recycling Plan 2023-2026',
                year: '2023-2026',
                sources: [
                    { name: 'Lewisham Reduction and Recycling Plan - London Datastore (plan and annual updates)', url: 'https://data.london.gov.uk/dataset/lewisham-reduction-and-recycling-plan-ex4rm' },
                    { name: 'Environmental Protection Act 1990, section 45A (as amended by the Environment Act 2021)', url: 'https://www.legislation.gov.uk/ukpga/1990/43/section/45A' },
                    { name: 'Commencement regulations listing councils given longer (S.I. 2024/639)', url: 'https://www.legislation.gov.uk/uksi/2024/639/made' },
                    { name: 'Simpler Recycling: household recycling in England - Department for Environment, Food and Rural Affairs', url: 'https://www.gov.uk/guidance/simpler-recycling-household-recycling-in-england' },
                    { name: 'Local authority collected waste management: annual results 2024/25 - Department for Environment, Food and Rural Affairs', url: 'https://www.gov.uk/government/statistics/local-authority-collected-waste-management-annual-results' },
                    { name: "Food waste in Lewisham - BinBosh, quoting the council's website", url: 'https://binbosh.co.uk/recycle/lewisham' }
                ],
                summary: `<p>Recycling is harder for residents in flats, and Lewisham has a high proportion of them. This plan had three main aims:</p>
                    <ul>
                        <li><strong>Recycle more</strong> - the council aimed to raise household recycling from 27% to 40% by 2024/25. It reached 27.2%.</li>
                        <li><strong>Throw away less</strong> - it aimed to cut leftover rubbish per household by about a fifth by the same year. It fell by about a tenth.</li>
                        <li><strong>Collect food waste from flats</strong> - in 2023/24, 30% of flats with shared bins had a collection, and the council expected to reach all of them by April 2026. That was missed: in late 2026 the service was still being introduced in phases. Flats above shops were held up by limited resources and budgets.</li>
                    </ul>
                    <p>Collecting food waste from flats is now a legal duty as well as an aim. Since 31 March 2026, the Environment Act 2021 has required Lewisham and most other councils in England to collect food waste separately from every household at least once a week.</p>`
            }, {
                title: 'Clean Power 2030 Action Plan and Local Power Plan',
                year: '2024-2026',
                sources: [
                    { name: 'Clean Power 2030 Action Plan - Department for Energy Security and Net Zero (December 2024)', url: 'https://www.gov.uk/government/publications/clean-power-2030-action-plan' },
                    { name: 'Progress in reducing emissions: 2026 report to Parliament - Climate Change Committee', url: 'https://www.theccc.org.uk/publication/progress-in-reducing-emissions-2026-report-to-parliament/' },
                    { name: 'Balancing costs 2025/26 - National Energy System Operator (November 2026)', url: 'https://www.neso.energy/document/390086/download' },
                    { name: 'Local Power Plan - UK government and Great British Energy (February 2026)', url: 'https://www.gov.uk/government/publications/local-power-plan/local-power-plan-accessible-webpage' },
                    { name: 'Local Power Plan: evidence annex', url: 'https://www.gov.uk/government/publications/local-power-plan/local-power-plan-evidence-annex-accessible-webpage' }
                ],
                summary: `<p>Homes in Ladywell draw on the national grid. The <strong>Clean Power 2030 Action Plan</strong> aims for clean sources to generate at least 95% of Great Britain's electricity by 2030. That needs up to three times the offshore wind of 2025. The government's climate advisers call this nearly on track, but expect delays without more action.</p>
                    <p>That power also has to reach people. On windy days, wind farms can generate more than the lines to towns and cities can take. Managing this cost £2 billion in 2025/26, including paying wind farms to switch off and gas plants to replace them.</p>
                    <p>Generating power close to where it is used can ease that congestion, lose less as heat and delay grid upgrades. The <strong>Local Power Plan</strong> aims to support over 1,000 council and community projects by 2030, through publicly owned Great British Energy. Local ownership keeps the benefits nearby: solar panels cut a school's bills, and community groups can spend profits on priorities such as fuel poverty.</p>`
            }];
        }

        if (dimensionName === 'air_quality_regulation') {
            return [{
                title: 'Lewisham Air Quality Action Plan 2022-2027',
                year: '2022-2027',
                url: 'https://airquality.lewisham.gov.uk/uploads/reports/air-quality-action-plan-2022-2027-67ab7e945e046781227819.pdf',
                summary: `<p>Lewisham's Air Quality Action Plan, approved in July 2022, sets out what the council will do about air pollution until 2027. Its ten priorities include:</p>
                    <ul>
                        <li><strong>Warning people most at risk</strong> - this comes first, by promoting the Mayor's pollution alerts and the Lewisham app to GPs, care homes, nurseries and people with asthma or lung disease.</li>
                        <li><strong>Cleaner travel</strong> - it supports walking, cycling, car-free days and electric vehicle charging, and a cleaner council fleet.</li>
                        <li><strong>Cleaner building</strong> - it aims to cut emissions from new developments and construction, and to retrofit homes and workplaces to use less energy.</li>
                        <li><strong>Schools and smoke</strong> - it covers air quality around schools, and smoke control zones.</li>
                    </ul>
                    <p>It replaced a 2016-2021 plan that focused on car use, children's exposure, and deliveries and construction. Progress is reported each year.</p>`
            }];
        }

        if (dimensionName === 'temperature_regulation') {
            return [{
                title: 'Lewisham\'s Climate Emergency Action Plan',
                year: '2024 edition',
                sources: [
                    { name: 'Climate Emergency Action Plan 2024 - Lewisham Council (copy held in mySociety\'s database of council climate plans)', url: 'https://cape.mysociety.org/media/data/plans/london-borough-of-lewisham-68e3182.pdf' },
                    { name: 'South London council approves £470m retrofit strategy - Inside Housing (March 2025)', url: 'https://www.insidehousing.co.uk/news/south-london-council-approves-470m-retrofit-strategy-91039' }
                ],
                summary: `<p>Lewisham Council declared a climate emergency in 2019. Its action plan, in its 2024 edition, aims for a net zero borough by 2030. The council's own operations produce only about 2% of the borough's direct emissions, and its housing another 5%. So most of the change depends on residents, businesses, the Mayor of London and national government. The plan promised:</p>
                    <ul>
                        <li><strong>Warmer, cheaper homes</strong> - inspecting shared rented homes for cold, and helping low-income residents cut heating costs.</li>
                        <li><strong>Cleaner building and travel</strong> - using the Local Plan to make new buildings net zero, and closing more roads outside schools at drop-off and pick-up times.</li>
                        <li><strong>Preparing for heat and floods</strong> - more trees, shade on council land and drainage that soaks up rain.</li>
                    </ul>
                    <p>Paying for it is harder. In March 2025 the council put the cost of fully decarbonising its own 19,000 homes at £470 million. It approved a draft strategy to do it in phases, without committing to meet the full cost.</p>`
            }, {
                title: 'Heat Ready London: the capital\'s first heat plan',
                year: 'June 2026',
                sources: [
                    { name: 'Getting London heat ready - Mete Çoban, Deputy Mayor of London for Environment and Energy (Green Alliance, September 2026)', url: 'https://greenallianceblog.org.uk/2026/09/08/getting-london-heat-ready-how-were-building-a-fairer-and-more-resilient-city/' },
                    { name: 'London mayor unveils capital\'s first heat plan - Hackney Citizen (June 2026)', url: 'https://www.hackneycitizen.co.uk/2026/06/25/sadiq-khan-heat-ready-london-plan/' }
                ],
                summary: `<p>Around one million London homes may be at high risk of overheating. Heat Ready London, published in June 2026 by the Mayor of London with London Councils, aims to prepare the city for hotter summers instead of treating each heatwave as a one-off emergency. Its main measures include:</p>
                    <ul>
                        <li><strong>Cooler homes</strong> - retrofitting those most at risk.</li>
                        <li><strong>Places to cool down</strong> - widening access to cool spaces, drinking water and safe swimming.</li>
                        <li><strong>Greener streets</strong> - planting more trees.</li>
                    </ul>
                    <p>The Deputy Mayor for environment presents it as a matter of fairness, because Londoners on lower incomes often face the greatest risks. The Green Party's environment lead on the London Assembly welcomed the plan but said it lacks the funding and timelines needed. It relies on councils, health services, businesses and others acting together, so what changes locally depends on them.</p>`
            }];
        }

        if (dimensionName === 'wellbeing') {
            return [{
                title: 'Lewisham Local Plan 2020-2040: open space (Policy GR2)',
                year: 'Adopted July 2025',
                sources: [
                    { name: 'Lewisham Local Plan, adopted July 2025 (plain-text version, copy hosted by a planning news publisher)', url: 'https://cached.offlinehbpl.hbpl.co.uk/NewsAttachments/RLP/LocalPlanfinalWordcopyforadoption_150725_final.pdf' },
                    { name: 'Adopted Lewisham Local Plan 2020-2040 - planning.data.gov.uk record', url: 'https://www.planning.data.gov.uk/entity/3801532' }
                ],
                summary: `<p>Lewisham's Local Plan, adopted in July 2025, protects the borough's open spaces from development. It sets different rules for:</p>
                    <ul>
                        <li><strong>Major open spaces</strong> - Metropolitan Open Land and Local Green Space get the same protection as Green Belt. Strategic open space can be lost only in exceptional cases, with a clear public benefit and a replacement nearby that is at least as large and of better quality.</li>
                        <li><strong>Neighbourhood spaces</strong> - these can be reshaped only with no net loss, unless a wider public benefit clearly outweighs the loss and the loss is kept to a minimum.</li>
                        <li><strong>New developments</strong> - major schemes must include new public open space where feasible, favouring green space, especially where access is poor, or pay towards it elsewhere.</li>
                    </ul>`
            }];
        }

            return null;
        }

        // Local ecological dimensions (November 2026): local plan cards, then a global
        // research card for each dimension (water provisioning has its own above) that opens with why the ecosystem service matters.
        const ECO_RESEARCH = {
            carbon_sequestration: {
                title: 'Perspectives from global urban forest research',
                sources: [
                    { name: 'Carbon storage and sequestration by trees in urban and community areas of the United States - Nowak et al., Environmental Pollution (2013)', url: 'https://doi.org/10.1016/j.envpol.2013.03.019' },
                    { name: 'Climate Change 2021: The Physical Science Basis, summary for policymakers - Intergovernmental Panel on Climate Change', url: 'https://www.ipcc.ch/report/ar6/wg1/downloads/report/IPCC_AR6_WGI_SPM.pdf' }
                ],
                summary: `<p>Trees take carbon dioxide from the air and store the carbon in their wood as they grow, so a neighbourhood's canopy is a small, living carbon store. A study of urban trees across the United States, built on field data from 28 cities, measured the carbon they hold. Each square metre of canopy stores an average of 7.69 kilograms and adds about 0.2 kilograms a year, after counting the carbon released by trees that die.</p>
                    <p>As a rough guide only, those averages suggest Ladywell's 51 hectares of canopy take up about 380 tonnes of carbon dioxide a year, roughly the yearly emissions of 180 Lewisham residents.</p>`
            },
            biodiversity_support: {
                title: 'Perspectives from global biodiversity research',
                sources: [
                    { name: 'IPBES Global Assessment Report on Biodiversity and Ecosystem Services - media release (2019)', url: 'https://www.ipbes.net/news/Media-Release-Global-Assessment' },
                    { name: 'State of Nature 2023 - full report', url: 'https://stateofnature.org.uk/wp-content/uploads/2023/09/TP25999-State-of-Nature-main-report_2023_FULL-DOC-v12.pdf' }
                ],
                summary: `<p>The 2019 global assessment by the Intergovernmental Science-Policy Platform on Biodiversity and Ecosystem Services (IPBES) found around a million species threatened with extinction. It ranked changes in how land and sea are used as the biggest cause, ahead of direct exploitation, climate change, pollution and invasive species.</p>
                    <p>In the UK, the State of Nature 2023 report found that 753 land and freshwater species had fallen in abundance by 19% on average since 1970. Nearly one in six species assessed is threatened with extinction from Great Britain. On land, it names changes in how farmland is managed, and climate change, as the biggest pressures.</p>
                    <p>Its answers include nature-friendly farming at a much wider scale, restoring habitats and creating native woodland. For towns and cities, it includes a case study of Tiny Forests: 600 native trees and shrubs planted in 200 square metres. The most deprived areas often have less accessible green space. It aims to be for everyone, so it plants in deprived areas where possible.</p>`
            },
            energy_harvesting: {
                title: 'What gets people in flats recycling?',
                sources: [
                    { name: 'Making recycling work for people in flats - Resource London (2020)', url: 'https://relondon.gov.uk/wp-content/uploads/2024/05/LWARB-Making-recycling-work-for-people-in-flats-full-report_200128-1_2023_UPDATED.pdf' },
                    { name: 'Making recycling work for people in flats 2.0 - ReLondon (2022)', url: 'https://relondon.gov.uk/resources/report-making-recycling-work-for-people-in-flats-2-0' },
                    { name: 'Separation and collection of household waste in selected places (Taipei, Seoul and Berlin) - Research Office, Hong Kong Legislative Council (2017)', url: 'https://www.legco.gov.hk/research-publications/english/1617in08-separation-and-collection-of-household-waste-in-selected-places-20170320-e.pdf' },
                    { name: 'Municipal waste treatment in Taipei City - Taipei City Government (2026)', url: 'https://www-ws.gov.taipei/001/Upload/367/relfile/48245/8011549/bd58ba48-fc49-40d8-8333-48e4f02232a6.pdf' },
                    { name: 'Environmental Protection Act 1990, section 45', url: 'https://www.legislation.gov.uk/ukpga/1990/43/section/45' }
                ],
                summary: `<p>People in flats recycle much less than people in houses. Research on inner London estates found that good intentions aren't enough. Bins and collections had mostly been designed around the operators, not the residents.</p>
                    <p>Better bins help a little. On 12 estates, cleaner bin areas, clearer signs and enough recycling space raised recycling by about three percentage points, to 13%. Four Lambeth estates added food waste bins as well, and recycling rose from 11% to 27%. Food waste made up more than half of that rise, which is why Lewisham's food waste collections for flats matter.</p>
                    <p>This worked less well for people who rarely or never recycled. Taipei gives everyone a reason to: residents pay for each bag of rubbish, while recycling and food waste are collected free. The city recycled 68% of its municipal waste in 2025, including waste from schools and organisations. The Environmental Protection Act 1990 generally stops councils charging to collect household rubbish, so Lewisham has to make recycling easier.</p>`
            },
            air_quality_regulation: {
                title: 'Perspectives from global air quality research',
                sources: [
                    { name: 'Ambient (outdoor) air pollution - World Health Organization fact sheet', url: 'https://www.who.int/news-room/fact-sheets/detail/ambient-(outdoor)-air-quality-and-health' }
                ],
                summary: `<p>The World Health Organization calls outdoor air pollution a major environmental health problem affecting everyone. It estimates that outdoor air pollution caused 4.5 million premature deaths worldwide in 2023. These deaths are linked to fine particles, which cause heart and lung disease and lung cancer. Heart disease and stroke accounted for 68% of them. In 2023, 99% of the world's population lived where its air quality guidelines were not met. It names cleaner transport, energy-efficient homes, cleaner power generation and industry, and better waste management as the policies that would cut the main sources of outdoor pollution.</p>`
            },
            erosion_protection: {
                title: 'Perspectives from global soil research',
                sources: [
                    { name: 'Soil erosion and agricultural sustainability - Montgomery, Proceedings of the National Academy of Sciences (2007)', url: 'https://doi.org/10.1073/pnas.0611508104' },
                    { name: 'Trade-off between vegetation type, soil erosion control and surface water in global semi-arid regions: a meta-analysis - Wu et al., Journal of Applied Ecology (2020)', url: 'https://doi.org/10.1111/1365-2664.13597' },
                    { name: 'Himalayan balsam\'s damaging impact on rivers revealed in new Stirling study - University of Stirling (January 2026)', url: 'https://www.stir.ac.uk/news/2026/january-2026-news/himalayan-balsams-damaging-impact-on-rivers-revealed-in-new-stirling-study/' }
                ],
                summary: `<p>Soil takes so long to form that keeping it depends on keeping it covered. A global review in 2007 found that land under native plants loses soil about as slowly as new soil forms. Conventionally ploughed fields lose it 10 to 100 times faster.</p>
                    <p>Cover doesn't have to be complete to work. A 2020 review of 78 studies in dry regions found that protection grew as plants covered more of the ground, then levelled off above about 60%. Grass generally held back more soil than trees or shrubs did.</p>
                    <p>It does have to last all year. A three-year study led by the University of Stirling, published in 2026, found that Himalayan balsam weakens riverbanks in winter. The main reason is that it has already crowded out the native plants that would have held them.</p>`
            },
            temperature_regulation: {
                title: 'Perspectives from global urban heat research',
                sources: [
                    { name: 'Cooling cities through urban green infrastructure: a health impact assessment of European cities - Iungman et al., The Lancet (2023)', url: 'https://doi.org/10.1016/S0140-6736(22)02585-5' },
                    { name: 'The role of urban trees in reducing land surface temperatures in European cities - Schwaab et al., Nature Communications (2021)', url: 'https://www.nature.com/articles/s41467-021-26768-w' }
                ],
                summary: `<p>Trees cool cities, and that can save lives. Built-up areas trap heat, and high temperatures cause early deaths. A 2023 study in The Lancet looked at 93 European cities. It linked the extra heat that cities create to about 6,700 early deaths in the summer of 2015, around 4% of all summer deaths.</p>
                    <p>Raising tree cover to 30% would have cooled those cities by 0.4°C on average and prevented about 2,600 of those deaths, the study estimated. Grass helps less: a 2021 satellite study of 293 European cities, in Nature Communications, found that green space without trees cooled surfaces two to four times less than trees did.</p>`
            },
            wellbeing: {
                title: 'Perspectives from global nature and health research',
                sources: [
                    { name: 'Spending at least 120 minutes a week in nature is associated with good health and wellbeing - White et al., Scientific Reports (2019)', url: 'https://www.nature.com/articles/s41598-019-44097-3' }
                ],
                summary: `<p>People who spend two hours a week in nature tend to report better health and wellbeing. A study of nearly 20,000 people in England was published in Scientific Reports in 2019. It found that people who spent at least that long were significantly more likely to report good health and high wellbeing than those who spent none. The benefit levelled off at about three to five hours.</p>
                    <p>It made no difference whether the time came in one long visit or several short ones, and the pattern held for older adults and people with long-term health conditions.</p>`
            }
        };
        if (dimensionName === 'water_provisioning') {
            return ecoLocalContext(dimensionName);
        }
        if (ECO_RESEARCH[dimensionName]) {
            return [...(ecoLocalContext(dimensionName) || []), ECO_RESEARCH[dimensionName]];
        }

        // Health dimension council context
        if (dimensionName === 'health') {
            return [{
                title: 'Lewisham Health & Wellbeing Strategy — Going further with prevention',
                year: '2025-2030',
                url: 'https://lewisham.gov.uk/-/media/mayor-and-council/about-us/strategies/health-and-wellbeing-strategy-2025-2030.pdf',
                summary: `<p>Rather than treating healthcare alone as the lever, the strategy organises action around four priority areas, treating poverty, housing and education as the "core determinants" driving the borough's health gap:</p>
                    <ul>
                        <li><strong>Poverty</strong> - embedding financial wellbeing and debt advice within GP and social care settings, plus an annual Warm Welcome Scheme.</li>
                        <li><strong>Housing</strong> - training health and social care staff to spot and report damp and mould in people's homes. Health and housing services will also work more closely, so people leaving hospital aren't discharged back into unsafe housing.</li>
                        <li><strong>Education</strong> - embedding prevention within schools for children and young people.</li>
                        <li><strong>Prevention</strong> - targeting the borough's two leading causes of death: increasing cancer screening coverage, and new Neighbourhood Health Equity Teams focused on cardiovascular disease prevention.</li>
                    </ul>
                    <p>Health and wellbeing partners say they're committed to maintaining, and where possible increasing, investment in prevention despite a challenging financial context.</p>`
            }];
        }

        // Housing dimension council context - 2 documents (capped per current guidance):
        // Housing Strategy covers rent affordability, supply, housing conditions/non-decent
        // homes, AND (via its homelessness priority) temporary accommodation + rough
        // sleeping context. The dedicated Lewisham Homelessness and Rough Sleeping Strategy
        // card was removed 2026-10-31 after fact-checking found a fabricated quote ("no
        // individual should be forced to sleep on the streets" does not appear in the
        // document) and a stale/mischaracterized figure (3,723 households *approaching* the
        // council in 2021/22, presented as "assisted... in the past year") - see git history
        // if a corrected version of this card is wanted back. A dedicated enforcement/
        // licensing document exists (Policies to Support the Regulation and Enforcement of
        // the Private Rented Housing Sector, 2021) but was judged less interesting to
        // surface here - see git history if it's wanted back.
        if (dimensionName === 'housing') {
            return [
                {
                    title: "Lewisham's Housing Strategy 2020-26",
                    year: '2020-2026',
                    url: 'https://lewisham.moderngov.co.uk/documents/s75863/Housing%20Strategy%202020-26.pdf',
                    summary: `<p>Lewisham's housing strategy names the ending of a private rented tenancy as the single biggest cause of homelessness here. Private rents grew 50% between 2011 and 2017, while incomes rose 12% between 2010 and 2018. It estimates a quarter of private rented homes are non-decent. Its response spans five priorities:</p>
                    <ul>
                        <li><strong>Delivering the homes Lewisham needs</strong> - more council-owned social rent homes and privately rented homes with secure tenancies.</li>
                        <li><strong>Preventing homelessness</strong> - stronger housing advice and less reliance on costly nightly-paid B&amp;Bs, needed because social lettings to waiting-list households have fallen 45% since 2011.</li>
                        <li><strong>Improving housing quality and safety</strong> - wider private rented licensing and investment in fire and building safety.</li>
                        <li><strong>Supporting independent living</strong> - disabled facilities grants for a disabled population growing nearly 30% by 2033.</li>
                        <li><strong>Strengthening communities</strong> - a residents' charter and backing a private renters' union.</li>
                    </ul>
                    <p>Its stated vision: "everyone has a safe, stable and genuinely affordable home" - against a nine-year wait to house the 9,800+ households currently on the register.</p>`
                },
                {
                    title: 'Community-Led Housing and Registered Providers Housing Delivery Strategy',
                    sources: [
                        { name: 'Lewisham launches strategy to boost community-led housing - LocalGov', url: 'https://www.localgov.co.uk/Lewisham-launches-strategy-to-boost-community-led-housing/65069' },
                        { name: 'Lewisham community-led housing plan considers free land - Planning Geek', url: 'https://www.planninggeek.co.uk/2026/lewisham-community-led-housing/' }
                    ],
                    summary: `<p>On 7 October 2026, Mayor and Cabinet noted the development of a new strategy to grow community-led and co-operative housing, building on the 2020-26 Housing Strategy's affordable-homes priority above. Officers say they're prepared to consider discounted or nil-value transfers of council-owned land for schemes delivering at least 50% social rent. A new partnership forum will bring together community groups, co-operatives, smaller housing associations, council officers and funders.</p>
                    <p>The council's report names existing Lewisham schemes as the model to build on. One is the 36 self-build homes at Church Grove, completed in 2024 by RUSS, a community land trust based in Ladywell. Another is Brasted Close's Citizens House: 11 homes (2023) on land transferred at nil cost. But nothing has been approved yet: no site, funding or land transfer has been agreed, and a further report is due around March 2027.</p>`
                },
                {
                    title: 'Perspectives from global housing research',
                    summary: `<p><strong>Homelessness:</strong> Finland gives people who have been homeless long-term a permanent home immediately, then support, without requiring sobriety or treatment first. This "Housing First" approach has also spread across the United States, but street homelessness hasn't ended there. Researchers say this is because more people keep becoming homeless, partly because homes are unaffordable.</p>
                    <p><strong>Affordability:</strong> Limited supply is one driver. Loosening land-use rules modestly increases supply, but too little to make homes affordable for low- and middle-income renters on its own. Homes bought as investments are another. Roughly one in five UK homes is now owned by a landlord rather than an owner-occupier. Researchers link that shift to easier buy-to-let mortgages, which helped push up house prices.</p>
                    <p><strong>Housing quality:</strong> Poor housing harms health, the World Health Organization finds. Damp and mould are linked to asthma, and cold homes to heart and circulatory illness.</p>`,
                    sources: [
                        { name: 'Finnish Housing First Policy - United Nations DESA', url: 'https://www.un.org/development/desa/dspd/wp-content/uploads/sites/22/2019/05/Taina-Finnish-Housing-First-Policy.pdf' },
                        { name: 'Y-Foundation Annual Report 2024', url: 'https://ysaatio.fi/wp-content/uploads/2025/06/Y-Saatio_Annual-Report_2024.pdf' },
                        { name: 'Housing Supply and the Drivers of Homelessness - Bipartisan Policy Center', url: 'https://bipartisanpolicy.org/report/housing-supply-and-homelessness/' },
                        { name: 'Land Use Reforms and Housing Costs - Urban Institute', url: 'https://www.urban.org/research/publication/land-use-reforms-and-housing-costs' },
                        { name: 'The Demand for Housing as an Investment - Josh Ryan-Collins, UCL Bartlett', url: 'https://www.ucl.ac.uk/bartlett/sites/bartlett/files/2025-05/The%20Demand%20for%20Housing%20as%20an%20Investment_0.pdf' },
                        { name: 'WHO Housing and Health Guidelines (2018)', url: 'https://www.who.int/publications/i/item/9789289041683' }
                    ]
                }
            ];
        }

        // Food dimension council context - 3 cards total (at the cap): Food Justice Action
        // Plan covers food insecurity/foodbank demand; Whole Systems Approach to Obesity
        // covers obesity (and touches diabetes, framed as a prevention benefit) - both tied
        // to the dimension's pressing, worsening indicators. A dedicated NHS dental
        // commissioning document existed here too (covering dental decay) but was dropped
        // 2026-10-31 to stay within the 3-card cap: dental decay is this dimension's one
        // genuinely positive-trending indicator (Lewisham runs below London/England, 4th-
        // lowest in London), so it lost out to the two documents addressing indicators that
        // are actually under strain - see DIMENSION_PAGE_SPECIFICATION.md 3.2's "pressing
        // problem" prioritisation rule. Re-add from git history if a 4-indicator version of
        // this dimension's context section is wanted back (would need the cap itself revisited).
        if (dimensionName === 'food') {
            return [
                {
                    title: 'Lewisham Food Justice Action Plan - Update Report (Health & Wellbeing Board)',
                    year: '2023-2027',
                    sources: [
                        { name: 'Lewisham Food Justice Action Plan - Update Report (Health & Wellbeing Board)', url: 'https://lewisham.moderngov.co.uk/documents/s123350/6%20Food%20Justice%20action%20plan%20update%20REPORT.pdf' },
                        { name: 'Lewisham Health & Wellbeing Strategy 2025-2030', url: 'https://lewisham.gov.uk/-/media/mayor-and-council/about-us/strategies/health-and-wellbeing-strategy-2025-2030.pdf' }
                    ],
                    summary: `<p>Lewisham launched its Food Justice Action Plan in April 2023, as food bank demand rose sharply after the pandemic and into the cost-of-living crisis. Since then:</p>
                    <ul>
                        <li><strong>Grants</strong> - Community Food Justice Grants funded 19 local organisations, reaching over 20,000 people between April 2023 and March 2025. A further round in November 2025 brought the total to 31.</li>
                        <li><strong>Recognition</strong> - Lewisham won a Sustainable Food Places Silver Award.</li>
                        <li><strong>Commitment</strong> - it passed a motion to become a "Right to Food" borough.</li>
                    </ul>
                    <p>The programme is funded to April 2027. It is part of the council's work on obesity, which includes the food available around people.</p>`
                },
                {
                    title: 'Lewisham Whole Systems Approach to Obesity and weight management medication',
                    year: '2026',
                    url: 'https://lewisham.moderngov.co.uk/documents/s123840/06b.%20Systems%20Approach%20to%20Obesity%20and%20weight%20management%20medication.pdf',
                    summary: `<p>In Lewisham, 21.8% of Reception children and 39% of Year 6 children carry excess weight. In 2019-20, obesity-related hospital admissions ran at three times the national rate. The council's Whole Systems Approach to Obesity, running since 2016, brings services together to respond. Its latest focus is new weight-loss medicines, Wegovy and Mounjaro:</p>
                    <ul>
                        <li><strong>Who can get them on the NHS</strong> - they are limited to patients with a body mass index over 35 and a weight-related condition, referred through specialist NHS services.</li>
                        <li><strong>Why support matters</strong> - without it, people tend to regain weight within two years of stopping.</li>
                        <li><strong>Where they fit</strong> - the council wants them to be part of wider prevention, not a fix on their own.</li>
                    </ul>
                    <p>It sees preventing type 2 diabetes as a direct benefit of this work.</p>`
                },
                {
                    title: 'Perspectives from global food research',
                    summary: `<p>Research suggests that eating well depends more on money and on what is on sale than on willpower. In high-income countries, people who go without food do so mainly because of low wages, insecure work, thin social protection and costly housing, not because there isn't enough to go round. Food banks treat the symptom, not the cause.</p>
                    <p>What is on sale matters too. Ultra-processed products make up around half or more of the energy in UK diets, and a growing body of research links them to poor health. Critics say the category is too broad, and that the evidence can't yet show whether processing itself does the harm, or the fat, sugar and salt.</p>
                    <p>Both point to changing the food system. The World Cancer Research Fund's "NOURISHING" framework proposes sugar taxes, limits on marketing, healthier recipes and clearer labels.</p>`,
                    sources: [
                        { name: 'Food insecurity in 34 high-income countries: a 5-year review - BMC Public Health (2023)', url: 'https://link.springer.com/article/10.1186/s12889-023-17139-9' },
                        { name: 'Ultra-processed foods, diet quality, and health - Monteiro et al., UN Food and Agriculture Organization (2019)', url: 'https://openknowledge.fao.org/server/api/core/bitstreams/5277b379-0acb-4d97-a6a3-602774104629/content' },
                        { name: 'Ultra-processed foods and calorie intake in the UK - Medical Research Council Epidemiology Unit, Cambridge', url: 'https://www.mrc-epid.cam.ac.uk/blog/2024/07/17/upf-two-thirds-calorie-intake-uk-adolescents/' },
                        { name: 'NOURISHING policy framework - World Cancer Research Fund International', url: 'https://www.wcrf.org/research-policy/policy/nutrition-policy/nourishing-framework/' },
                        { name: 'A critical review of the NOVA classification system - Proceedings of the Nutrition Society', url: 'https://www.cambridge.org/core/journals/proceedings-of-the-nutrition-society/article/are-all-ultraprocessed-foods-bad-a-critical-review-of-the-nova-classification-system/16D07B81A1587340B3EE847F3C662E60' }
                    ]
                }
            ];
        }

        // Water dimension council context - automatic discounts, Local Plan SD10 and
        // research on cutting leaks and sewer blockages. Water resources and flooding are on water_provisioning.
        if (dimensionName === 'water') {
            return [
                {
                    title: 'Automatic water bill discounts in Lewisham',
                    year: '2025',
                    url: 'https://www.thameswater.co.uk/news/2025/sep/thames-water-launches-scheme-automatically-to-cut-water-bills-for-low-income-households-across-london',
                    summary: `<p>Help with water bills usually has to be applied for, so people who don't know about it or can't manage the form miss out. In 2025 Thames Water, 17 London councils including Lewisham, and the data company Policy in Practice began signing people up automatically:</p>
                    <ul>
                        <li><strong>Finding people</strong> - council and benefits records show which households behind on their water bills are on a low enough income to qualify.</li>
                        <li><strong>Cutting bills</strong> - most are put on WaterHelp, for homes whose bill takes more than 5% of their net income.</li>
                        <li><strong>Other support</strong> - some qualify instead for WaterSure, which caps bills for metered homes on certain benefits with a medical need or three or more children. Others can get up to £700 of extra help.</li>
                    </ul>
                    <p>About 33,000 households across the 17 boroughs were expected to save more than £300 a year on average. The scheme looks for people already in arrears, so anyone struggling but up to date with their bills still needs to apply.</p>`
                },
                {
                    title: 'Lewisham Local Plan 2020-2040: water supply and sewers (Policy SD10)',
                    year: 'Adopted July 2025',
                    sources: [
                        { name: 'Lewisham Local Plan, adopted July 2025 (plain-text version, copy hosted by a planning news publisher)', url: 'https://cached.offlinehbpl.hbpl.co.uk/NewsAttachments/RLP/LocalPlanfinalWordcopyforadoption_150725_final.pdf' },
                        { name: 'Adopted Lewisham Local Plan 2020-2040 - planning.data.gov.uk record', url: 'https://www.planning.data.gov.uk/entity/3801532' }
                    ],
                    summary: `<p>New homes add to the demand on water pipes and sewers. Lewisham has some sewers that carry only waste and others that carry rain as well, and either kind can flood when too much rain gets in. The council's Local Plan, which sets planning rules until 2040, tells developers to:</p>
                    <ul>
                        <li><strong>Show there is room</strong> - water pipes and sewers must be able to cope with the new development, or be upgraded before anyone moves in.</li>
                        <li><strong>Keep rain out of waste sewers</strong> - rainwater must not drain into them, because the plan calls this the major contributor to sewer flooding.</li>
                        <li><strong>Correct wrong connections</strong> - rain and waste pipes should be kept separate, including by fixing pipes joined to the wrong sewer.</li>
                    </ul>
                    <p>The rules only apply when something is built. Repairing and replacing existing pipes is up to Thames Water, whose investment plans the council says are too short-term to show everything the borough will need.</p>`
                },
                {
                    title: 'Global research on cutting leaks and sewer blockages',
                    summary: `<p>Tokyo and Dublin cut leaks and sewer blockages by tackling the source: leak-prone pipes and kitchen grease.</p>
                    <p>Tokyo lost 10.2% of its water in 1992 and 3.5% in 2024. It has replaced nearly all its lead pipes, which often leaked, and crews listen for leaks at night, block by block. Most repairs are on the small pipes that serve individual buildings. Customers own these, but the city usually fixes them for free up to the water meter.</p>
                    <p>In 2008 Dublin's city council began making every food outlet hold a licence to use the sewers. Licence fees paid for inspections, about three a year for each outlet. By 2014 the share with suitable grease traps had risen from 14% to 80%. Grease blockages fell from over 1,000 a year to under 100.</p>
                    <p>In London, councils check food hygiene, while Thames Water runs the sewers and doesn't normally require restaurants to hold a licence. So no fees pay for regular checks.</p>`,
                    sources: [
                        { name: 'Prevention of leakage in Tokyo - Tokyo Metropolitan Government Bureau of Waterworks (2025)', url: 'https://www.english.metro.tokyo.lg.jp/documents/d/english/knowledge_and_tech_r07rousui' },
                        { name: 'International evolution of fat, oil and grease waste management: a review - Wallace and others, Journal of Environmental Management (2017)', url: 'https://doi.org/10.1016/j.jenvman.2016.11.003' },
                        { name: 'Management and recovery of fats, oils and greases - Arthur and Blanc, Centre of Expertise for Waters (2013)', url: 'https://www.crew.ac.uk/sites/www.crew.ac.uk/files/publication/CREW_FOG.pdf' },
                        { name: 'Trade effluent - Thames Water', url: 'https://www.thameswater.co.uk/wholesale/trade-effluent' },
                        { name: 'Food hygiene rating scheme - Food Standards Agency', url: 'https://www.food.gov.uk/safety-hygiene/food-hygiene-rating-scheme' }
                    ]
                }
            ];
        }

        // Mobility dimension council context - 2 documents: the borough transport
        // strategy covers the mode-share target (and PTAL's role in planning) while the
        // Sustainable Streets programme covers the current delivery mechanism.
        if (dimensionName === 'mobility') {
            return [
                {
                    title: 'Lewisham Transport Strategy and Local Implementation Plan 2019-2041 (LIP3)',
                    year: '2019-2041',
                    sources: [
                        { name: 'Transport strategy and programmes - Lewisham Council', url: 'https://lewisham.gov.uk/myservices/roads-and-transport/transport-strategy-and-programmes' },
                        { name: 'Vehicle licensing statistics, table VEH0105 - Department for Transport', url: 'https://www.gov.uk/government/statistical-data-sets/vehicle-licensing-statistics-data-tables' }
                    ],
                    summary: `<p>This Local Implementation Plan is Lewisham's main transport strategy, adopted in support of the Mayor's Transport Strategy. It aims for:</p>
                    <ul>
                        <li><strong>Fewer car trips</strong> - 80% of trips made on foot, by bike or by public transport by 2041, the same goal as London.</li>
                        <li><strong>More active travel</strong> - residents doing at least 20 minutes of active travel a day.</li>
                        <li><strong>Fewer cars</strong> - cars registered in the borough falling from 77,715 in 2019 to 75,100 by 2021. That was narrowly missed, at about 75,300. The number dropped to about 73,400 by the end of 2023, but has since crept up to about 74,400.</li>
                    </ul>
                    <p>Public transport also shapes where homes are built. The strategy and the Lewisham Local Plan steer growth towards well-connected places near stations, including the area around Ladywell station, rather than places further away.</p>`
                },
                {
                    title: 'Lewisham Council - Sustainable Streets Programme',
                    year: '2024-',
                    sources: [
                        { name: 'Sustainable Streets programme - Lewisham Council', url: 'https://lewisham.gov.uk/myservices/roads-and-transport/sustainable-streets-programme' },
                        { name: 'Lewisham promotes greenery and clean mobility - EU Urban Mobility Observatory (February 2023)', url: 'https://urban-mobility-observatory.transport.ec.europa.eu/news-events/news/programme-london-borough-lewisham-promotes-greenery-and-clean-mobility-2023-02-08_en' },
                        { name: 'Healthy Streets Scorecard 2026', url: 'https://www.healthystreetsscorecard.london/' }
                    ],
                    summary: `<p>About 60% of road space in Lewisham is taken up by car parking, though half of residents don't own a car. The Sustainable Streets programme, first announced in 2023, aims to use that space differently, alongside School Streets:</p>
                    <ul>
                        <li><strong>Parking</strong> - permits give priority to local residents and businesses, and parking is restricted around junctions to make them safer.</li>
                        <li><strong>Greener streets</strong> - the space makes room for more trees, bike hangars and electric vehicle charging points.</li>
                        <li><strong>School Streets</strong> - roads outside schools close to traffic at pick-up and drop-off. In 2026 Lewisham had the highest proportion in London for the third year running, at 66% of eligible schools.</li>
                    </ul>
                    <p>Even so, 71.6% of residents' trips are made on foot, by bike or by public transport, still short of the 80% goal for 2041.</p>`
                },
                {
                    title: 'Perspectives from global mobility research',
                    summary: `<p>Good transport is about whether people can reach what they need, not how much of it there is. The UK government's 2003 "Making the Connections" report found that poor access to jobs, healthcare and education falls hardest on disabled people, older residents and people on low incomes.</p>
                    <p>Building more roads doesn't fix congestion. A study of US cities by Duranton and Turner found that new motorway space fills with new traffic almost one-for-one. Adding public transport didn't cut driving there either.</p>
                    <p>That doesn't make buses, trains and safe walking routes less important. For people without a car, they decide which jobs, schools and doctors are within reach.</p>`,
                    sources: [
                        { name: 'Making the Connections: Final Report on Transport and Social Exclusion - UK Social Exclusion Unit (2003)', url: 'https://www.ilo.org/media/312721/download' },
                        { name: 'The Fundamental Law of Road Congestion - Duranton & Turner, American Economic Review (2011)', url: 'https://www.nber.org/papers/w15376' }
                    ]
                }
            ];
        }

        // Equality dimension council context - 2 documents plus the research card (cap 3).
        // Replaced Nov 2026 (user asked for newer context than the 2017 Poverty Commission and
        // 2018 WIN cards): Lewisham's Poverty Reduction Approach report (Overview and Scrutiny,
        // 25 Feb 2025, read in full via the councilmeetings mirror) traces where the Poverty
        // Commission's work went; the GLA/London Councils Inclusive Talent Strategy (Oct 2025)
        // is London's current plan on employment gaps and low pay (WIN now sits within it).
        // The ITS document itself is on london.gov.uk (bot-blocked); facts here come from the
        // GLA's own summary of its evidence base on the London Datastore (27 Nov 2025) and the
        // ITS consultation summary (London Datastore, Oct 2025).
        if (dimensionName === 'equality') {
            return [
                {
                    title: "Lewisham Council's Poverty Reduction Approach (report to Overview and Scrutiny)",
                    year: 'February 2025',
                    url: 'https://councilmeetings.lewisham.gov.uk/mgConvert2PDF.aspx?ID=119344',
                    summary: `<p>In early 2025, Lewisham's plan to tackle poverty was still being built. A February 2025 report to councillors says one in three residents lived in poverty after housing costs in 2021/22. It says the council wants to move beyond crisis support to a longer-term approach across all its work. The report covers:</p>
                    <ul>
                        <li><strong>Help in a crisis</strong> - since September 2022, the Cost-of-Living Programme has supported residents mainly with cash, alongside longer-term help through voluntary and community groups.</li>
                        <li><strong>Fair work</strong> - commitments on the Living Wage, apprenticeships, procurement and progression for Black, Asian and minority ethnic staff grew out of the 2017 Poverty Commission. They now run through the Lewisham Strategic Partnership.</li>
                        <li><strong>What comes next</strong> - public health evidence points to three priorities: raising incomes, helping with essential costs, and helping people manage debt and become financially resilient.</li>
                    </ul>`
                },
                {
                    title: 'Inclusive Talent Strategy (Mayor of London and London Councils)',
                    year: '2025',
                    url: 'https://data.london.gov.uk/blog/the-inclusive-talent-strategy',
                    summary: `<p>London's plan for skills and jobs was launched in October 2025 by the Mayor and London Councils. It has two headline targets. One is an employment rate of 80%. The other is a 20% rise by 2035 in the real weekly income, after housing costs, of the lowest-earning fifth of Londoners. It aims to:</p>
                    <ul>
                        <li><strong>Join up services</strong> - link jobs, skills, health and careers support.</li>
                        <li><strong>Remove barriers</strong> - help people who face barriers into quality jobs. The evidence points to caring responsibilities, insecure or expensive housing, a lack of flexible work and limited transport.</li>
                        <li><strong>Improve pay</strong> - make London a centre of excellence for fair pay, tracking how many people earn below the London Living Wage.</li>
                    </ul>
                    <p>The gains could be large. The Mayor's economists estimate that equal employment rates across ethnic groups would add 290,000 Londoners to the workforce, worth £17.4 billion in salaries.</p>`,
                    sources: [
                        { name: 'The Inclusive Talent Strategy - GLA summary of the evidence base (London Datastore, November 2025)', url: 'https://data.london.gov.uk/blog/the-inclusive-talent-strategy' },
                        { name: 'Inclusive Talent Strategy - consultation summary (GLA, 2025)', url: 'https://data.london.gov.uk/download/e70mq/qdx/Inclusive%20Talent%20Strategy%20-%20Consultation%20summary.pdf' }
                    ]
                },
                {
                    title: 'Perspectives from global equality research',
                    summary: `<p>Inequality builds up over a lifetime and passes between generations. Resolution Foundation research found that in 2016-18 the typical Black African adult in Britain had £23,700 in family wealth, about an eighth of the typical White British adult's £197,000.</p>
                    <p>Rising values of homes and other assets, together with falling interest rates, have helped sustain these gaps, and inheritance is likely to carry them forward. The average White British person inherits 50% more than someone from the next highest-inheriting group, while the average Black African, Chinese, Bangladeshi or Pakistani person inherits nothing.</p>
                    <p>Having children widens another gap. The Child Penalty Atlas covers 134 countries. It finds that women's and men's employment track each other until a first child, then diverge sharply and persistently. How far they diverge varies widely from place to place.</p>`,
                    sources: [
                        { name: "A gap that won't close - Resolution Foundation", url: 'https://www.resolutionfoundation.org/app/uploads/2020/12/A-gap-that-wont-close.pdf' },
                        { name: 'The Child Penalty Atlas - Kleven et al., NBER', url: 'https://www.nber.org/papers/w31649' }
                    ]
                }
            ];
        }

        // Political voice dimension council context - 2 documents: the Local Democracy
        // Review covers the borough's general democratic-participation and
        // felt-influence agenda (transparency, decision-making access); the Strategic
        // Review of Engagement covers civic participation infrastructure specifically,
        // commissioned after the council's ward-based Assembly Programme - previously
        // the main structured route for residents to influence local decisions - was
        // cut as a budget saving. Neither document sets out a dedicated turnout
        // strategy; no such document was found at Lewisham or GLA level, and this is
        // noted directly in that indicator's "what this measures" text above rather
        // than forced into a third citation here.
        if (dimensionName === 'political_voice') {
            return [
                {
                    title: "Lewisham Democracy Review — \"A democratic and open Lewisham\"",
                    year: '2018-2021',
                    sources: [
                        { name: 'Lewisham Democracy Review - consultation page', url: 'https://consultation.lewisham.gov.uk/corporate-policy-and-governance/local-democracy-review' },
                        { name: 'Local Democracy Review - Report of the Working Group (Spring 2021)', url: 'https://councilmeetings.lewisham.gov.uk/mgConvert2PDF.aspx?ID=80809' }
                    ],
                    summary: `<p>Lewisham's Local Democracy Review set out to make the council more democratic, open and transparent, and to give residents more say in decisions between elections. Its recommendations included:</p>
                    <ul>
                        <li><strong>Opening up decision-making</strong> - publishing council data in open formats and exploring a residents' "people's panel" as a more direct route into decisions than the ballot box and formal consultations.</li>
                        <li><strong>More accessible scrutiny</strong> - a more flexible committee system, so residents can follow and influence council business more easily.</li>
                        <li><strong>Better digital access</strong> - an accessible website and clearer communications, since residents who can't find council information can't engage with it.</li>
                    </ul>
                    <p>The review also heard that some residents saw formal consultation as tokenistic.</p>`
                },
                {
                    title: 'Strategic Review of Engagement',
                    year: '2024-',
                    url: 'https://councilmeetings.lewisham.gov.uk/mgConvert2PDF.aspx?ID=117853',
                    summary: `<p>For many years Lewisham ran an assembly in each ward, supported by a council coordinator, as its main way for residents to help shape local decisions. Mayor and Cabinet then ended their funding to save money, and the Mayor commissioned this review to work out what should replace them. It looks at:</p>
                    <ul>
                        <li><strong>Engagement</strong> - involving residents in decisions the council is already making.</li>
                        <li><strong>Community development</strong> - helping communities build the ability to act for themselves, independently of the council.</li>
                        <li><strong>Leadership</strong> - the review argues that Lewisham's political leaders need to take a more active role in bringing people together now that the assemblies have gone.</li>
                    </ul>
                    <p>The borough's main channel for taking part was removed before a replacement was in place.</p>`
                },
                {
                    title: 'Perspectives from global political voice research',
                    summary: `<p>People are more likely to take part when it seems to matter, when they know what is going on, and when they trust that someone is listening. Political scientists explain low turnout at local elections partly by what is at stake. Voters see less riding on them than on a national vote, even though councils run much of daily life, from bins to social care.</p>
                    <p>Knowing what is going on has become harder. The UK has lost over 290 local newspaper titles since 2005. A 2020 study for the government found that places where more people read local papers have higher turnout at local elections.</p>
                    <p>Trust matters too. Research finds that people's willingness to get involved locally depends heavily on whether they believe the system would respond. Taking part follows trust that it is worth it as much as interest.</p>`,
                    sources: [
                        { name: 'Second-order election - overview', url: 'https://en.wikipedia.org/wiki/Second-order_election' },
                        { name: 'UK local newspaper closures tracker - Press Gazette', url: 'https://pressgazette.co.uk/publishers/regional-newspapers/local-newspaper-closures-uk-2022-to-2024/' },
                        { name: 'Recent dynamics of the press sector in the UK - Plum Consulting for the Department for Digital, Culture, Media and Sport (2020)', url: 'https://assets.publishing.service.gov.uk/media/5f7b4673e90e070dec5d9e29/Plum_DCMS_press_sector_dynamics_-_Final_Report_v4.pdf' }
                    ]
                }
            ];
        }

        // Education dimension council context - the council's Standards Report (school
        // results and its Progress 8 framing). Figures were removed from the card in Nov 2026
        // because the page's GCSE data now comes straight from DfE; the report (1 April 2025) is
        // read via WebFetch of the councilmeetings mirror (curl gets 403). NEET and childcare have no card yet.
        if (dimensionName === 'education') {
            return [{
                title: 'Validated Outcomes 2024 Standards Report — Primary and Secondary Schools',
                year: 'April 2025',
                url: 'https://councilmeetings.lewisham.gov.uk/mgConvert2PDF.aspx?ID=119735',
                summary: `<p>Lewisham's April 2025 standards report found that two in three pupils got a grade 4 in English and Maths in 2024, in line with England. Pupils made more progress than similar pupils across England, but less than in London and similar boroughs. The report's priorities include:</p>
                    <ul>
                        <li><strong>Closing early gaps</strong> - it wants to narrow the gap for Black pupils at the end of Reception. In early phonics, it wants to do the same for pupils on free school meals and Black and Mixed-heritage pupils.</li>
                        <li><strong>Evening out secondary schools</strong> - head teacher meetings and new networks for senior leaders are meant to spread what works, because results vary between schools.</li>
                        <li><strong>Raising grades</strong> - it aims for more pupils to get a stronger grade 5 in English and Maths.</li>
                    </ul>`
            },
            {
                title: 'Perspectives from global education research',
                summary: `<p>Gaps in attainment between richer and poorer children open early and tend to last. An early learning study by the Organisation for Economic Co-operation and Development (OECD) found gaps in basic skills by around age 5, before most formal schooling has started. Its international tests of 15-year-olds show that they typically persist to the end of compulsory schooling.</p>
                    <p>They are not inevitable: some countries' school systems have much smaller gaps than others. OECD research points to high-quality early education and care as the most cost-effective way to close them before they become entrenched.</p>
                    <p>Access is itself unequal, though. Children from lower-income families are less likely to attend early years provision, and more likely to be in lower-quality settings when they do.</p>`,
                sources: [
                    { name: 'Building Strong Foundations for Life - OECD International Early Learning and Child Well-being Study', url: 'https://www.oecd.org/en/publications/building-strong-foundations-for-life_02bf8efe-en/full-report/equity-gaps-in-early-learning-and-development_326c1b3e.html' },
                    { name: 'Reducing Inequalities by Investing in Early Childhood Education and Care - OECD', url: 'https://www.oecd.org/en/publications/reducing-inequalities-by-investing-in-early-childhood-education-and-care_b78f8b25-en/full-report.html' }
                ]
            }];
        }

        // Connectivity dimension council context - 2 documents: Lewisham's own Digital
        // Infrastructure programme page covers full fibre broadband and mobile small-cell
        // rollout (the two Ofcom-sourced indicators); the Mayor of London's Digital Access
        // for All / Digital Inclusion Service covers digital exclusion, since no
        // Lewisham-specific digital-inclusion strategy document was found this session.
        if (dimensionName === 'connectivity') {
            return [
                {
                    title: 'Lewisham Digital Infrastructure',
                    year: '2026',
                    url: 'https://lewisham.gov.uk/myservices/lewisham-digital-infrastructure',
                    summary: `<p>Lewisham Council works with network operators to bring faster connections to homes and businesses:</p>
                    <ul>
                        <li><strong>Full fibre broadband</strong> - it has been removing planning and highways barriers that slowed fibre providers from reaching residential streets.</li>
                        <li><strong>Mobile signal</strong> - it has agreements with BT, Ontix, Freshwave and BAI Communications to install small equipment that improves 4G and 5G. Installations are complete in New Cross, with more sites planned.</li>
                        <li><strong>Take-up</strong> - more than 70,000 homes and businesses can upgrade to Openreach full fibre, but Openreach reports that only around 30% of them have switched.</li>
                    </ul>`
                },
                {
                    title: 'Digital Access for All (Mayor of London Digital Inclusion Service)',
                    year: '2022-',
                    url: 'https://www.london.gov.uk/talk-london/topics/communities/digital-access-all',
                    summary: `<p>The Mayor of London launched the Digital Inclusion Service in June 2022, with the London Office of Technology and Innovation (LOTI) and Good Things Foundation. The Mayor estimated that around 270,000 Londoners were completely offline, and a further 2 million had very low digital engagement. LOTI had found more than 100 existing London initiatives, each typically covering only part of what someone needs: devices, connectivity or skills training. The service combines all three: a loaned device, low-cost or free mobile connectivity, and basic skills support.</p>`
                },
                {
                    title: 'Perspectives from global connectivity research',
                    summary: `<p>Being connected takes more than a signal. Research on the digital divide describes three gaps, each building on the last. The first is whether people can get a connection. The second is whether they have the skills, confidence and devices to use it. The third is whether using it improves their education, work or civic life.</p>
                    <p>Rolling out broadband and 5G closes only the first gap. Ofcom's research finds that most people who remain offline say they are not interested or don't see the need. A substantial share point to cost or a lack of skills and confidence. An area can therefore have excellent coverage and still have residents who are left out.</p>`,
                    sources: [
                        { name: 'The three levels of the urban digital divide - ScienceDirect', url: 'https://www.sciencedirect.com/science/article/pii/S0016718521001378' },
                        { name: 'Digital Exclusion Review 2022 - Ofcom', url: 'https://www.ofcom.org.uk/siteassets/resources/documents/research-and-data/media-literacy-research/adults/adults-media-use-and-attitudes-2022/digital-exclusion-review-2022.pdf' }
                    ]
                }
            ];
        }

        // Energy dimension council context - 2 documents plus the research card: Lewisham's
        // Housing Retrofit Strategy (March 2025) covers what the council is doing about the
        // borough's EPC gap; the national Fuel Poverty Strategy (January 2026) covers the
        // statutory Band C target behind both indicators. The Annual Public Health Report
        // 2023-24 card was retired in November 2026: the 2024-25 report (commercial determinants
        // of health) doesn't cover fuel poverty, and the 2023-24 card's figures were stale.
        if (dimensionName === 'energy') {
            return [
                {
                    title: 'Lewisham Housing Retrofit Strategy',
                    year: '2025',
                    url: 'https://councilmeetings.lewisham.gov.uk/documents/s119552/Housing%20Retrofit%20Strategy%20Report.pdf',
                    summary: `<p>Approved in March 2025, the strategy puts the cost of fully decarbonising every Lewisham home at £3.2bn, £470m of it for council homes. Most homes have solid brick walls, which need costly internal or external insulation. The council makes no commitment to fund full decarbonisation: of 38 projects, only 10 core ones are firm, including:</p><ul><li><strong>Council homes</strong> - the council and government are jointly funding over £16m of upgrades to up to 800 council homes between 2025 and 2028, aiming for at least EPC band C.</li><li><strong>Private owners</strong> - helping low-income and vulnerable residents in privately owned homes reach retrofit grants.</li><li><strong>Private renters</strong> - rolling out landlord licensing across the private rented sector.</li></ul><p>The rest, such as enforcing minimum energy standards for private lets, depend on new funding. Alongside it, the council's energy advice service has helped over 3,500 vulnerable households cut their bills over four years.</p>`,
                    sources: [
                        { name: 'Housing Retrofit Strategy - report to Mayor and Cabinet, 12 March 2025', url: 'https://councilmeetings.lewisham.gov.uk/documents/s119552/Housing%20Retrofit%20Strategy%20Report.pdf' },
                        { name: 'Retrofitting homes - Lewisham Council (Warm Homes: Social Housing Fund Wave 3)', url: 'https://lewisham.gov.uk/myservices/housing/council-tenants/retrofitting-homes' },
                        { name: 'Housing Retrofit Strategy - summary (wall types)', url: 'https://councilmeetings.lewisham.gov.uk/documents/s119553/Housing%20Retrofit%20Strategy%20Summary%20FINAL.pdf' }
                    ]
                },
                {
                    title: 'Fuel Poverty Strategy for England (CP 1497)',
                    year: '2026',
                    url: 'https://assets.publishing.service.gov.uk/media/6977461bd345446f8ce71ef1/fuel-poverty-strategy-for-england-2026-print-ready-version.pdf',
                    summary: `<p>The strategy keeps the statutory target set in 2014: as many fuel-poor homes as reasonably practicable should reach EPC Band C by 2030. It aims to lift a million more households out of fuel poverty by then, while admitting around 1.8 million could still be fuel poor. It works on two fronts:</p><ul><li><strong>Better homes</strong> - private landlords must bring rented homes up to Band C by October 2030, spending up to £10,000 per property. Of the £15 billion Warm Homes Plan, £5 billion is set aside for low-income households.</li><li><strong>Lower bills</strong> - the £150 Warm Home Discount is now open to nearly 6 million households and is planned to continue to at least winter 2030/31.</li></ul><p>It puts more weight on bill support than the 2021 strategy did, after the 2022 energy price spike made energy less affordable for millions regardless of how efficient their home is.</p>`
                },
                {
                    title: 'Perspectives from global energy research',
                    summary: `<p>Research on home retrofits finds that efficiency upgrades rarely save as much energy as predicted. One reason is the rebound effect: when a home becomes cheaper to heat, people use some of the gain to keep warmer rather than banking the full saving. Ray Galvin's guide for policymakers argues the effect is largest among households with the greatest need for heat. So for fuel-poor households, an upgrade may show up more as warmth than as a lower bill. The national strategy also pairs home upgrades with direct bill support rather than relying on either alone.</p>`,
                    sources: [
                        { name: 'Hamilton (2016), review of Galvin, The Rebound Effect in Home Heating - Building Research & Information', url: 'https://discovery.ucl.ac.uk/1530717/1/Hamilton%20-%20BRI%20Book%20Review%20-%20v06%20Final.pdf' }
                    ]
                }
            ];
        }

        // Culture dimension council context - 2 documents: Lewisham's own cultural strategy
        // covers venue distribution and how the council targets its arts funding; the GLA's
        // Cultural Infrastructure Plan covers the London-wide policy backdrop for the
        // venue-density indicator (why the Cultural Infrastructure Map exists at all).
        if (dimensionName === 'culture') {
            return [
                {
                    title: 'We Are Lewisham — A Cultural Strategy for Lewisham 2023-2028',
                    year: '2023-2028',
                    url: 'https://lewisham.gov.uk/-/media/in-my-area/arts-and-culture/we-are-lewisham-a-cultural-strategy-for-lewisham-2023-2028.pdf',
                    summary: `<p>Lewisham's cultural strategy finds that culture is spread unevenly across the borough:</p>
                    <ul>
                        <li><strong>Where venues are</strong> - cultural and creative spaces cluster in areas such as Deptford Creekside, New Cross and Forest Hill, with fewer dedicated venues in the south.</li>
                        <li><strong>Where people go</strong> - in the strategy's survey, 89% of residents and visitors had been to parks and open spaces, 66% to outdoor events and 61% to libraries.</li>
                        <li><strong>Space to work</strong> - affordable creative workspace remains hard to secure for many artists and makers.</li>
                    </ul>
                    <p>The council's separate Arts & Culture Fund gave its largest grant, nearly two-fifths of the budget, to The Albany. For 2026-29 that fund has ended, and arts grants have moved into the council's general voluntary sector funding.</p>`
                },
                {
                    title: 'Cultural Infrastructure Plan — A Call to Action (Mayor of London)',
                    year: '2019',
                    url: 'https://www.london.gov.uk/sites/default/files/cultural_infrastructure_plan_online.pdf',
                    summary: `<p>The Mayor's Cultural Infrastructure Plan responds to what City Hall called a "worrying decline" in London's cultural spaces. Grassroots music venues and LGBT+ venues had closed in significant numbers over the previous decade, before stabilising. The plan offers:</p>
                    <ul>
                        <li><strong>Planning tools</strong> - a "toolbox" helps boroughs and developers protect cultural space, and create more of it, through planning decisions.</li>
                        <li><strong>A map of venues</strong> - the Cultural Infrastructure Map lists venues in every borough, including Lewisham, to track where they are being lost or added.</li>
                    </ul>
                    <p>The plan treats keeping venues open as a question of planning and land, not only of arts funding.</p>`
                },
                {
                    title: 'Perspectives from global culture research',
                    summary: `<p>Culture is more than what happens in official venues. Research on cultural policy separates two goals. One is getting more people through the doors of existing institutions. The other is recognising and funding the culture people already make themselves, from community choirs to informal music nights.</p>
                    <p>Both matter for health. An evidence review for the World Health Organization's European Region drew on over 3,000 studies. It found that taking part in the arts can help prevent mental and physical ill health and support recovery.</p>`,
                    sources: [
                        { name: 'Cultural Democracy vs. the Democratization of High Culture - Americans for the Arts', url: 'https://www.americansforthearts.org/by-program/reports-and-data/legislation-policy/naappd/cultural-democracy-vs-the-democratization-of-high-culture' },
                        { name: 'What is the evidence on the role of the arts in improving health and well-being? - WHO Health Evidence Network', url: 'https://www.who.int/europe/publications/i/item/9789289054553' }
                    ]
                }
            ];
        }

        // Income dimension council context - 2 local documents plus the global research card
        // (spec 3.1/3.2 cap of 3). Chosen November 2026 to cover the three questions the user
        // asked: decent pay (Inclusive Economy Lewisham targets), support into work (same
        // strategy's employment/inactivity targets; Lewisham Works), and health-related
        // worklessness (WorkWell Mayor and Cabinet report, approved 9 September 2026, which also
        // describes Connect to Work). Both read in full from the councilmeetings.lewisham.gov.uk
        // mirror. Inclusive Economy Lewisham is the council's current economic development
        // strategy (adopted December 2024, five-year targets); its first progress report (Overview and Scrutiny, 16 Dec 2025)
        // was read for currency but is not cited, to stay within the document cap.
        if (dimensionName === 'income') {
            return [{
                title: 'Inclusive Economy Lewisham - our Economic Development Strategy',
                year: '2024',
                url: 'https://councilmeetings.lewisham.gov.uk/mgConvert2PDF.aspx?ID=123110',
                summary: `<p>Lewisham's economic development strategy, adopted in December 2024, is delivered with partners such as health and education bodies through the Lewisham Strategic Partnership. It sets ten five-year measures of success, several aimed squarely at this page:</p>
                <ul>
                    <li><strong>Decent pay</strong> - raise the share of residents earning at least the London Living Wage from 85% by five percentage points. It also aims to narrow the 9.7% gap in full-time median earnings between Lewisham residents and Inner London by five points.</li>
                    <li><strong>More people in work</strong> - lift the employment rate from 75.5% by three points and cut economic inactivity from 20.8% by five points.</li>
                    <li><strong>Better jobs</strong> - its action plan proposes that partners buy from suppliers offering secure jobs paid at least the London Living Wage. Partners would also pay apprentices the same, and strengthen in-work progression and local hiring.</li>
                </ul>
                <p>Its evidence base notes that the borough's growing hospitality and recreation sectors tend to offer low-paid, insecure work.</p>`
            },
            {
                title: 'WorkWell - Expanding the health and employment integrated system in Lewisham (Mayor and Cabinet)',
                year: 'September 2026',
                url: 'https://councilmeetings.lewisham.gov.uk/documents/s152636/WorkWell%20Expanding%20the%20health%20and%20employment%20integrated%20system%20in%20Lewisham%20-%20Report.pdf',
                summary: `<p>Support for residents whose health stands between them and work runs through Lewisham Works, the council's own employment service, as part of the government's Get Britain Working programme:</p>
                <ul>
                    <li><strong>Connect to Work</strong> - since September 2025, intensive, voluntary support mostly for out-of-work residents with disabilities or health conditions. Mental ill health is the condition participants report most.</li>
                    <li><strong>WorkWell</strong> - approved in September 2026, lighter early help for 1,431 residents over three years, mainly people in work or off sick, before they fall out of work. Coaches will work alongside local health services, take referrals from GPs (including when a fit note is issued), fund occupational health and counselling, and advise employers on workplace adjustments.</li>
                </ul>
                <p>Only the first year's funding, £193,173 of up to £1.23 million, is confirmed. The service starts at Waldron Health Centre and Downham Leisure Centre, and reaches all four of the borough's health neighbourhoods only if later funding arrives.</p>`
            },
            {
                title: 'Perspectives from research on low pay and health-related worklessness',
                summary: `<p>On pay, the Low Pay Commission reviewed UK evidence up to 2020. It found little sign that the National Living Wage reduced employment overall, though some groups, such as women working part-time, may have lost out. It is now funding research into whether employers' power over local wages changes how minimum-wage rises play out.</p><p>On worklessness, ONS found that economic inactivity because of long-term sickness kept rising after 2022 even as overall inactivity fell. It passed 2.5 million people in 2023, over 400,000 more than before the pandemic. The share of working-age people reporting a long-term health condition rose from 31% in 2019 to 36% in 2023. Among those out of work through long-term sickness, over half reported depression or anxiety, mostly alongside another main health condition.</p>`,
                sources: [
                    { name: 'National Minimum Wage: Low Pay Commission Report 2025', url: 'https://www.gov.uk/government/publications/low-pay-commission-report-2025/low-pay-commission-report-2025-html' },
                    { name: 'Rising ill-health and economic inactivity because of long-term sickness, UK: 2019 to 2023 - Office for National Statistics', url: 'https://www.ons.gov.uk/employmentandlabourmarket/peoplenotinwork/economicinactivity/articles/risingillhealthandeconomicinactivitybecauseoflongtermsicknessuk/2019to2023' }
                ]
            }];
        }

        // Social cohesion dimension council context - 2 documents, both current and
        // cross-referenced across multiple independent official URLs (launch announcements,
        // committee/decision records, an official launch-event video for the Action Plan),
        // which is why they're used despite a constraint worth stating plainly: this
        // session's network egress policy blocked every attempt to directly fetch and read
        // either document's full text (gov.uk, moderngov.co.uk and every other external
        // domain returned connection-level rejections, confirmed via repeated direct and
        // proxied attempts). The specific facts below - dates, partner organisations,
        // priority/objective names - are corroborated by multiple independent search results
        // rather than a single source, but were not verified by reading the source PDFs
        // directly, so summaries are kept to what could be cross-confirmed rather than
        // written as if the full documents had been read. Two older Lewisham documents
        // specifically about volunteering (a 2012-2017 Volunteering Strategy titled "Valuing
        // Our Community", and a 2011/12 Community and Voluntary Sector Review) were also
        // found but are now well past their own end dates with no confirmed successor, so
        // are not used here - DIMENSION_PAGE_SPECIFICATION.md 3.1 requires verifying a
        // document is the latest version, and neither of those two is current policy.
        // Social cohesion council context (Nov 2026): Community Action Plan (cohesion,
        // volunteering) and the Health and Wellbeing Strategy (loneliness, moved here from
        // community); the Corporate Strategy card (trust) was dropped with the trust indicator.
        if (dimensionName === 'social_cohesion') {
            return [
                {
                    title: 'Lewisham Community Action Plan 2024 (Lewisham Strategic Partnership)',
                    year: '2024-2030',
                    url: 'https://lewisham.gov.uk/-/media/0-mayor-and-council/strategic-partnership/lewisham-community-action-plan-2024---print-file.pdf',
                    summary: `<p>The Lewisham Strategic Partnership brings together the council, the NHS, the Metropolitan Police, London Fire Brigade, Goldsmiths, Phoenix Community Housing and voluntary groups. Its Community Action Plan, launched in July 2024, was shaped by over 1,000 residents. Its six objectives, running to 2030, include:</p>
                    <ul>
                        <li><strong>Better lives</strong> - improving residents' health, wellbeing and housing.</li>
                        <li><strong>Diversity and fairness</strong> - celebrating the borough's diverse communities, while challenging inequality based on race, disability, sexuality, gender and other characteristics.</li>
                    </ul>
                    <p>Lewisham Local, the charity that supports volunteering and more than 500 community groups in the borough, is a named delivery partner.</p>`
                },
                {
                    title: 'Lewisham Health & Wellbeing Strategy — Going further with prevention',
                    year: '2025-2030',
                    url: 'https://lewisham.gov.uk/-/media/mayor-and-council/about-us/strategies/health-and-wellbeing-strategy-2025-2030.pdf',
                    summary: `<p>Lewisham's Health and Wellbeing Strategy names "promoting social connection and purpose" and "reducing isolation and loneliness" as priorities for adult social care. It also treats social participation, like housing, as something that strongly affects people's health and that poverty erodes. Community Connections Lewisham is a free social prescribing service for residents aged 18 and over, run by Age UK Lewisham and Southwark. Rather than clinical treatment, it matches isolated adults with local groups, activities and trained befriending volunteers.</p>`
                },
                {
                    title: 'Perspectives from global social cohesion research',
                    summary: `<p>Research points to two kinds of connection. Between groups, sustained, positive contact, not just living nearby, typically reduces prejudice between people from different backgrounds. This "intergroup contact theory" dates to Gordon Allport's work in the 1950s and has been confirmed across hundreds of later studies. Contact works best under conditions such as a shared goal.</p>
                    <p>For individuals, the World Health Organization's Commission on Social Connection urges countries to make social connection a public health priority. Worldwide, loneliness is linked to more than 871,000 deaths a year. Poor social connection raises the risk of dying early by around a quarter to a third.</p>`,
                    sources: [
                        { name: 'From Loneliness to Social Connection - WHO Commission on Social Connection', url: 'https://www.who.int/news/item/30-06-2025-social-connection-linked-to-improved-heath-and-reduced-risk-of-early-death' },
                        { name: 'Loneliness and Social Isolation as Risk Factors for Mortality - Holt-Lunstad et al., 2015', url: 'https://journals.sagepub.com/doi/full/10.1177/1745691614568352' },
                        { name: 'A Meta-Analytic Test of Intergroup Contact Theory - Pettigrew & Tropp, 2006', url: 'https://www.researchgate.net/publication/7046266_A_Meta-Analytic_Test_of_Intergroup_Contact_Theory' }
                    ]
                }
            ];
        }

        // Peace & justice dimension council context - 1 document: the Safer Lewisham
        // Partnership Plan is the statutory Crime and Disorder Reduction Partnership plan and
        // the policy document that owns this page's recorded-crime indicator. As with social_cohesion above, this session's network egress
        // policy blocked direct retrieval of the PDF's full text; the priorities and remit
        // summarised below are corroborated by multiple independent search results (the
        // document itself, plus council committee agenda items referencing it) rather than a
        // single source, but were not verified by reading the source PDF directly.
        if (dimensionName === 'peace_justice') {
            return [{
                title: 'Safer Lewisham Partnership Plan 2023-2024',
                year: '2023-2024',
                url: 'https://councilmeetings.lewisham.gov.uk/documents/s107714/Safer%20Lewisham%20Partnership%20Plan%202023.pdf',
                summary: `<p>The Safer Lewisham Partnership brings together the council, Metropolitan Police, London Fire Brigade, probation and health services. By law, they must audit crime, disorder and drug misuse locally, consult on the findings, and set a joint response. Its plan organises that response around a small number of priorities:</p>
                <ul>
                    <li><strong>Reducing youth violence and knife crime</strong> - continuing a public health approach to serious youth violence. This treats it as a preventable harm shaped by wider social conditions rather than purely a policing problem.</li>
                    <li><strong>Tackling violence against women and girls</strong> - a five-strand response (prevent, protect, recover, pursue, partnership) spanning early intervention, victim support, and holding perpetrators to account.</li>
                    <li><strong>Reducing sexual exploitation and drug-related harm</strong> - partnership work targeting exploitation and the disorder associated with drug misuse across the borough.</li>
                </ul>
                <p>The partnership reports quarterly, chaired by the elected Mayor, giving elected oversight of a response that spans well beyond what the police alone can address.</p>`
            },
            {
                title: 'Perspectives from global peace & justice research',
                summary: `<p>Violent crime depends partly on inequality and partly on opportunity. A study covered 39 countries over 30 years. It found that murder and robbery rates tend to be higher where the gap between rich and poor is wider, even after allowing for other causes.</p>
                    <p>Opportunity explains when and where it happens. "Routine activity theory" says a crime needs three things in the same place at the same time: someone motivated to commit it, a target, and nobody around to step in.</p>
                    <p>The World Health Organization's INSPIRE framework for preventing violence against children acts on both. Its seven strategies include strengthening families' incomes, and making the places children spend time in safer.</p>`,
                sources: [
                    { name: 'Inequality and Violent Crime - Fajnzylber, Lederman and Loayza, Journal of Law and Economics (2002)', url: 'https://doi.org/10.1086/338347' },
                    { name: 'Routine Activity Theory - overview', url: 'https://www.ebsco.com/research-starters/law/routine-activity-theory' },
                    { name: 'INSPIRE: Seven Strategies for Ending Violence Against Children - WHO/PAHO', url: 'https://www.paho.org/en/topics/violence-against-children/inspire-seven-strategies-ending-violence-against-children' }
                ]
            }];
        }

        // Generic fallback
        return null;
    }

    // Function to get concrete, resident-actionable ways to get involved for each dimension,
    // each paired with a real (verified, sourced) case study for inspiration - never an
    // invented/generic scenario. Returns null for dimensions without a genuine, checkable
    // example yet - an empty/fabricated entry is worse than no section at all.
    function getWaysToGetInvolved(dimensionName) {
        // Local ecological dimensions (November 2026)
        if (dimensionName === 'water_provisioning') {
            return [
                {
                    action: 'Help restore the Ravensbourne in Ladywell Fields',
                    text: `Thames21's restoration of the Ravensbourne in Ladywell Fields, naturalising its banks and waterside planting, involves local people through volunteer days for practical river work, training and citizen-science monitoring.`,
                    url: 'https://www.thames21.org.uk/improving-rivers/restoring-the-river-ravensbourne-in-ladywell-fields/'
                },
                {
                    action: 'Join the 3 Rivers Clean Up on the Ravensbourne',
                    text: `A yearly three-week volunteer campaign clearing rubbish and invasive plants from the Ravensbourne, which runs through Ladywell Fields, and the Pool and Quaggy. Dates are on its website.`,
                    url: 'https://3riverscleanup.co.uk/'
                },
                {
                    action: 'Join Quaggy Waterways Action Group',
                    text: `A long-running South East London volunteer group that looks after the River Quaggy, which joins the Ravensbourne in Lewisham. It runs clean-ups and campaigns for a more natural river.`,
                    url: 'https://qwag.org.uk/about-us/join-qwag/'
                },
                {
                    action: 'Help look after Lewisham\'s riverbanks',
                    text: `Rivers & People runs free volunteer sessions on Lewisham's rivers, including pulling up Himalayan balsam. No experience is needed, but the work is physical. Fill in a form to join.`,
                    url: 'https://riversandpeople.com/how-to-get-involved/river-volunteering/'
                },
                {
                    action: 'Join the Ladywell Fields User Group',
                    text: `Local residents who volunteer to care for and improve Ladywell Fields, from planting woodland and sowing wildflowers to watering young trees, with sessions posted on the group's website.`,
                    url: 'https://ladywellfields.blogspot.com/'
                }
            ];
        }

        if (dimensionName === 'carbon_sequestration') {
            return [
                {
                    action: 'Get a street tree planted',
                    text: `Street Trees for Living, a Lewisham charity, helps residents request a street tree, asking a contribution towards costs (funded in some priority areas), then surveys the site and consults neighbours.`,
                    url: 'https://streettreesforliving.org/residents'
                }
            ];
        }

        if (dimensionName === 'biodiversity_support') {
            return [
                {
                    action: "Join a Nature's Gym work day",
                    text: `Free conservation sessions in Lewisham's parks and nature reserves, led by council and Glendale officers, with jobs for every ability. No experience needed; newcomers start with taster sessions.`,
                    url: 'https://natureconservationlewisham.co.uk/how-to/natures-gym-2/'
                },
                {
                    action: 'Help look after Lewisham\'s riverbanks',
                    text: `Rivers & People runs free volunteer sessions on Lewisham's rivers, including pulling up Himalayan balsam. No experience is needed, but the work is physical. Fill in a form to join.`,
                    url: 'https://riversandpeople.com/how-to-get-involved/river-volunteering/'
                },
                {
                    action: 'Join the Ladywell Fields User Group',
                    text: `Local residents who volunteer to care for and improve Ladywell Fields, from planting woodland and sowing wildflowers to watering young trees, with sessions posted on the group's website.`,
                    url: 'https://ladywellfields.blogspot.com/'
                }
            ];
        }

        if (dimensionName === 'energy_harvesting') {
            return [
                {
                    action: 'Back South East London Community Energy',
                    text: `A community energy co-operative covering Lewisham that puts solar panels on schools and community buildings, funded through local share offers, and gives households advice on saving energy.`,
                    url: 'https://selce.org.uk/'
                }
            ];
        }

        if (dimensionName === 'air_quality_regulation') {
            return [
                {
                    action: "Join Mums for Lungs' Lewisham group",
                    text: `Volunteers campaigning for cleaner air in Lewisham, pressing the council and raising awareness locally, especially of the harm from wood burning. Get in touch through its website to join.`,
                    url: 'https://www.mumsforlungs.org/local-groups'
                },
                {
                    action: 'Sign up for Lewisham\'s air pollution alerts',
                    text: `Lewisham's air quality service sends free SMS or email alerts when pollution is forecast moderate, high or very high, so people with asthma or lung conditions can plan ahead.`,
                    url: 'https://airquality.lewisham.gov.uk/'
                }
            ];
        }

        if (dimensionName === 'erosion_protection') {
            return [
                {
                    action: 'Help look after Lewisham\'s riverbanks',
                    text: `Rivers & People runs free volunteer sessions on Lewisham's rivers, including pulling up Himalayan balsam. No experience is needed, but the work is physical. Fill in a form to join.`,
                    url: 'https://riversandpeople.com/how-to-get-involved/river-volunteering/'
                },
                {
                    action: 'Help restore the Ravensbourne in Ladywell Fields',
                    text: `Thames21's restoration of the Ravensbourne in Ladywell Fields, naturalising its banks and waterside planting, involves local people through volunteer days for practical river work, training and citizen-science monitoring.`,
                    url: 'https://www.thames21.org.uk/improving-rivers/restoring-the-river-ravensbourne-in-ladywell-fields/'
                },
                {
                    action: 'Join the 3 Rivers Clean Up on the Ravensbourne',
                    text: `A yearly three-week volunteer campaign clearing rubbish and invasive plants from the Ravensbourne, which runs through Ladywell Fields, and the Pool and Quaggy. Dates are on its website.`,
                    url: 'https://3riverscleanup.co.uk/'
                }
            ];
        }

        if (dimensionName === 'temperature_regulation') {
            return [
                {
                    action: 'Plant a street tree for shade',
                    text: `Street Trees for Living helps Lewisham residents request a tree for their street, for shade on hot days; residents contribute towards costs, which are funded in some priority areas.`,
                    url: 'https://streettreesforliving.org/residents'
                }
            ];
        }

        if (dimensionName === 'wellbeing') {
            return [
                {
                    action: 'Join the Ladywell Fields User Group',
                    text: `Local residents who volunteer to care for and improve Ladywell Fields, from planting woodland and sowing wildflowers to watering young trees, with sessions posted on the group's website.`,
                    url: 'https://ladywellfields.blogspot.com/'
                }
            ];
        }

        if (dimensionName === 'health') {
            return [
                {
                    action: 'Show up (or volunteer) at Hilly Fields parkrun',
                    text: `Free timed 5km every Saturday 9am in Hilly Fields, near Ladywell station. Part of the UK-wide parkrun model linked to better fitness and less loneliness.`,
                    url: 'https://www.parkrun.org.uk/hillyfields/'
                },
                {
                    action: 'Train as a Lewisham Health Equity and Wellbeing Champion',
                    text: `Train to spot health needs in your community and connect neighbours to NHS checks. North Lewisham's version reached 678 residents and won a national award in 2025.`,
                    url: 'https://www.selondonics.org/lewisham-het-wins-hsj-award-2025/'
                },
                {
                    action: 'Start (or join) a Men\'s Shed',
                    text: `A volunteer-run workshop space giving people, often older residents living alone, a reason to leave the house. Over 1,000 exist UK-wide - none yet in Ladywell.`,
                    url: 'https://menssheds.org.uk/find-a-shed/'
                },
                {
                    action: 'Join the London Renters Union - Lewisham branch',
                    text: `A tenants' union branch helping members fight unsafe conditions and rent hikes together. Local pressure from members forced Lewisham Council to act on unsafe conditions at Eros House in 2020.`,
                    url: 'https://londonrentersunion.org/tag/lewisham/'
                },
                {
                    action: 'Volunteer at a Lewisham Warm Welcome space',
                    text: `Help host a free winter warm space - hot drinks, food, company - for residents facing cold homes and rising bills. Runs across Lewisham each winter.`,
                    url: 'https://www.lewishamlocal.com/lewisham-warm-welcomes/'
                }
            ];
        }

        if (dimensionName === 'housing') {
            return [
                {
                    action: "Join RUSS, Ladywell's community land trust",
                    text: `A 1,000+ member community land trust based at Church Grove, Ladywell - its Community Hub opened in 2019, followed by 36 self-built affordable homes completed in 2024. Open member meetings welcome newcomers.`,
                    url: 'https://www.theruss.org/about/'
                },
                {
                    action: 'Volunteer with the 999 Club',
                    text: `South East London's year-round homelessness charity - its Gateway day centre and Bridge evening crisis service (run with NHS mental health support) help people off the street and into support. At least one former guest has gone on to sit on its Client Committee as a volunteer.`,
                    url: 'https://999club.org/join-the-999-club-community/'
                },
                {
                    action: 'Report an unlicensed rented home',
                    text: `Since July 2024 nearly all privately rented homes in Lewisham need a council licence, covering around 20,000 properties. Report a suspected unlicensed one by phone or email and the council must investigate.`,
                    url: 'https://lewisham.gov.uk/selectivelicensing'
                },
                {
                    action: 'Join the London Renters Union - Lewisham branch',
                    text: `A tenants' union branch helping members fight unsafe conditions and rent hikes together. Local pressure from members forced Lewisham Council to act on unsafe conditions at Eros House in 2020.`,
                    url: 'https://londonrentersunion.org/tag/lewisham/'
                }
            ];
        }

        if (dimensionName === 'food') {
            return [
                {
                    action: 'Volunteer at Lewisham Foodbank',
                    text: `Part of the Trussell Trust network, running welcome, warehouse, van and admin roles from its Bromley Road warehouse. Apply online - minimum age 16, references and induction required.`,
                    url: 'https://lewisham.foodbank.org.uk/volunteering/'
                },
                {
                    action: "Dig in at Grow Lewisham's community growing site",
                    text: `A permaculture growing space on the Oldstead Road allotments, open to volunteers every Sunday 1-4pm, March to October - the food grown goes directly to local food banks.`,
                    url: 'https://www.growlewisham.com/the-plot'
                },
                {
                    action: 'Join Evelyn Community Store in Deptford',
                    text: `A volunteer-run social supermarket in Deptford, one of eight now across Lewisham, where members pay £3.50 for a mix of groceries. Join by collecting a paper form on-site, Tuesdays 2-4:30pm.`,
                    url: 'https://www.goodfoodlewisham.org/post/lewisham-s-growing-community-store-movement'
                }
            ];
        }

        if (dimensionName === 'water') {
            return [
                {
                    action: 'Check if you can get a cheaper water bill',
                    text: `If your water bill takes more than 5% of your household's net income, Thames Water's WaterHelp scheme may cut it. Apply online or by phone.`,
                    url: 'https://www.thameswater.co.uk/help/account-and-billing/financial-support/waterhelp'
                },
                {
                    action: 'Report a leak in the street',
                    text: `Thames Water repairs the public pipes under roads and pavements. Report any you see leaking on its website, which also explains who fixes leaks at home.`,
                    url: 'https://www.thameswater.co.uk/help/emergencies/leaks'
                },
                {
                    action: 'Get free help with a water complaint',
                    text: `If Thames Water doesn't resolve a problem with your bill, supply or sewers, the independent Consumer Council for Water can review it for free, once you've complained to the company.`,
                    url: 'https://www.ccw.org.uk/make-a-complaint/'
                }
            ];
        }

        if (dimensionName === 'mobility') {
            return [
                {
                    action: 'Ride or volunteer with Lewisham Cyclists',
                    text: `700+ members strong, this London Cycling Campaign group runs family-friendly rides, a Cycle Buddy scheme pairing new and experienced riders, and donation-based bike maintenance sessions across the borough.`,
                    url: 'https://lewishamcyclists.org.uk/'
                },
                {
                    action: "Join Living Streets' Lewisham Local Group",
                    text: `The local branch of the national walking charity, campaigning for better pedestrian conditions and organising Car Free Day activity in the borough. Meets bi-monthly; new members are welcome.`,
                    url: 'https://www.livingstreets.org.uk/get-involved/local-groups/lewisham-local-group/'
                },
                {
                    action: 'Apply to close your street for a Play Street',
                    text: `Lewisham Council lets residents apply, with six weeks' notice, to close their street to through-traffic so children can play outside - reclaiming space for active, car-free use.`,
                    url: 'https://lewisham.gov.uk/myservices/roads-and-transport/closing-a-road-for-a-play-street-event'
                }
            ];
        }

        if (dimensionName === 'equality') {
            return [
                {
                    action: 'Find a Living Wage employer',
                    text: `Search the Living Wage Foundation's map of accredited employers by region and industry to find London employers committed to paying at least the real Living Wage.`,
                    url: 'https://www.livingwage.org.uk/accredited-living-wage-employers'
                },
                {
                    action: 'Join Lewisham and Greenwich Citizens',
                    text: `An alliance of local schools, faith groups and charities that won Lewisham's place among the first Living Wage accredited councils. Members choose its campaigns; organisations can join.`,
                    url: 'https://www.citizensuk.org/chapters/south-london/lewisham/'
                },
                {
                    action: 'Get support from Lewisham Works',
                    text: `The council's own employment service offers free support to residents looking for work, including Connect to Work for people with disabilities or health conditions.`,
                    url: 'https://lewisham.gov.uk/myservices/employment-support-and-careers-advice/lewisham-works'
                }
            ];
        }

        if (dimensionName === 'political_voice') {
            return [
                {
                    action: 'Join the Ladywell Society',
                    text: `A community group running since 1984, holding regular meetings on local issues - in 2025 it formally objected to the council's proposed loading-bay changes on Ladywell Road, an example of resident voice shaping a decision.`,
                    url: 'https://ladywell-live.org/about-ladywell-society/'
                },
                {
                    action: 'Submit or back a council petition',
                    text: `Any resident, worker or student in the borough can start or sign a paper or e-petition; the council must acknowledge it within 10 working days, and a large one can trigger a full debate.`,
                    url: 'https://lewisham.gov.uk/mayorandcouncil/influence/submit-or-view-a-petition'
                },
                {
                    action: 'Question a council scrutiny meeting',
                    text: `Lewisham's Overview and Scrutiny Committee holds public meetings where residents can suggest an issue to scrutinise or ask a question directly - agendas and papers are published online in advance.`,
                    url: 'https://lewisham.gov.uk/mayorandcouncil/overview-scrutiny/about-overview-and-scrutiny'
                },
                {
                    action: 'Stand to become a local councillor',
                    text: `Most British, Irish and eligible Commonwealth or EU citizens aged 18 or over can stand if registered to vote in Lewisham or living or working there for a year; council staff can't.`,
                    url: 'https://www.lewisham.gov.uk/mayorandcouncil/wards/how-to-become-a-councillor'
                }
            ];
        }

        if (dimensionName === 'education') {
            return [
                {
                    action: 'Become a Learning Partners reading volunteer',
                    text: `Lewisham Council's own scheme trains adult volunteers, about an hour a week, as reading and numeracy partners for local children - run out of its Hither Green office.`,
                    url: 'https://lewisham.gov.uk/organizations/learning-partners'
                },
                {
                    action: 'Become a school governor',
                    text: `Lewisham Council works with the charity Governors for Schools to match residents with local school governing boards, which set each school's direction and hold its leaders to account.`,
                    url: 'https://governorsforschools.org.uk/'
                },
                {
                    action: 'Tutor with Action Tutoring',
                    text: `A national charity giving free one-to-one English and maths tutoring to disadvantaged pupils, with volunteer tutors working in schools across South East London.`,
                    url: 'https://actiontutoring.org.uk/get-involved/volunteer/'
                }
            ];
        }

        if (dimensionName === 'connectivity') {
            return [
                {
                    action: 'Volunteer or drop in with Catbytes',
                    text: `A Lewisham charity running 18 free weekly digital drop-ins across the borough - nearest to Ladywell at Crofton Park Library on Tuesdays - plus a device-loan scheme and volunteer roles.`,
                    url: 'https://catbytes.community/'
                },
                {
                    action: 'Become an AbilityNet tech volunteer',
                    text: `A national charity with 450+ volunteers giving free one-to-one tech support, remote or via home visits, to older and disabled people who are digitally excluded - no confirmed Ladywell-specific group yet.`,
                    url: 'https://abilitynet.org.uk/free-tech-support-and-info/join-our-volunteers'
                }
            ];
        }

        if (dimensionName === 'energy') {
            return [
                {
                    action: 'Train as a SELCE volunteer energy advisor',
                    text: `South East London Community Energy, founded by Lewisham and Greenwich residents, trains volunteers one day a week toward a national energy qualification, giving free advice to fuel-poor households at local "energy cafe" drop-ins.`,
                    url: 'https://selce.org.uk/about-us/jobsvolunteering/'
                },
                {
                    action: 'Apply for the Warm Homes: Local Grant',
                    text: `A government grant, delivered locally via the GLA, offering up to £15,000 for insulation and glazing and another £15,000 for low-carbon heating in low-income, poorly insulated Lewisham homes.`,
                    url: 'https://www.gov.uk/apply-warm-homes-local-grant'
                }
            ];
        }

        if (dimensionName === 'culture') {
            return [
                {
                    action: 'Volunteer with Meet Me at the Albany',
                    text: `A weekly arts club for over-65s, run jointly by The Albany and Entelechy Arts in Deptford - volunteers support singing, painting, crafts and phone-support shifts, and can earn free event tickets.`,
                    url: 'https://www.thealbany.org.uk/jobs/volunteer-with-us/'
                },
                {
                    action: 'Volunteer at Irie! Dance Theatre',
                    text: `Britain's leading African and Caribbean dance-fusion theatre, based at the council-owned Moonshot Centre in New Cross since 2007 - volunteers support performances, workshops and school visits, no experience required.`,
                    url: 'https://www.iriedancetheatre.org/volunteer-with-us'
                },
                {
                    action: "Visit Deptford Foundry's Open Studios weekend",
                    text: `An annual free open-studio weekend in the Deptford/New Cross Creative Enterprise Zone, where 85 resident artists open their doors to the public to meet artists and buy work directly.`,
                    url: 'https://www.secondfloor.co.uk/open-studios'
                },
                {
                    action: "Join Heart n Soul's Taking Part sessions",
                    text: `Creative sessions - Tai Chi, arts, "Speaking Up" chats - run by and for people with learning disabilities and autistic people at The Albany, £5 a day.`,
                    url: 'https://www.heartnsoul.co.uk/taking-part-events'
                }
            ];
        }

        if (dimensionName === 'income') {
            return [
                {
                    action: 'Volunteer as a Citizens Advice Lewisham adviser',
                    text: `Free, confidential advice on debt, benefits, housing and employment from the Leemore Centre in central Lewisham. Volunteer advisers and telephone assessors get full training.`,
                    url: 'https://citizensadvicelewisham.org.uk/volunteer-with-us/'
                },
                {
                    action: 'Join Lewisham Plus Credit Union',
                    text: `A not-for-profit financial co-operative founded in 1992, now serving 13,000+ members across Lewisham and Bromley - an ethical, member-owned alternative to high-cost credit, with branches including Lewisham and Catford.`,
                    url: 'https://pluscu.co.uk/'
                },
                {
                    action: 'Become a Grandmentors volunteer mentor',
                    text: `Adults aged 50+ are matched with young people leaving the care system for weekly mentoring over at least a year, tackling the employment and skills gaps behind local poverty.`,
                    url: 'https://volunteeringmatters.org.uk/opportunity/grandmentors-volunteer-lewisham/'
                },
                {
                    action: 'Push your employer to become Living Wage accredited',
                    text: `Accredited employers pay at least the London Living Wage. Lewisham's count grew from around 40 in 2021 to over 120 in 2025, lifting pay for an estimated 7,600 employees.`,
                    url: 'https://www.livingwage.org.uk/accreditation'
                }
            ];
        }

        if (dimensionName === 'social_cohesion') {
            return [
                {
                    action: 'Befriend a resettled refugee family',
                    text: `Volunteers give about two hours a week helping refugee families resettled in Lewisham, a Borough of Sanctuary, with English practice and local life.`,
                    url: 'https://www.lewishamrefugeewelcome.org/'
                },
                {
                    action: 'Walk the Lewisham Interfaith Walk for Peace',
                    text: `An annual multi-faith walk, first organised in 2015 by local faith leaders, Lewisham Council and Lewisham Police, visiting the borough's places of worship. Open to all.`,
                    url: 'https://www.lewishaminterfaithforum.org.uk/'
                },
                {
                    action: 'Volunteer with Community Connections Lewisham',
                    text: `Age UK Lewisham and Southwark's free social prescribing service, matching isolated residents with local groups, activities and trained volunteers. Its volunteer roles are listed on its website.`,
                    url: 'https://communityconnectionslewisham.org/volunteer/'
                }
            ];
        }

        if (dimensionName === 'peace_justice') {
            return [
                {
                    action: "Volunteer with Power the Fight's My Lewisham project",
                    text: `A community-led violence-prevention consortium, funded by London's Violence Reduction Unit, working across Pepys Estate, Turnham/Honor Oak and New Cross - a public-health approach to youth violence rather than policing alone.`,
                    url: 'https://www.powerthefight.org.uk/my-lewisham/'
                },
                {
                    action: "Support Refuge's Athena service in Lewisham",
                    text: `Refuge's Lewisham service for survivors of gender-based abuse of all genders offers refuge accommodation, advocates and outreach support - residents can register interest in volunteering by contacting the service directly.`,
                    url: 'https://refuge.org.uk/i-need-help-now/the-athena-gender-based-abuse-service-in-lewisham/'
                },
                {
                    action: 'Attend the Lewisham Safer Neighbourhood Board',
                    text: `An independent resident forum meeting quarterly at Lewisham Town Hall, where locals question the police, council and partners directly on crime and policing priorities across the borough.`,
                    url: 'https://snblewisham.org.uk/'
                },
                {
                    action: 'Register interest in a Youth Offender Panel',
                    text: `Lewisham's "Good"-rated Youth Justice Service uses volunteer panel members to meet young people who've offended and their victims, agreeing a reparative contract together - recruitment is paused but the council is taking names for its next intake.`,
                    url: 'https://lewisham.gov.uk/inmyarea/publicsafety/reducing-violence/our-public-health-approach-to-reducing-violence---how-you-can-get-involved/get-paid-or-voluntary-work-with-young-offenders'
                }
            ];
        }

        return null;
    }

    let html = `
        <div class="ring-label ${ring}">${ringLabel}</div>
        <h2 class="detail-dimension-name">${formatDimensionName(dimension.dimension)}</h2>
        <div class="detail-status-pill" style="background:${pillBg}; color:${pillText}">${statusLabel}</div>
        <p class="plain-english">${plainEnglishText}</p>
        <div class="section-divider"></div>
    `;

    // Render a chart and source for each indicator group
    const groupKeys = Object.keys(indicatorGroups);
    groupKeys.forEach((baseName, groupIndex) => {
        const indicators = indicatorGroups[baseName];
        const firstIndicator = indicators[0];

        // Show snapshot values for all indicators in this group, unless the group is
        // listed here - then show just one sub-type's headline figure (whichever carries
        // the more meaningful story), whatever position this group happens to render in.
        // The trend chart below still plots every sub-type regardless of this filter.
        const singleHeadlineFilter = {
            'Healthy life expectancy at birth': 'Male',
            '% of children with obesity': 'Year 6',
            '% non-decent homes': 'Private rented',
            'Employment rate gap, percentage points': 'Disabled',
            'Annual average air pollution, micrograms per cubic metre': 'Nitrogen dioxide'
        };
        const indicatorsToShow = (indicators.length > 1 && singleHeadlineFilter[baseName])
            ? indicators.filter(ind => ind.indicator.includes(singleHeadlineFilter[baseName]))
            // A rating in words is bolded in the text instead of headlined beside a folded-in figure
            : indicators.filter(ind => typeof ind.snapshot.value === 'number'
                || !indicators.some(other => foldedInto[other.indicator] === ind.indicator));

        // A second source for text that folds a related measure into this indicator
        const extraSource = baseName === '% of customers with a discounted water bill'
            ? ' · <a href="https://www.ccw.org.uk/publication/analysis-of-water-poverty/" target="_blank">Consumer Council for Water / University of York - Analysis of water poverty (2024/25)</a>'
            : baseName === '% of Great Britain\'s electricity from clean sources'
            ? ' · <a href="https://www.gov.uk/government/statistics/energy-trends-section-6-renewables" target="_blank">DESNZ - Energy Trends: UK renewables</a> · <a href="https://www.theccc.org.uk/publication/progress-in-reducing-emissions-2026-report-to-parliament/" target="_blank">Climate Change Committee - Progress in reducing emissions, 2026</a> · <a href="https://www.gov.uk/government/statistics/regional-renewable-statistics" target="_blank">DESNZ - Regional Renewable Statistics</a>'
            : baseName === 'Water used per household (litres a day)'
            ? ` · <a href="https://www.gov.uk/government/publications/water-stressed-areas-2021-classification" target="_blank">Environment Agency / Defra - Water stressed areas: 2021 classification</a> · <a href="https://www.thameswater.co.uk/news/2026/nov/100-days-of-drought" target="_blank">Thames Water - 100 days of drought (2026)</a>`
            : indicators.filter(ind => foldedInto[ind.indicator] === baseName)
                .map(ind => ` · <a href="${ind.source.url}" target="_blank">${sourceLabel(ind.source.name)}</a>`).join('');

        const chartPerHeadline = indicatorsToShow.length > 1 && indicatorsToShow.every(ind => ind.breakdown);
        indicatorsToShow.forEach((ind, idx) => {
            const formattedValue = typeof ind.snapshot.value === 'number'
                ? ind.snapshot.value.toLocaleString('en-GB')
                : ind.snapshot.value;
            const value = ind.snapshot.value !== null
                ? `${formattedValue}${ind.snapshot.unit ? (ind.snapshot.unit.startsWith('%') ? '' : ' ') + ind.snapshot.unit : ''}`
                : 'No data';
            const fullLabel = indicatorsToShow.length > 1 && ind.indicator !== baseName && !foldedInto[ind.indicator]
                ? ind.indicator.replace(baseName, '').trim().replace(/^\(|\)$/g, '')  // Extract gender/type suffix
                : ind.indicator;
            const label = labelBesideValue(fullLabel, ind.snapshot.unit);

            html += `
                <div class="value-readout"${chartPerHeadline && idx > 0 ? ' style="margin-top: 2.5rem;"' : ''}>
                    <div class="big-value">${value}</div>
                    <div class="indicator-meta">${label} · ${ind.snapshot.year || 'recent'}</div>
                </div>
            `;
            // Two measures in one section, each with its own stacked chart: keep each chart
            // directly under its own headline value
            if (chartPerHeadline) html += renderBreakdownChart(ind);
        });

        // Render trend chart for this group (no divider before chart). The EHVI indicator has
        // no trend yet (first release, nothing to compare against) - a choropleth of Ladywell's
        // 7 LSOAs is more useful there, filled in asynchronously after this HTML is injected
        // (renderHeatVulnerabilityMap, called below after container.innerHTML is set).
        if (baseName === 'Neighbourhoods in the most heat-vulnerable fifth of England') {
            html += '<div class="detail-section"><div id="heat-vulnerability-map"></div></div>';
        } else if (baseName === '% of land identified for nature recovery (London Local Nature Recovery Strategy)') {
            html += '<div class="detail-section"><div id="nature-recovery-map"></div></div>';
        } else {
            html += renderTrendChart(indicators, firstIndicator);
            if (firstIndicator.breakdown && !chartPerHeadline) html += renderBreakdownChart(firstIndicator);
            if (AREA_MAPS[baseName]) html += `<div class="detail-section"><div class="area-map" data-indicator="${baseName}"></div></div>`;
        }

        // Add source line for this group. Licences require credits for the map data: the full
        // statements are on credits.html, so each map only needs a link to it.
        const hasMap = AREA_MAPS[baseName]
            || baseName === 'Neighbourhoods in the most heat-vulnerable fifth of England'
            || baseName === '% of land identified for nature recovery (London Local Nature Recovery Strategy)';
        const geoLabel = [...new Set([firstIndicator, ...indicators.filter(ind => foldedInto[ind.indicator] === baseName)]
            .map(ind => geographyLabel(ind.geography_of_data)).filter(Boolean))].join('; ');
        html += `
            <div class="source-line">
                ${extraSource ? 'Sources' : 'Source'}: <a href="${firstIndicator.source.url}" target="_blank">${sourceLabel(firstIndicator.source.name)}</a>${extraSource}${geoLabel ? ` · <span class="geography-label" title="Resolution of the underlying data - see What this measures below">${geoLabel}</span>` : ''} · last updated ${firstIndicator.source.accessed || 'recently'}${hasMap ? ' · <a href="credits.html">Map credits</a>' : ''}
            </div>
        `;

        // Add "What this measures" section for this group
        const whatThisMeasures = getWhatThisMeasures(baseName, firstIndicator, indicators);
        if (whatThisMeasures) {
            html += `
                <div class="detail-section">
                    <h3>What this measures</h3>
                    ${whatThisMeasures.trim().startsWith('<') ? whatThisMeasures : `<p>${whatThisMeasures}</p>`}
                </div>
            `;
        }

        // Add "Why this is happening" section for this group, where available - followed
        // immediately by this indicator's own council context and the national/global
        // research fallback, so the narrative reads what -> why -> what's being done ->
        // wider evidence, instead of council context being stranded at the dimension's end.
        const whyThisIsHappening = getWhyThisIsHappening(baseName);
        if (whyThisIsHappening) {
            html += `
                <div class="detail-section why-section">
                    <h3>Why this is happening</h3>
                    ${whyThisIsHappening.localParagraphs.map(p => p.trim().startsWith('<') ? p : `<p>${p}</p>`).join('')}
                    <div class="source-line">${whyThisIsHappening.localSources.length > 1 ? 'Sources' : 'Source'}: ${whyThisIsHappening.localSources.map(s => `<a href="${s.url}" target="_blank">${s.name}</a>`).join(' · ')}</div>
                </div>
            `;

            const inlineCouncilContexts = getCouncilContext(dimension.dimension);
            if (inlineCouncilContexts && inlineCouncilContexts.length > 0) {
                html += '<div class="section-divider"></div>';
                html += '<h3 class="council-context-heading">Local & Broader Context</h3>';
                inlineCouncilContexts.forEach(ctx => {
                    const sourceLine = ctx.sources
                        ? `<div class="source-line">${ctx.sources.length > 1 ? 'Sources' : 'Source'}: ${ctx.sources.map(s => `<a href="${s.url}" target="_blank">${s.name}</a>`).join(' · ')}</div>`
                        : (ctx.url ? `<div class="source-line">Source: <a href="${ctx.url}" target="_blank">${ctx.title}</a></div>` : '');
                    html += `
                        <div class="council-context">
                            <h4>${ctx.title}</h4>
                            ${ctx.year ? `<div class="council-date">${ctx.year}</div>` : ''}
                            <div class="council-summary">${ctx.summary}</div>
                            ${sourceLine}
                        </div>
                    `;
                });
            }

            const nc = whyThisIsHappening.nationalCard;
            if (nc) {
                html += `
                    <div class="council-context">
                        <h4>${nc.title}</h4>
                        ${nc.year ? `<div class="council-date">${nc.year}</div>` : ''}
                        <div class="council-summary">${nc.summary}</div>
                        <div class="source-line">Sources: ${nc.sources.map(s => `<a href="${s.url}" target="_blank">${s.name}</a>`).join(' · ')}</div>
                    </div>
                `;
            }
        }

        // Add divider after each group except the last
        if (groupIndex < groupKeys.length - 1) {
            html += '<div class="section-divider"></div>';
        }
    });

    // Add council/government context section(s) for the entire dimension - up to 3 documents
    // when the dimension's indicators span genuinely distinct policy areas (see 3.2 in spec).
    // Health is excluded here because its context is rendered inline under the specific
    // indicator it explains (see getWhyThisIsHappening above) rather than dimension-wide.
    // Connectivity briefly had a "why this is happening" entry too (LOTI framework addition,
    // October 2026) but that content was folded into "what this measures" instead - so
    // connectivity's council-context cards (e.g. the Digital Inclusion Service card) need the
    // normal dimension-wide renderer below, not this inline-only path.
    const inlineRenderedDimensions = ['health'];
    const councilContexts = inlineRenderedDimensions.includes(dimension.dimension) ? [] : getCouncilContext(dimension.dimension);
    if (councilContexts && councilContexts.length > 0) {
        html += '<div class="section-divider"></div>';
        html += '<h3 class="council-context-heading">Local & Broader Context</h3>';
        councilContexts.forEach(ctx => {
            const sourceLine = ctx.sources
                ? `<div class="source-line">${ctx.sources.length > 1 ? 'Sources' : 'Source'}: ${ctx.sources.map(s => `<a href="${s.url}" target="_blank">${s.name}</a>`).join(' · ')}</div>`
                : (ctx.url ? `<div class="source-line">Source: <a href="${ctx.url}" target="_blank">${ctx.title}</a></div>` : '');
            html += `
                <div class="council-context">
                    <h4>${ctx.title}</h4>
                    ${ctx.year ? `<div class="council-date">${ctx.year}</div>` : ''}
                    <div class="council-summary">${ctx.summary}</div>
                    ${sourceLine}
                </div>
            `;
        });
    }

    // Add "How might we" section for the entire dimension: real, sourced ideas ordinary
    // residents can act on, plus a CTA for residents to contribute their own - submitted
    // ideas would join these same cards in the scroller, not a separate list.
    const waysToGetInvolved = getWaysToGetInvolved(dimension.dimension);
    if (waysToGetInvolved && waysToGetInvolved.length > 0) {
        html += '<div class="section-divider"></div>';
        html += `
            <div class="hmw-prompt">
                <h3 class="hmw-eyebrow">Get Involved</h3>
            </div>
        `;

        html += `
            <div class="involve-scroll">
                ${waysToGetInvolved.map(w => `
                    <a class="involve-card" href="${w.url}" target="_blank">
                        <h4>${w.action}</h4>
                        <p>${w.text}</p>
                    </a>
                `).join('')}
            </div>
        `;

        // Hidden for now: html += '<button class="add-take-btn">Share your ideas</button>';
    }

    container.innerHTML = html;
    attachMarkTooltips(container);
    if (document.getElementById('heat-vulnerability-map')) {
        renderHeatVulnerabilityMap();
    }
    if (document.getElementById('nature-recovery-map')) {
        renderNatureRecoveryMap();
    }
    container.querySelectorAll('.area-map').forEach(el => renderAreaMap(el));
}

// Data: data/pipeline/build_nature_recovery_map.py. APIB = Areas of Particular Importance for
// Biodiversity; ACB = Areas that Could Become of particular importance.
const NATURE_MAP_KINDS = {
    important: { fill: '#17692C', stroke: '#FFFFFF', label: 'Already important for nature', official: 'Areas of Particular Importance for Biodiversity (APIBs)' },
    could: { fill: '#E07B1A', stroke: '#7A3E05', label: 'Could become important for nature', official: 'Areas that Could Become of Particular Importance (ACBs)' }
};

// What the strategy suggests for each habitat and why. Condensed from its Statement of Biodiversity
// Priorities: "Relevant measures", "Wider benefits" and "Key species" under each priority.
const NATURE_HABITATS = {
    'Floodplain': { label: 'Riverside wetland', action: 'restore wetland by the river, with ponds and rain gardens.', benefit: 'lower flood risk, and help for butterflies and wetland flowers.' },
    'Lowland Meadow': { label: 'Wildflower meadow', action: 'sow wildflowers, and clear the grass away after cutting.', benefit: 'stored carbon, better health and wellbeing, and help for butterflies.' },
    'Parks and Open Spaces': { label: 'Wilder parkland', action: 'add trees, hedges, ponds and meadow.', benefit: 'relief from heat, better health and wellbeing, and help for hedgehogs, bats and sparrows.' },
    'Ponds and Lakes': { label: 'Ponds', action: 'create new ponds and restore old ones.', benefit: 'relief from heat, lower flood risk, and help for toads and newts.' },
    'Rivers and Streams': { label: 'Natural river', action: 'take out artificial banks and barriers, and bring back natural bends.', benefit: 'lower flood risk, cleaner water, and help for kingfishers and eels.' },
    'Scrub': { label: 'Scrub', action: 'let shrubs and small trees grow, without turning into woodland.', benefit: 'stored carbon, access to nature, and help for hedgehogs and thrushes.' },
    'Urban Mosaic Habitat': { label: 'Mixed urban habitat', action: 'mix trees, shrubs and hedges with bare ground for nesting bees.', benefit: 'an area better able to cope with climate change, with access to nature.' },
    'Woodland': { label: 'Woodland', action: 'thin crowded trees, open up glades and plant new trees.', benefit: 'relief from heat, stored carbon, and help for bats and butterflies.' }
};

async function renderNatureRecoveryMap() {
    const container = document.getElementById('nature-recovery-map');
    if (!container) return;
    try {
        const response = await fetch('data/ladywell_nature_recovery_map.json?v=' + Date.now());
        const data = await response.json();

        // Land outside the ward is faded and has no tooltip; the ward outline sits above it.
        const outside = data.areas.filter(a => !a.inside).map(a =>
            `<path d="${a.path}" fill="${NATURE_MAP_KINDS[a.kind].fill}" fill-rule="evenodd" opacity="0.3"/>`
        ).join('');
        // Some areas are hairline thin, so each gets a wider invisible touch zone beneath the
        // visible shapes of its kind.
        const tipRows = a => (a.localPlan ? `Local Plan status::${a.localPlan}|` : '') + a.habitats.map(h => NATURE_HABITATS[h])
            .map(h => `${h.label}::${h.action}|Benefit::${h.benefit}`).join('|');
        const drawArea = a => {
            const kind = NATURE_MAP_KINDS[a.kind];
            const rows = tipRows(a);
            return `<path class="mark-tip" tabindex="0" role="img" aria-label="${a.name}. ${kind.label}. ${rows.replace(/::/g, ': ').replace(/\|/g, ' ')}" data-tip-title="${a.name}" data-tip-rows="${rows}" d="${a.path}" fill="${kind.fill}" fill-rule="evenodd" stroke="${kind.stroke}" stroke-width="0.8"/>`;
        };
        const touchZone = a => `<path class="mark-tip" aria-hidden="true" data-tip-title="${a.name}" data-tip-rows="${tipRows(a)}" d="${a.path}" fill="none" stroke="transparent" stroke-width="16" pointer-events="stroke"/>`;
        const ofKind = kind => data.areas.filter(a => a.inside && a.kind === kind);
        const inside = ['important', 'could'].flatMap(k => [...ofKind(k).map(touchZone), ...ofKind(k).map(drawArea)]).join('');
        const legend = Object.values(NATURE_MAP_KINDS).map(k => `
            <div style="display:flex; gap:8px; align-items:flex-start; margin-top:6px;">
                <span style="flex:none; width:14px; height:14px; margin-top:2px; border-radius:3px; background:${k.fill}; border:1px solid ${k.stroke};"></span>
                <span><strong>${k.label}</strong><br><span style="opacity:0.7;">${k.official}</span></span>
            </div>`).join('');

        container.innerHTML = `
            <h3>Where nature could recover in Ladywell</h3>
            <svg viewBox="${data.viewBox}" style="width:100%; max-width:480px; height:auto; display:block; background:#E4DCCB; border-radius:4px;">
                <path d="${data.wardPath}" fill="#FBF6EA"/>
                ${outside}
                <path d="${data.riverPath}" fill="none" stroke="#7FB3D5" stroke-width="2" stroke-linecap="round"/>
                ${inside}
                <path d="${data.wardPath}" fill="none" stroke="#3A3A3A" stroke-width="1.6" pointer-events="none"/>
            </svg>
            <div style="font-size:12.5px; max-width:480px; margin-top:10px;">${legend}</div>
            <p style="font-size:12.5px; opacity:0.7; margin-top:8px; max-width:480px;">Ladywell is outlined, with the Ravensbourne in blue. Hover over or tap an area to see what the strategy suggests there and how it would help. Suggestions may suit only part of an area. Green areas are our estimate, because the open data leaves out local wildlife sites.</p>
        `;
        attachMarkTooltips(container);
    } catch (e) {
        console.log('Could not load nature recovery map:', e);
        container.innerHTML = '';
    }
}

// Maps built by data/pipeline/build_area_maps.py, shown under the indicator's trend chart.
// `bands` runs in the order of each area's `band` number.
const AREA_MAPS = {
    '% tree canopy coverage': {
        file: 'trees',
        title: "Where Ladywell's trees are",
        bands: [['#1F5A33', 'Woodland'], ['#4C8F4A', 'Groups of trees'], ['#8DBB6A', 'Single trees']],
        caption: "Ladywell is outlined, with the Ravensbourne in blue. Hover over or tap a park, a cemetery or the streets around them to see how much of it is woodland or under trees. The map draws on different surveys from the 25% above: laser scans from 2018 and 2020 for street and garden trees, and a 2025 map of larger woods."
    },
    'Annual average air pollution, micrograms per cubic metre': {
        choose: 'Pollutant',
        layers: [
            {
                label: 'Nitrogen dioxide',
                file: 'air',
                title: 'Nitrogen dioxide street by street, 2022',
                bands: [['#FBE9C0', 'Under 21'], ['#F5CC86', '21 to 22'], ['#E9A055', '22 to 24'], ['#CF6B38', '24 to 30'], ['#9E3527', '30 to 40'], ['#560A14', 'Over 40, the legal limit']],
                caption: "Micrograms per cubic metre of air, averaged over 2022 and modelled for every 20-metre square. Pollution follows the main roads, but every part of the ward was above the World Health Organization's guideline of 10. Hover over or tap a main road to see its level. These figures include each road's own traffic, so don't compare them with the background figure above."
            },
            {
                label: 'Fine particles (PM2.5)',
                file: 'air_pm25',
                title: 'Fine particles street by street, 2022',
                bands: [['#FBE9C0', 'Under 9.2'], ['#F5CC86', '9.2 to 9.4'], ['#E9A055', '9.4 to 9.8'], ['#CF6B38', '9.8 to 10.5'], ['#9E3527', '10.5 or more']],
                caption: "Micrograms per cubic metre of air, averaged over 2022 and modelled for every 20-metre square. Levels vary less from street to street than nitrogen dioxide, and are strongly influenced by pollution from the wider region. Every part of the ward was under the legal limit of 20 but above the World Health Organization's guideline of 5. Hover over or tap a main road to see its level. These 2022 figures include each road's own traffic, so don't compare them with the background figures above."
            },
            {
                label: 'Up to 10 microns (PM10)',
                file: 'air_pm10',
                title: 'All particles up to 10 microns street by street, 2022',
                bands: [['#FBE9C0', 'Under 16'], ['#F5CC86', '16 to 16.5'], ['#E9A055', '16.5 to 18'], ['#CF6B38', '18 to 20'], ['#9E3527', '20 or more']],
                caption: "Micrograms per cubic metre of air, averaged over 2022 and modelled for every 20-metre square. PM10 is every particle up to 10 microns (thousandths of a millimetre) across: fine particles plus larger ones, such as dust from building work and traffic. Every part of the ward was under the annual legal limit of 40 but above the World Health Organization's guideline of 15. Hover over or tap a main road to see its level. These 2022 figures include each road's own traffic, so don't compare them with the background figures above."
            }
        ]
    },
    '% of households within a 15-minute walk of green or blue space': {
        file: 'doorstep',
        title: 'Who has a green space on the doorstep',
        bands: [['#E9DFC9', 'None'], ['#C5DBA6', 'Under a quarter'], ['#8DBB6A', 'A quarter to a half'], ['#4C8F4A', 'Half to three quarters'], ['#1F5A33', 'Three quarters or more']],
        caption: "The share of homes within a 200-metre walk of a public green space of at least half a hectare, roughly two thirds of a football pitch. Ladywell's seven neighbourhoods are outlined, with the Ravensbourne in blue. Hover over or tap a group of streets to see its homes."
    },
    '% households in fuel poverty': {
        file: 'fuel',
        title: 'Fuel poverty across Lewisham, 2024',
        bands: [['#F3E1DC', 'Under 8%'], ['#DDB3B5', '8 to 9%'], ['#BC7E8F', '10 to 11%'], ['#8A4A6B', '12 to 13%'], ['#4F1F47', '14% or more']],
        caption: "The share of households in fuel poverty in each Lewisham neighbourhood, with Ladywell outlined. The highest shares are mostly in the south of the borough, around Downham, Bellingham and Catford. Hover over or tap a neighbourhood to see its figure. These are modelled estimates, so small differences between neighbours may not be real."
    },
    '% of properties in areas at long-term flood risk': {
        file: 'flood',
        title: 'Where flooding is most likely',
        bands: [['#B9D7EA', 'Low: under 1 in 100 a year'], ['#5E97C4', 'Medium: 1 in 100 to 1 in 30'], ['#1C3F73', 'High: 1 in 30 or more']],
        caption: "Risk from rivers and heavy rain together, with Ladywell outlined and the Ravensbourne in blue. Hover over or tap a group of streets to see roughly how many of its properties are in these areas. The map shows areas at risk, not whether a particular building would flood. To look up an address, use the government's <a href=\"https://www.gov.uk/check-long-term-flood-risk\" target=\"_blank\" rel=\"noopener\">long-term flood risk checker</a>."
    },
    '% of slopes and riverside land well covered by plants': {
        file: 'erosion',
        title: "How well plants cover Ladywell's slopes and riverside",
        bands: [['#D9A441', 'Little or no plant cover'], ['#C5DBA6', 'Partly covered'], ['#2F7A43', 'Well covered']],
        caption: "Only ground steeper than about 1 in 8, including railway banks, and land within 20 metres of the Ravensbourne is coloured: about 12% of the ward. Ladywell is outlined, with the river in blue. Hover over or tap a park or the streets around it to see how much is well covered. Plant cover is estimated from satellite images in 10-metre squares, so small gardens can be missed."
    },
    'Previously built-on land listed for new homes (hectares)': {
        file: 'brownfield',
        title: 'Previously built-on sites listed for new homes',
        bands: [['#2F6690', 'Has planning permission'], ['#E09A2E', 'No permission in force'], ['#CFE0BC', 'Main parks and cemeteries']],
        caption: "Ladywell is outlined, with the Ravensbourne in blue. Hover over or tap a circle to see the site's name, size and number of homes. The circles mark where sites are, not how big they are."
    },
    'Digital exclusion risk score (0-10 scale)': {
        file: 'digital',
        title: 'Digital exclusion risk across Lewisham, 2021',
        bands: [['#DCE8EC', 'Under 2.0'], ['#A9CAD6', '2.0 to 2.4'], ['#6BA0B8', '2.5 to 2.9'], ['#346F90', '3.0 to 3.4'], ['#123F5E', '3.5 or more']],
        caption: "Risk scores out of 10 for each Lewisham neighbourhood, with Ladywell outlined. A higher score means residents are more likely to be left out as services move online. In Ladywell, the risk is highest in the south and south-east. Hover over or tap a neighbourhood to see its score."
    }
};

// A map with `layers` gets a row of buttons that switch between them; `picked` is the one shown.
async function renderAreaMap(container, picked = 0) {
    const entry = AREA_MAPS[container.dataset.indicator];
    const map = entry.layers ? entry.layers[picked] : entry;
    container.dataset.picked = picked;
    try {
        const response = await fetch(`data/maps/${map.file}.json?v=${Date.now()}`);
        const data = await response.json();
        if (Number(container.dataset.picked) !== picked) return; // another layer was picked while this one loaded
        const tip = (name, rows) => `class="mark-tip" tabindex="0" role="img" aria-label="${name}. ${rows.replace(/\|/g, '. ')}" data-tip-title="${name}" data-tip-rows="${rows}"`;
        // Shapes with a name are the ones a reader can hover over or tap; `inside: false` with
        // no name is surrounding context, so it is faded.
        const areas = data.areas.map(a => {
            const outlined = a.inside !== undefined;
            return `<path ${a.name ? tip(a.name, a.rows) : ''} d="${a.path}" fill="${map.bands[a.band][0]}" fill-rule="evenodd" ${outlined ? 'stroke="#FBF6EA" stroke-width="0.7"' : ''} ${outlined && !a.name ? 'opacity="0.35"' : ''}/>`;
        }).join('');
        const zones = (data.zones || []).map(z =>
            `<path ${tip(z.name, z.rows)} d="${z.path}" fill="transparent" fill-rule="evenodd"/>`).join('');
        const lines = (data.lines || []).map(l =>
            `<path d="${l.path}" fill="none" stroke="#3A3A3A" stroke-width="0.8" opacity="0.6" pointer-events="none"/>
             <path ${tip(l.name, l.rows)} d="${l.path}" fill="none" stroke="transparent" stroke-width="14" pointer-events="stroke"/>`).join('');
        const legend = map.bands.map(([colour, label]) => `
            <span style="display:inline-flex; align-items:center; gap:6px;">
                <span style="flex:none; width:14px; height:14px; border-radius:3px; background:${colour}; border:1px solid rgba(58,58,58,0.35);"></span>${label}
            </span>`).join('');

        const switcher = entry.layers ? `<div class="map-switch" role="group" aria-label="${entry.choose}">${entry.layers.map((l, i) =>
            `<button type="button" aria-pressed="${i === picked}">${l.label}</button>`).join('')}</div>` : '';
        const hadFocus = container.contains(document.activeElement);

        container.innerHTML = `
            <h3>${map.title}</h3>
            ${switcher}
            <svg viewBox="${data.viewBox}" style="width:100%; max-width:480px; height:auto; display:block; background:#E4DCCB; border-radius:4px;">
                ${data.zones ? `<path d="${data.wardPath}" fill="#FBF6EA"/>` : ''}
                ${areas}
                <path d="${data.riverPath}" fill="none" stroke="#7FB3D5" stroke-width="2" stroke-linecap="round" pointer-events="none"/>
                ${zones}${lines}
                <path d="${data.wardPath}" fill="none" stroke="#3A3A3A" stroke-width="1.8" pointer-events="none"/>
            </svg>
            <div style="display:flex; flex-wrap:wrap; gap:6px 14px; font-size:12.5px; max-width:480px; margin-top:10px;">${legend}</div>
            <p style="font-size:12.5px; opacity:0.7; margin-top:8px; max-width:480px;">${map.caption}</p>
        `;
        attachMarkTooltips(container);
        const buttons = container.querySelectorAll('.map-switch button');
        buttons.forEach((b, i) => b.addEventListener('click', () => renderAreaMap(container, i)));
        if (hadFocus && buttons.length) buttons[picked].focus({ preventScroll: true });
    } catch (e) {
        console.log(`Could not load the ${map.file} map:`, e);
        container.innerHTML = '';
    }
}

// 5 nationally-calibrated bands across all 33,755 English LSOAs (quintiles of 6,751 LSOAs
// each), green-to-maroon colours sampled from OCSI/CDRC's own EHVI map tool. Lower rank =
// more vulnerable, so band 1 (the lowest rank numbers) is the darkest colour.
const EHVI_BANDS = [
    { max: 6751, color: '#650004', label: "In England's most vulnerable fifth" },
    { max: 13502, color: '#CA0010', label: 'More vulnerable than most of England' },
    { max: 20253, color: '#E49040', label: "In England's middle fifth" },
    { max: 27004, color: '#FED86D', label: 'Less vulnerable than most of England' },
    { max: Infinity, color: '#94C47F', label: "In England's least vulnerable fifth" }
];
function ehviBand(rank) {
    return EHVI_BANDS.find(b => rank <= b.max);
}

async function renderHeatVulnerabilityMap() {
    const container = document.getElementById('heat-vulnerability-map');
    if (!container) return;
    try {
        const response = await fetch('data/ladywell_heat_vulnerability_map.json?v=' + Date.now());
        const data = await response.json();

        // Rest-of-Lewisham context first (grey, so Ladywell's 7 neighbourhoods read against
        // the borough they sit in, not floating in blank space), then the Ravensbourne (the
        // river that runs through Ladywell Fields) as a landmark, then Ladywell's own 7
        // neighbourhoods on top, coloured and with a bolder outline so they stand out.
        const contextPolygons = (data.contextLsoas || []).map(l =>
            `<path d="${l.path}" fill="#D8D2C4" stroke="#F2E7D2" stroke-width="1"/>`
        ).join('');
        const river = data.riverPath
            ? `<path d="${data.riverPath}" fill="none" stroke="#7FB3D5" stroke-width="2.5" stroke-linecap="round"/>`
            : '';
        const polygons = data.lsoas.map(l => {
            const band = ehviBand(l.ehviRank);
            return `<path class="mark-tip" tabindex="0" role="img" aria-label="${l.area}. ${band.label}." data-tip-title="${l.area}" data-tip-rows="" d="${l.path}" fill="${band.color}" stroke="#FFFFFF" stroke-width="2"/>`;
        }).join('');

        const legendStrip = EHVI_BANDS.map(b => `<span style="flex:1; background:${b.color};"></span>`).join('');

        container.innerHTML = `
            <h3>Extreme heat vulnerability by neighbourhood</h3>
            <svg viewBox="${data.viewBox}" style="width:100%; max-width:480px; height:auto; display:block;">
                ${contextPolygons}
                ${river}
                ${polygons}
            </svg>
            <div style="display:flex; height:12px; border-radius:3px; overflow:hidden; margin-top:10px; max-width:480px;">${legendStrip}</div>
            <div style="display:flex; justify-content:space-between; font-size:11.5px; opacity:0.7; max-width:480px; margin-top:3px;">
                <span>Most vulnerable fifth nationally</span>
                <span>Least vulnerable fifth</span>
            </div>
            <p style="font-size:12.5px; opacity:0.7; margin-top:8px;">Ladywell's 7 neighbourhoods (coloured), shown against the rest of Lewisham (grey) and the Ravensbourne, for context. Hover over or tap a neighbourhood to see its name.</p>
        `;
        attachMarkTooltips(container);
    } catch (e) {
        console.log('Could not load heat vulnerability map:', e);
        container.innerHTML = '';
    }
}

function groupDimensions(dimensions) {
    // Group dimensions by name
    const grouped = {};
    dimensions.forEach(dim => {
        if (!grouped[dim.dimension]) {
            grouped[dim.dimension] = [];
        }
        grouped[dim.dimension].push(dim);
    });
    return grouped;
}


function formatDimensionName(name) {
    const displayNames = window.DIMENSION_DISPLAY_NAMES || {};
    if (displayNames[name]) return displayNames[name];
    return name
        .replace(/_/g, ' ')
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', async () => {
    wardData = await loadWardData();
    if (wardData) {
        renderChart();

        // Set up back button
        document.getElementById('back-button').addEventListener('click', closeDimensionDetail);

        // Ward pill acts as a back button to the homepage
        const goHome = () => { window.location.href = 'index.html'; };
        document.getElementById('ward-pill-home').addEventListener('click', goHome);
    }
});
