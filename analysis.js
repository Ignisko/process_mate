// Analysis Logic
const STORAGE_KEY = 'process_mate_responses';

document.addEventListener('DOMContentLoaded', () => {
    loadDashboard();
});

function loadDashboard() {
    const rawData = localStorage.getItem(STORAGE_KEY);
    if (!rawData) return;

    const data = JSON.parse(rawData);

    // 1. Top Level Stats
    document.getElementById('total-count').textContent = data.length;
    document.getElementById('high-urgency-count').textContent = data.filter(r => parseInt(r.urgency) > 3).length;
    document.getElementById('willing-to-pay-count').textContent = data.filter(r => r.willingnessToPay === 'yes' || r.willingnessToPay === 'maybe').length;

    // 2. Failure Points Breakdown
    const failures = {};
    data.forEach(r => {
        const point = r.failurePoint === 'other' ? 'Other' : formatFailurePoint(r.failurePoint);
        failures[point] = (failures[point] || 0) + 1;
    });

    const chartContainer = document.getElementById('failure-chart');
    chartContainer.innerHTML = '';

    // Sort by frequency
    Object.entries(failures)
        .sort(([, a], [, b]) => b - a)
        .forEach(([key, count]) => {
            const card = document.createElement('div');
            card.className = 'stat-card';
            card.style.background = 'rgba(56, 189, 248, 0.1)';
            card.innerHTML = `
                <div class="stat-value" style="font-size: 1.5rem;">${count}</div>
                <div class="stat-label">${key}</div>
            `;
            chartContainer.appendChild(card);
        });

    // 3. Responses List
    const list = document.getElementById('response-list');
    list.innerHTML = '';

    // Show most urgent first
    const sortedData = [...data].sort((a, b) => b.urgency - a.urgency);

    sortedData.forEach(r => {
        const card = document.createElement('div');
        card.className = 'response-card';

        let tags = [];
        if (r.urgency >= 4) tags.push('<span class="tag urgent">High Urgency</span>');
        if (r.willingnessToPay === 'yes') tags.push('<span class="tag paid">Willing to Pay</span>');

        card.innerHTML = `
            <div class="response-header">
                <span>${new Date(r.timestamp).toLocaleDateString()} &bull; ${r.role}</span>
                <div>${tags.join(' ')}</div>
            </div>
            <h3>${r.description.length > 80 ? r.description.substring(0, 80) + '...' : r.description}</h3>
            <p style="color: var(--text-secondary); margin-top: 10px; font-size: 0.9rem;">
                <strong>Fail:</strong> ${r.failurePoint === 'other' ? r.failurePointOther : formatFailurePoint(r.failurePoint)} <br>
                <strong>Workaround:</strong> ${r.workaround || 'None'}
            </p>
        `;
        list.appendChild(card);
    });
}

function formatFailurePoint(key) {
    const map = {
        'manual_data': 'Manual Data',
        'communication': 'Communication',
        'tool_limitation': 'Tool Limits',
        'too_expensive': 'Too Expensive',
        'complexity': 'Too Complex',
        'compliance': 'Bureaucracy'
    };
    return map[key] || key;
}

function clearData() {
    if (confirm('Are you sure you want to delete all local data? This cannot be undone.')) {
        localStorage.removeItem(STORAGE_KEY);
        location.reload();
    }
}

function importData(input) {
    const file = input.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
        try {
            const imported = JSON.parse(e.target.result);
            if (!Array.isArray(imported)) throw new Error('Invalid Format');

            // Merge with existing
            const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
            const merged = [...existing, ...imported];

            // Deduplicate by ID
            const unique = Array.from(new Map(merged.map(item => [item.id, item])).values());

            localStorage.setItem(STORAGE_KEY, JSON.stringify(unique));
            alert(`Imported ${imported.length} records.`);
            location.reload();
        } catch (err) {
            alert('Failed to import JSON: ' + err.message);
        }
    };
    reader.readAsText(file);
}
