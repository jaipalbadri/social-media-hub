function createConciseSummary(content) {
    const normalized = String(content || '').replace(/\s+/g, ' ').trim();
    if (!normalized) return '';

    let segments = normalized
        .split(/(?<=[.!?。！？])\s+|\n+/u)
        .map(segment => segment.trim())
        .filter(Boolean);

    const targetLength = Math.min(240, Math.max(100, Math.floor(normalized.length * 0.18)));
    if (normalized.length <= 180) return normalized;

    if (segments.length === 1) {
        const words = normalized.split(/\s+/);
        segments = [];
        for (let index = 0; index < words.length; index += 30) {
            segments.push(words.slice(index, index + 30).join(' '));
        }
    }

    const stopWords = new Set([
        'the', 'is', 'in', 'at', 'of', 'on', 'and', 'a', 'an', 'to', 'for',
        'with', 'as', 'by', 'it', 'this', 'that', 'these', 'those', 'are',
        'was', 'were', 'be', 'been', 'being', 'from', 'or', 'but', 'not',
    ]);
    const tokenize = text => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
    const frequencies = new Map();

    tokenize(normalized).forEach(word => {
        if (word.length > 2 && !stopWords.has(word)) {
            frequencies.set(word, (frequencies.get(word) || 0) + 1);
        }
    });

    const rankedSegments = segments.map((text, index) => {
        const words = tokenize(text);
        const score = words.reduce(
            (total, word) => total + (frequencies.get(word) || 0),
            0,
        ) / Math.sqrt(Math.max(words.length, 1));
        return { text, index, score: score * (index === 0 ? 1.15 : 1) };
    }).sort((a, b) => b.score - a.score);

    const selected = [];
    let selectedLength = 0;

    for (const segment of rankedSegments) {
        const separatorLength = selected.length ? 1 : 0;
        if (selectedLength + separatorLength + segment.text.length <= targetLength) {
            selected.push(segment);
            selectedLength += separatorLength + segment.text.length;
        }
    }

    if (selected.length === 0) selected.push(rankedSegments[0]);

    let summary = selected
        .sort((a, b) => a.index - b.index)
        .map(segment => segment.text)
        .join(' ');

    if (summary.length > targetLength) {
        const shortened = summary.slice(0, targetLength - 3);
        const wordBoundary = shortened.lastIndexOf(' ');
        summary = `${shortened.slice(0, wordBoundary > 0 ? wordBoundary : shortened.length).trim()}...`;
    }

    return summary;
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = createConciseSummary;
}

if (typeof window !== 'undefined') {
    window.createConciseSummary = createConciseSummary;
}
