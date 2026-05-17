import * as vscode from 'vscode';

export function activate(context: vscode.ExtensionContext) {
    context.subscriptions.push(
        vscode.languages.registerFoldingRangeProvider(
            { language: 'typst' },
            new TypstFoldingProvider()
        )
    );
}

export function deactivate() {}

class TypstFoldingProvider implements vscode.FoldingRangeProvider {
    provideFoldingRanges(document: vscode.TextDocument): vscode.FoldingRange[] {
        const ranges: vscode.FoldingRange[] = [];
        const lineCount = document.lineCount;

        let inBlockComment = false;
        let blockCommentStart = -1;
        let inCodeFence = false;
        let codeFenceStart = -1;

        // Stack for brace-based folding: line index of each '{'
        const braceStack: number[] = [];

        const headings: { level: number; line: number }[] = [];

        for (let i = 0; i < lineCount; i++) {
            const lineText = document.lineAt(i).text;
            const trimmed = lineText.trimStart();

            // ── Code fences ``` ──────────────────────────────────────────────
            if (!inBlockComment && trimmed.startsWith('```')) {
                if (!inCodeFence) {
                    inCodeFence = true;
                    codeFenceStart = i;
                } else {
                    if (i > codeFenceStart) {
                        ranges.push(new vscode.FoldingRange(codeFenceStart, i));
                    }
                    inCodeFence = false;
                    codeFenceStart = -1;
                }
                continue;
            }
            if (inCodeFence) continue;

            // ── Block comments /* */ ─────────────────────────────────────────
            if (!inBlockComment) {
                const openIdx = lineText.indexOf('/*');
                if (openIdx !== -1) {
                    const closeIdx = lineText.indexOf('*/', openIdx + 2);
                    if (closeIdx === -1) {
                        // Comment opens and doesn't close on this line
                        inBlockComment = true;
                        blockCommentStart = i;
                        continue;
                    }
                    // Opens and closes on same line — no fold needed, fall through
                }
            } else {
                if (lineText.includes('*/')) {
                    if (i > blockCommentStart) {
                        ranges.push(new vscode.FoldingRange(
                            blockCommentStart, i, vscode.FoldingRangeKind.Comment
                        ));
                    }
                    inBlockComment = false;
                    blockCommentStart = -1;
                }
                continue;
            }

            // Strip line comment suffix for brace/heading detection
            const lineCommentIdx = findLineCommentIndex(lineText);
            const effectiveText = lineCommentIdx >= 0
                ? lineText.slice(0, lineCommentIdx)
                : lineText;

            // ── Headings = == === ────────────────────────────────────────────
            const headingMatch = effectiveText.match(/^(=+) /);
            if (headingMatch) {
                headings.push({ level: headingMatch[1].length, line: i });
                // Still process braces on heading lines (rare but possible)
            }

            // ── Brace matching { } ───────────────────────────────────────────
            let inStr = false;
            for (let c = 0; c < effectiveText.length; c++) {
                const ch = effectiveText[c];
                if (inStr) {
                    if (ch === '\\') { c++; continue; } // escape
                    if (ch === '"') inStr = false;
                    continue;
                }
                if (ch === '"') { inStr = true; continue; }
                if (ch === '{') {
                    braceStack.push(i);
                } else if (ch === '}') {
                    if (braceStack.length > 0) {
                        const openLine = braceStack.pop()!;
                        if (i > openLine) {
                            ranges.push(new vscode.FoldingRange(openLine, i));
                        }
                    }
                }
            }
        }

        // ── Heading ranges ───────────────────────────────────────────────────
        for (let i = 0; i < headings.length; i++) {
            const { level, line } = headings[i];
            let endLine = lineCount - 1;

            for (let j = i + 1; j < headings.length; j++) {
                if (headings[j].level <= level) {
                    endLine = headings[j].line - 1;
                    break;
                }
            }

            // Trim trailing blank lines from the range
            while (endLine > line && document.lineAt(endLine).text.trim() === '') {
                endLine--;
            }

            if (endLine > line) {
                ranges.push(new vscode.FoldingRange(line, endLine, vscode.FoldingRangeKind.Region));
            }
        }

        return ranges;
    }
}

/**
 * Returns the index of '//' that is NOT inside a string, or -1.
 * Simplified: handles double-quoted strings only.
 */
function findLineCommentIndex(line: string): number {
    let inStr = false;
    for (let i = 0; i < line.length - 1; i++) {
        if (line[i] === '\\' && inStr) { i++; continue; }
        if (line[i] === '"') { inStr = !inStr; continue; }
        if (!inStr && line[i] === '/' && line[i + 1] === '/') return i;
    }
    return -1;
}
