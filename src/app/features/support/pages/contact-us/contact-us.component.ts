import { Component, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewChecked, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import * as uuid from 'uuid';
import { MessageBubbleComponent, ChatMessage } from '../../components/message-bubble/message-bubble.component';
import { ChatInputComponent } from '../../components/chat-input/chat-input.component';
import { SupportService } from '../../services/support.service';

@Component({
    selector: 'app-contact-us',
    standalone: true,
    imports: [CommonModule, MessageBubbleComponent, ChatInputComponent],
    templateUrl: './contact-us.component.html',
    styleUrls: ['./contact-us.component.scss']
})
export class ContactUsComponent implements OnInit, OnDestroy, AfterViewChecked {
    @ViewChild('messagesContainer') private messagesContainer!: ElementRef;

    messages: ChatMessage[] = [];
    isLoading = false;
    sessionId: string = '';
    private shouldScrollToBottom = false;
    error: string | null = null;

    constructor(
        private supportService: SupportService,
        private cdr: ChangeDetectorRef
    ) { }

    private generateId(): string {
        try {
            return uuid.v4();
        } catch (e) {
            return 'msg-' + Math.random().toString(36).substr(2, 9);
        }
    }

    ngOnInit(): void {
        console.log('ContactUsComponent initialized');
        this.sessionId = this.generateId();
        console.log('Session ID:', this.sessionId);

        // Add welcome message
        this.addMessage({
            id: this.generateId(),
            content: `👋 Welcome to VenueVista Support!

I'm here to help you with any questions about our hall booking system. How can I assist you today?`,
            isUser: false,
            timestamp: new Date()
        });
    }

    ngOnDestroy(): void {
        // Clear session when component is destroyed
        if (this.sessionId) {
            this.supportService.clearSession(this.sessionId).subscribe();
        }
    }

    ngAfterViewChecked(): void {
        if (this.shouldScrollToBottom) {
            this.scrollToBottom();
            this.shouldScrollToBottom = false;
        }
    }

    onMessageSent(message: string): void {
        console.log('Sending message:', message);
        if (!message.trim() || this.isLoading) return;

        // Add user message
        this.addMessage({
            id: this.generateId(),
            content: message,
            isUser: true,
            timestamp: new Date()
        });

        // Set loading state
        this.isLoading = true;
        this.error = null;
        this.cdr.detectChanges();

        // Send message to backend
        this.supportService.sendMessage(message, this.sessionId).subscribe({
            next: (response) => {
                console.log('Received response:', response);
                // Add AI response
                this.addMessage({
                    id: this.generateId(),
                    content: response.response,
                    isUser: false,
                    timestamp: new Date(response.timestamp)
                });
            },
            error: (err) => {
                console.error('Error:', err);
                this.error = 'Failed to get response.';

                // Add error message
                this.addMessage({
                    id: this.generateId(),
                    content: 'Sorry, I encountered an error. Please try again.',
                    isUser: false,
                    timestamp: new Date()
                });
            },
            complete: () => {
                this.isLoading = false;
                this.cdr.detectChanges();
            }
        });
    }

    private addMessage(message: ChatMessage): void {
        this.messages = [...this.messages, message];
        this.shouldScrollToBottom = true;
        this.cdr.detectChanges();
    }

    private scrollToBottom(): void {
        try {
            if (this.messagesContainer) {
                this.messagesContainer.nativeElement.scrollTop =
                    this.messagesContainer.nativeElement.scrollHeight;
            }
        } catch (err) {
            console.error('Error scrolling to bottom:', err);
        }
    }

    clearChat(): void {
        if (confirm('Are you sure you want to clear the chat history?')) {
            this.messages = [];
            this.error = null;

            // Clear session on backend
            this.supportService.clearSession(this.sessionId).subscribe(() => {
                // Generate new session ID
                this.sessionId = this.generateId();

                // Add welcome message again
                this.addMessage({
                    id: this.generateId(),
                    content: `Chat history cleared! 

How can I help you today?`,
                    isUser: false,
                    timestamp: new Date()
                });
            });
        }
    }

    trackByMessageId(index: number, message: ChatMessage): string {
        return message.id;
    }
}
