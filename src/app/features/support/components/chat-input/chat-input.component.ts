import { Component, Output, EventEmitter, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-chat-input',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="bg-white border-t border-gray-200 px-4 py-3 md:px-6 md:py-4">
      <div class="flex items-center gap-2 md:gap-3">
        <!-- Input field -->
        <div class="flex-1 relative">
          <textarea
            [(ngModel)]="inputMessage"
            (keydown.enter)="handleKeyDown($any($event))"
            [disabled]="isLoading"
            placeholder="Type your question here..."
            rows="1"
            class="w-full px-4 py-3 pr-12 border border-gray-300 rounded-full text-sm md:text-base resize-none focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all disabled:bg-gray-100 disabled:cursor-not-allowed"
            [class.bg-gray-100]="isLoading"
          ></textarea>
          
          <!-- Character count (optional) -->
          <div class="absolute bottom-2 right-3 text-xs text-gray-400">
            {{ inputMessage.length }}/1000
          </div>
        </div>

        <!-- Send button -->
        <button
          (click)="sendMessage()"
          [disabled]="!inputMessage.trim() || isLoading"
          class="flex-shrink-0 w-12 h-12 md:w-14 md:h-14 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transform hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          [class.animate-pulse]="isLoading"
        >
          <!-- Loading spinner -->
          <svg *ngIf="isLoading" class="animate-spin h-5 w-5 md:h-6 md:w-6" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          
          <!-- Send icon -->
          <svg *ngIf="!isLoading" class="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
        </button>
      </div>

      <!-- Quick suggestions (optional) -->
      <div *ngIf="!isLoading && inputMessage.length === 0" class="mt-3 flex flex-wrap gap-2">
        <button 
          *ngFor="let suggestion of quickSuggestions"
          (click)="selectSuggestion(suggestion)"
          class="text-xs md:text-sm px-3 py-1.5 bg-purple-50 text-purple-700 rounded-full hover:bg-purple-100 transition-colors"
        >
          {{ suggestion }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    textarea {
      min-height: 48px;
      max-height: 120px;
      overflow-y: auto;
    }
  `]
})
export class ChatInputComponent {
  @Input() isLoading = false;
  @Output() messageSent = new EventEmitter<string>();

  inputMessage = '';
  quickSuggestions = [
    'How do I book a venue?',
    'Cancellation policy?',
    'Add money to wallet'
  ];

  sendMessage(): void {
    const message = this.inputMessage.trim();
    if (message && !this.isLoading) {
      this.messageSent.emit(message);
      this.inputMessage = '';
    }
  }

  handleKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  selectSuggestion(suggestion: string): void {
    this.inputMessage = suggestion;
  }
}
