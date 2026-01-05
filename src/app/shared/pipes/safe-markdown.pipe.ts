import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Pipe({
    name: 'safeMarkdown',
    standalone: true
})
export class SafeMarkdownPipe implements PipeTransform {
    constructor(private sanitizer: DomSanitizer) { }

    transform(value: string | undefined): SafeHtml {
        if (!value) return '';

        // 1. Escape HTML to prevent XSS (minimal escaping for characters we don't handle)
        let html = value
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');

        // 2. Handle Bold: **text** or __text__
        html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        html = html.replace(/__(.*?)__/g, '<strong>$1</strong>');

        // 3. Handle Italic: *text* or _text_
        html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
        html = html.replace(/_(.*?)_/g, '<em>$1</em>');

        // 4. Handle Lists: lines starting with •, -, or *
        const lines = html.split('\n');
        let inList = false;
        const processedLines = lines.map(line => {
            const trimmedLine = line.trim();
            if (trimmedLine.startsWith('•') || trimmedLine.startsWith('-') || (trimmedLine.startsWith('*') && !trimmedLine.includes('**'))) {
                const content = trimmedLine.substring(1).trim();
                let result = `<li>${content}</li>`;
                if (!inList) {
                    result = `<ul class="markdown-list">${result}`;
                    inList = true;
                }
                return result;
            } else {
                let result = line;
                if (inList) {
                    result = `</ul>${line}`;
                    inList = false;
                }
                return result;
            }
        });

        if (inList) {
            processedLines[processedLines.length - 1] += '</ul>';
        }

        html = processedLines.join('\n');

        // 5. Handle Line Breaks
        html = html.replace(/\n/g, '<br>');

        // 6. Return sanitized HTML
        return this.sanitizer.bypassSecurityTrustHtml(html);
    }
}
