import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MarkdownPipe } from '../../pipes/markdown.pipe';

export interface ChatMessage {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
}

@Component({
  selector: 'app-message-bubble',
  standalone: true,
  imports: [CommonModule, MarkdownPipe],
  template: `
    <div class="flex" [class.justify-end]="message.isUser" [class.justify-start]="!message.isUser">
      <div class="max-w-[85%] md:max-w-[70%]">
        <!-- User message -->
        <div *ngIf="message.isUser" 
          class="bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-2xl rounded-tr-sm px-4 py-3 shadow-md">
          <div class="text-sm md:text-base leading-relaxed" [innerHTML]="message.content | markdown"></div>
          <span class="text-xs opacity-75 mt-1 block text-right">{{ formatTime(message.timestamp) }}</span>
        </div>

        <!-- AI message -->
        <div *ngIf="!message.isUser" class="flex items-start gap-2">
          <!-- AI Avatar -->
          <div class="flex-shrink-0 w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
            <svg class="w-5 h-5 md:w-6 md:h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>

          <!-- Message content -->
          <div class="bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-4 py-3 shadow-md">
            <div class="text-sm md:text-base text-gray-800 leading-relaxed markdown-content" 
                 [innerHTML]="message.content | markdown"></div>
            <span class="text-xs text-gray-500 mt-1 block">{{ formatTime(message.timestamp) }}</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      margin-bottom: 1rem;
    }
    .markdown-content ul {
      list-style-type: disc;
      margin-left: 1.5rem;
      margin-top: 0.5rem;
      margin-bottom: 0.5rem;
    }
    .markdown-content li {
      margin-bottom: 0.25rem;
    }
    .markdown-content strong {
      font-weight: 700;
      color: #5b21b6; /* Deeper purple */
    }
    .markdown-content em {
      font-style: italic;
      color: #4b5563;
    }
  `]
})
export class MessageBubbleComponent {
  @Input() message!: ChatMessage;

  formatTime(date: Date): string {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}
