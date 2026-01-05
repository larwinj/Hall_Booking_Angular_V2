import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Pipe({
    name: 'markdown',
    standalone: true
})
export class MarkdownPipe implements PipeTransform {
    constructor(private sanitizer: DomSanitizer) { }

    transform(value: string | undefined): SafeHtml {
        if (!value) return '';

        // Basic markdown parsing using regex
        let html = value
            // Handle bold (**text**)
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            // Handle bold (__text__)
            .replace(/__(.*?)__/g, '<strong>$1</strong>')
            // Handle italics (*text*)
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            // Handle italics (_text_)
            .replace(/_(.*?)_/g, '<em>$1</em>')
            // Handle unordered lists (- item or * item)
            // First, mark list items
            .replace(/^\s*[-*]\s+(.*)$/gm, '<li>$1</li>');

        // Group adjacent <li> items into a single <ul>
        html = html.replace(/(<li>.*<\/li>(\s*<li>.*<\/li>)*)/g, '<ul class="markdown-list">$1</ul>');

        // Line breaks (\n) - avoid breaking inside lists if possible, or just do it last
        html = html.replace(/\n(?!<li>)/g, '<br>');

        return this.sanitizer.bypassSecurityTrustHtml(html);
    }
}
