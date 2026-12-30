(() => {
    'use strict';

    function calculate(nodes, levels) {
        let total = 0, left = 0, electricity = 0, zent = 0;
        for (const { id, costs } of nodes) {
            costs.forEach(([badges, electricityCost, zentCost], index) => {
                total += badges;
                if (index >= levels[id]) {
                    left += badges;
                    electricity += electricityCost;
                    zent += zentCost;
                }
            });
        }
        const done = total - left;
        // Match the Planner's spent share. Never display 100% before completion.
        const percent = left === 0 ? '100' : (Math.floor(1000 * done / total) / 10).toFixed(1);
        return { total, done, percent, left, electricity, zent };
    }

    function compact(value) {
        const units = [[1e9, 'G'], [1e6, 'M'], [1000, 'K']];
        for (const [size, suffix] of units) {
            if (value >= size - Math.floor(size / 20000)) {
                return Math.round(value / size * 10) / 10 + suffix;
            }
        }
        return String(value);
    }

    if (typeof module !== 'undefined') module.exports = { calculate };
    if (typeof document === 'undefined') return;
    const section = document.querySelector('.branch-calc');
    if (!section) return;
    const { goal, calculatorId, branchName } = section.dataset;
    const key = calculatorId + '-levels';
    const nodes = [...section.querySelectorAll('[data-node]')].map(row => ({
        row, id: row.dataset.node, costs: JSON.parse(row.dataset.costs)
    }));
    const levels = {};
    let saved;
    try { saved = JSON.parse(localStorage.getItem(key)); } catch { /* Optional storage. */ }
    for (const { id, costs } of nodes) {
        const level = saved?.[id];
        levels[id] = Number.isInteger(level) && level >= 0 && level <= costs.length ? level : 0;
    }
    const format = value => value.toLocaleString('en-US');
    const results = Object.fromEntries([...section.querySelectorAll('[data-result]')].map(el => [el.dataset.result, el]));
    const fallback = section.querySelector('textarea');
    const plannerLink = calculatorId === 'ust-t10' && section.querySelector('.branch-calc-note a');
    const originalLabel = plannerLink && plannerLink.textContent;
    let tracked = false;
    const sticky = section.querySelector('.branch-calc-sticky');
    const strip = sticky.firstElementChild;
    const nav = document.querySelector('.mobile-bottom-nav');
    function positionStrip() {
        if (!sticky.offsetWidth) return;
        const slot = sticky.getBoundingClientRect();
        const bottom = window.innerHeight - (nav?.offsetHeight || 0);
        const totalBottom = results.left.getBoundingClientRect().bottom;
        const offset = Math.min(0, bottom - slot.height - slot.top);
        strip.style.transform = 'translateY(' + offset + 'px)';
        strip.style.visibility = totalBottom > 0 ? 'hidden' : '';
    }
    window.addEventListener('scroll', positionStrip, { passive: true });
    window.addEventListener('resize', positionStrip);
    if (window.ResizeObserver) {
        const resize = new ResizeObserver(positionStrip);
        resize.observe(section);
        if (nav) resize.observe(nav);
    }
    positionStrip();

    function render() {
        for (const { row, id, costs } of nodes) {
            const level = levels[id];
            const display = row.querySelector('.branch-calc-level');
            const value = level + '/' + costs.length;
            if (display.textContent !== value) display.textContent = value;
            row.querySelector('[data-action="minus"]').disabled = level === 0;
            row.querySelector('[data-action="plus"]').disabled = level === costs.length;
            row.querySelector('[data-action="max"]').disabled = level === costs.length;
        }
        if (plannerLink) {
            // Carry exactly what the player entered, even if saving is blocked.
            const rows = Object.entries(levels).filter(([, level]) => level > 0);
            plannerLink.hash = rows.length ? 'ust=' + encodeURIComponent(JSON.stringify(rows)) : '';
            plannerLink.textContent = rows.length ? 'Use these levels in the Research Planner →' : originalLabel;
        }
        const result = calculate(nodes, levels);
        const unlocked = goal + ' unlocked';
        results.left.textContent = result.left ? format(result.left) : unlocked;
        results.done.textContent = format(result.done) + ' · ' + result.percent + '%';
        for (const name of ['electricity', 'zent']) {
            results[name].textContent = compact(result[name]);
            results[name].title = format(result[name]);
        }
        strip.textContent = result.left
            ? 'Left to ' + goal + ': ' + format(result.left) + ' badges · ' + result.percent + '%'
            : unlocked + ' · 100%';
        section.querySelector('[data-action="all"]').disabled = !result.left;
        section.querySelector('[data-action="reset"]').disabled = !result.done;
        section.querySelector('[data-action="copy"]').disabled = false;
        fallback.hidden = true;
        return result;
    }

    let result = render();
    results.left.ariaLive = 'polite';
    section.addEventListener('click', async event => {
        const button = event.target.closest('button[data-action]');
        if (!button || button.disabled) return;
        const action = button.dataset.action;
        if (action === 'copy') {
            const url = document.querySelector('link[rel="canonical"]').href;
            const text = `Last Z ${goal} (${branchName}): ${format(result.done)} / ${format(result.total)} badges done (${result.percent}%), ${format(result.left)} left. ${url}`;
            try {
                await navigator.clipboard.writeText(text);
            } catch {
                fallback.value = text;
                fallback.hidden = false;
                fallback.focus();
                fallback.select();
            }
            return;
        }
        if (action === 'all' || action === 'reset') {
            for (const { id, costs } of nodes) levels[id] = action === 'all' ? costs.length : 0;
        } else {
            const id = button.closest('[data-node]').dataset.node;
            const node = nodes.find(node => node.id === id);
            if (action === 'max') levels[id] = node.costs.length;
            else levels[id] += action === 'plus' ? 1 : -1;
        }
        result = render();
        try { localStorage.setItem(key, JSON.stringify(levels)); } catch { /* Optional storage. */ }
        if (!tracked) {
            window.analytics?.trackEvent?.('calculator_result', {
                calculator_id: calculatorId,
                guide_slug: location.pathname.split('/').pop().replace(/\.html$/, ''),
                page_type: 'guide'
            });
            tracked = true;
        }
    });
})();
