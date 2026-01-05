import { Component, OnInit, OnDestroy, ElementRef, ViewChild, HostListener, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { ChatService, ChatMessage, RoomResult } from '../../../core/services/chat.service';
import { SafeMarkdownPipe } from '../../../shared/pipes/safe-markdown.pipe';

@Component({
    selector: 'app-chat-widget',
    standalone: true,
    imports: [CommonModule, FormsModule, SafeMarkdownPipe],
    templateUrl: './chat-widget.component.html',
    styleUrls: ['./chat-widget.component.scss']
})
export class ChatWidgetComponent implements OnInit, OnDestroy {
    @ViewChild('messagesContainer') messagesContainer!: ElementRef;
    @ViewChild('messageInput') messageInput!: ElementRef;

    isOpen = false;
    userMessage = '';
    messages: ChatMessage[] = [];
    isLoading = false;

    private messagesSubscription!: Subscription;
    private loadingSubscription!: Subscription;

    // Example suggestions for first-time users
    suggestions = [
        'Show me rooms in Coimbatore',
        'I need a conference room for 20 people',
        'Find party halls with good reviews'
    ];

    constructor(
        private chatService: ChatService,
        private cd: ChangeDetectorRef,
        private ngZone: NgZone
    ) { }

    ngOnInit(): void {
        this.messagesSubscription = this.chatService.messages$.subscribe(messages => {
            console.log('ChatWidget: Received messages update', messages.length);
            this.ngZone.run(() => {
                this.messages = [...messages]; // Create new array to trigger CD
                this.cd.detectChanges();
                this.scrollToBottom();
            });
        });

        this.loadingSubscription = this.chatService.loading$.subscribe(loading => {
            console.log('ChatWidget: Loading state', loading);
            this.ngZone.run(() => {
                this.isLoading = loading;
                this.cd.detectChanges();
                if (!loading) {
                    this.scrollToBottom();
                }
            });
        });
    }

    ngOnDestroy(): void {
        if (this.messagesSubscription) {
            this.messagesSubscription.unsubscribe();
        }
        if (this.loadingSubscription) {
            this.loadingSubscription.unsubscribe();
        }
    }

    toggleChat(): void {
        this.isOpen = !this.isOpen;
        if (this.isOpen) {
            setTimeout(() => {
                this.focusInput();
                this.scrollToBottom();
            }, 100);
        }
    }

    closeChat(): void {
        this.isOpen = false;
    }

    sendMessage(): void {
        if (!this.userMessage.trim() || this.isLoading) {
            return;
        }

        const message = this.userMessage.trim();
        this.userMessage = '';

        this.chatService.sendMessage(message).subscribe({
            next: (response) => {
                // Response handled in service via tap operator
                // Just ensure we focus the input after response
                this.focusInput();
            },
            error: (err) => {
                console.error('Chat error:', err);
                // Loading state is reset in the service's catchError
            },
            complete: () => {
                // Ensure input is focusable after completion
                this.focusInput();
            }
        });
    }

    useSuggestion(suggestion: string): void {
        this.userMessage = suggestion;
        this.sendMessage();
    }

    clearChat(): void {
        this.chatService.clearSession().subscribe({
            next: () => {
                this.messages = [];
                this.cd.detectChanges();
            },
            error: (err) => {
                console.error('Error clearing chat:', err);
            }
        });
    }

    onKeyPress(event: KeyboardEvent): void {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            this.sendMessage();
        }
    }

    private scrollToBottom(): void {
        setTimeout(() => {
            if (this.messagesContainer?.nativeElement) {
                const container = this.messagesContainer.nativeElement;
                container.scrollTop = container.scrollHeight;
            }
        }, 50);
    }

    private focusInput(): void {
        if (this.messageInput?.nativeElement) {
            this.messageInput.nativeElement.focus();
        }
    }

    // Close on escape key
    @HostListener('document:keydown.escape')
    onEscapeKey(): void {
        if (this.isOpen) {
            this.closeChat();
        }
    }
}
