import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  ViewChild,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { API_BASE_URL } from '../../../core/api/mediqueue-api';
import type { LandingCopy, Lang } from '../data/landing.copy';
import {
  HybridLandingAssistantTransport,
  getAssistantSuggestions,
  type AssistantAction,
  type AssistantAudience,
  type LandingAssistantTransport,
} from '../data/landing-assistant.knowledge';

interface ChatMessage {
  id: number;
  sender: 'assistant' | 'user';
  text: string;
  badge?: string;
  actions?: AssistantAction[];
}

@Component({
  selector: 'app-landing-chatbot',
  standalone: true,
  imports: [FormsModule, LucideAngularModule],
  styles: [
    ':host { display: contents; }',
    '@media (prefers-reduced-motion: no-preference) { .chat-panel-enter { animation: chatPanelEnter 180ms cubic-bezier(0.22, 1, 0.36, 1); } }',
    '@keyframes chatPanelEnter { from { opacity: 0; transform: translateY(8px) scale(0.97); } to { opacity: 1; transform: none; } }',
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Floating Trigger ("اسأل هنا" / "Ask Here") -->
    <div class="fixed z-40 left-3 sm:left-6 bottom-[calc(1rem+env(safe-area-inset-bottom))] sm:bottom-[calc(1.5rem+env(safe-area-inset-bottom))]">
      @if (!isOpen()) {
        <button #launcherBtn type="button" (click)="toggleOpen()"
          aria-haspopup="dialog"
          [attr.aria-expanded]="isOpen()"
          [attr.aria-label]="t().isAr ? 'اسأل هنا - افتح مساعد MediQueue الذكي' : 'Ask Here - Open MediQueue Assistant'"
          class="group flex items-center gap-2.5 pl-4 pr-3.5 py-2.5 rounded-full bg-ds-primary hover:bg-ds-primary-hover active:bg-ds-primary-press text-white shadow-lp-dark-25-80 border border-white/15 transition-all min-h-[48px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ds-primary focus-visible:ring-offset-2 focus-visible:ring-offset-ds-canvas">
          <span class="relative w-7 h-7 rounded-full bg-white/15 flex items-center justify-center flex-shrink-0">
            <lucide-icon name="message-circle" class="w-4 h-4"></lucide-icon>
            <span class="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-300 border-2 border-ds-primary"></span>
          </span>
          <span class="text-start leading-tight">
            <span class="block text-[13px] font-semibold whitespace-nowrap">
              {{ t().isAr ? 'اسأل هنا' : 'Ask Here' }}
            </span>
            <span class="hidden sm:block text-[10px] text-white/85 whitespace-nowrap">
              {{ t().isAr ? 'مساعد MediQueue الذكي' : 'MediQueue Smart Guide' }}
            </span>
          </span>
        </button>
      }
    </div>

    <!-- Assistant Drawer Dialog -->
    @if (isOpen()) {
      <div class="fixed z-50 left-3 sm:left-6 bottom-[calc(1rem+env(safe-area-inset-bottom))] sm:bottom-[calc(1.5rem+env(safe-area-inset-bottom))] w-[min(calc(100vw-1.5rem),390px)]"
        role="dialog" aria-modal="false" aria-labelledby="landing-chat-title" [attr.dir]="t().dir">
        <div class="chat-panel-enter rounded-2xl bg-ds-surface border border-ds-line-strong shadow-lp-dark-25-80 overflow-hidden flex flex-col max-h-[min(78vh,580px)]">

          <!-- Dark Rail Brand Header -->
          <div class="bg-ds-rail text-white px-4 py-3.5 border-b border-ds-rail-hover flex items-center justify-between gap-3">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="w-9 h-9 rounded-xl bg-ds-primary flex items-center justify-center flex-shrink-0">
                <lucide-icon name="sparkles" class="w-4 h-4 text-white"></lucide-icon>
              </div>
              <div class="min-w-0">
                <h3 id="landing-chat-title" class="text-[14px] font-semibold text-white truncate">
                  {{ t().isAr ? 'مساعد MediQueue — اسأل هنا' : 'MediQueue Smart Guide' }}
                </h3>
                <p class="text-[11px] text-ds-rail-ink flex items-center gap-1.5">
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  <span>{{ t().isAr ? 'إرشاد فوري للعيادات والمرضى' : 'Instant guide for clinics & patients' }}</span>
                </p>
              </div>
            </div>

            <div class="flex items-center gap-1 flex-shrink-0">
              <button type="button" (click)="resetConversation()"
                [attr.aria-label]="t().isAr ? 'محادثة جديدة' : 'Reset conversation'"
                [title]="t().isAr ? 'محادثة جديدة' : 'New chat'"
                class="w-9 h-9 rounded-lg text-ds-rail-ink hover:text-white hover:bg-ds-rail-hover flex items-center justify-center transition-colors">
                <lucide-icon name="rotate-ccw" class="w-4 h-4"></lucide-icon>
              </button>
              <button type="button" (click)="closeDialog()"
                [attr.aria-label]="t().isAr ? 'إغلاق المساعد' : 'Close assistant'"
                class="w-9 h-9 rounded-lg text-ds-rail-ink hover:text-white hover:bg-ds-rail-hover flex items-center justify-center transition-colors">
                <lucide-icon name="x" class="w-4 h-4"></lucide-icon>
              </button>
            </div>
          </div>

          <!-- Audience Selector Bar -->
          <div class="px-3 py-2 bg-ds-canvas border-b border-ds-line flex items-center gap-1.5">
            @for (tab of audienceTabs(); track tab.id) {
              <button type="button" (click)="audience.set(tab.id)"
                [class]="'flex-1 py-1.5 px-2.5 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap ' +
                  (audience() === tab.id
                    ? 'bg-ds-primary text-white'
                    : 'bg-ds-surface text-ds-ink-2 border border-ds-line hover:text-ds-ink')">
                {{ tab.label }}
              </button>
            }
          </div>

          <!-- Messages Feed -->
          <div #messagesContainer class="flex-1 overflow-y-auto p-3.5 space-y-3 bg-ds-canvas min-h-[220px]">
            @for (msg of displayedMessages(); track msg.id) {
              <div [class]="msg.sender === 'user' ? 'flex justify-end' : 'flex justify-start'">
                <div [class]="msg.sender === 'user'
                  ? 'max-w-[85%] rounded-2xl rounded-ee-sm px-3.5 py-2.5 bg-ds-primary text-white text-[13px] leading-relaxed'
                  : 'max-w-[92%] rounded-2xl rounded-ss-sm px-3.5 py-3 bg-ds-surface border border-ds-line text-ds-ink text-[13px] leading-relaxed shadow-xs space-y-2.5'">

                  @if (msg.badge && msg.sender === 'assistant') {
                    <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-ds-primary-tint text-ds-primary text-[10px] font-semibold">
                      {{ msg.badge }}
                    </span>
                  }

                  <p class="whitespace-pre-line">{{ msg.text }}</p>

                  @if (msg.actions?.length && msg.sender === 'assistant') {
                    <div class="flex flex-wrap gap-1.5 pt-1">
                      @for (act of msg.actions; track act.label) {
                        <button type="button" (click)="triggerAction(act)"
                          [class]="'px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-colors inline-flex items-center gap-1 ' +
                            (act.primary
                              ? 'bg-ds-primary hover:bg-ds-primary-hover text-white'
                              : 'bg-ds-canvas hover:bg-ds-sunken text-ds-ink border border-ds-line-strong')">
                          <span>{{ act.label }}</span>
                          <lucide-icon [name]="t().isAr ? 'arrow-left' : 'arrow-right'" class="w-3 h-3"></lucide-icon>
                        </button>
                      }
                    </div>
                  }
                </div>
              </div>
            }

            @if (isThinking()) {
              <div class="flex justify-start">
                <div class="rounded-2xl px-3.5 py-2.5 bg-ds-surface border border-ds-line text-ds-ink-3 text-xs flex items-center gap-1.5">
                  <span class="w-1.5 h-1.5 rounded-full bg-ds-primary animate-pulse"></span>
                  <span>{{ t().isAr ? 'جاري تجهيز الإجابة...' : 'Preparing answer...' }}</span>
                </div>
              </div>
            }
          </div>

          <!-- Quick Suggestions Strip -->
          <div class="px-3 py-2 bg-ds-surface border-t border-ds-line flex gap-1.5 overflow-x-auto">
            @for (s of suggestions(); track s.id) {
              <button type="button" (click)="askQuestion(s.query)"
                class="px-2.5 py-1 rounded-full bg-ds-canvas hover:bg-ds-primary-tint border border-ds-line hover:border-ds-primary/30 text-[11px] font-medium text-ds-ink-2 hover:text-ds-primary transition-colors whitespace-nowrap flex-shrink-0">
                {{ s.label }}
              </button>
            }
          </div>

          <!-- Input Composer -->
          <form (submit)="submitPrompt($event)" class="p-2.5 bg-ds-surface border-t border-ds-line flex items-center gap-2">
            <input #promptInput type="text"
              [ngModel]="draft()" (ngModelChange)="draft.set($event)" name="assistantPrompt"
              [placeholder]="t().isAr ? 'اكتب سؤالك هنا (مثلاً: الباقات، حجز موعد...)' : 'Ask anything about MediQueue...'"
              class="flex-1 bg-ds-canvas border border-ds-line-strong rounded-xl px-3.5 py-2 text-[13px] text-ds-ink placeholder:text-ds-ink-3 focus:outline-none focus:border-ds-primary min-h-[42px]">
            <button type="submit" [disabled]="!draft().trim() || isThinking()"
              [attr.aria-label]="t().isAr ? 'إرسال السؤال' : 'Send question'"
              class="w-[42px] h-[42px] rounded-xl bg-ds-primary hover:bg-ds-primary-hover disabled:opacity-45 text-white flex items-center justify-center flex-shrink-0 transition-colors">
              <lucide-icon name="send" class="w-4 h-4"></lucide-icon>
            </button>
          </form>

        </div>
      </div>
    }
  `,
})
export class LandingChatbotComponent {
  private readonly router = inject(Router);
  private readonly apiBaseUrl = inject(API_BASE_URL, { optional: true }) ?? '';
  private readonly transport: LandingAssistantTransport = new HybridLandingAssistantTransport(this.apiBaseUrl);

  readonly t = input.required<LandingCopy>();
  readonly lang = input.required<Lang>();

  @ViewChild('messagesContainer') private messagesContainer?: ElementRef<HTMLElement>;
  @ViewChild('promptInput') private promptInput?: ElementRef<HTMLInputElement>;
  @ViewChild('launcherBtn') private launcherBtn?: ElementRef<HTMLButtonElement>;

  readonly isOpen = signal(false);
  readonly audience = signal<AssistantAudience>('all');
  readonly draft = signal('');
  readonly isThinking = signal(false);
  readonly messages = signal<ChatMessage[]>([]);

  private msgSeq = 1;

  readonly audienceTabs = computed<{ id: AssistantAudience; label: string }[]>(() => {
    const isAr = this.lang() === 'ar';
    return [
      { id: 'all', label: isAr ? 'الكل' : 'All' },
      { id: 'clinic', label: isAr ? 'للعيادات' : 'Clinics' },
      { id: 'patient', label: isAr ? 'للمرضى' : 'Patients' },
    ];
  });

  readonly suggestions = computed(() => getAssistantSuggestions(this.lang(), this.audience()));
  readonly displayedMessages = computed<ChatMessage[]>(() => [
    this.buildWelcome(this.lang()),
    ...this.messages(),
  ]);

  toggleOpen() {
    const next = !this.isOpen();
    this.isOpen.set(next);
    if (next) {
      setTimeout(() => this.promptInput?.nativeElement.focus(), 60);
    }
  }

  closeDialog() {
    this.isOpen.set(false);
    setTimeout(() => this.launcherBtn?.nativeElement.focus(), 30);
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    if (this.isOpen()) {
      this.closeDialog();
    }
  }

  resetConversation() {
    this.audience.set('all');
    this.draft.set('');
    this.messages.set([]);
  }

  submitPrompt(event?: Event) {
    if (event) event.preventDefault();
    const text = this.draft().trim();
    if (!text || this.isThinking()) return;
    this.draft.set('');
    void this.askQuestion(text);
  }

  async askQuestion(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;

    const history = this.messages()
      .slice(-6)
      .map((m) => ({ sender: m.sender, text: m.text }));

    this.messages.update((list) => [
      ...list,
      { id: this.msgSeq++, sender: 'user', text: trimmed },
    ]);
    this.scrollToBottom();
    this.isThinking.set(true);

    try {
      const res = await this.transport.reply(trimmed, this.audience(), this.lang(), history);
      this.messages.update((list) => [
        ...list,
        {
          id: this.msgSeq++,
          sender: 'assistant',
          text: res.text,
          badge: res.badge,
          actions: res.actions,
        },
      ]);
      this.scrollToBottom();
    } finally {
      this.isThinking.set(false);
    }
  }

  triggerAction(action: AssistantAction) {
    if (action.route) {
      this.isOpen.set(false);
      this.router.navigate([action.route], { queryParams: action.queryParams });
      return;
    }
    if (action.anchor) {
      this.isOpen.set(false);
      if (action.anchor === 'mobile-app-soon') {
        // The app notice is now a small card on the circular app icon, not a page section.
        document.dispatchEvent(new CustomEvent('mediqueue:open-app-card'));
        return;
      }
      const target = document.getElementById(action.anchor);
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  private buildWelcome(lang: Lang): ChatMessage {
    return lang === 'ar'
      ? {
          id: 0,
          sender: 'assistant',
          badge: 'مساعد MediQueue',
          text: 'أهلاً بك! اسأل هنا عن تسجيل العيادات والتجربة المجانية 14 يوماً، الباقات، حجز المواعيد، أو بوابة المريض.',
          actions: [
            { label: 'سجّل عيادتك (14 يوم مجاناً)', route: '/register-clinic', primary: true },
            { label: 'احجز موعداً', route: '/book' },
          ],
        }
      : {
          id: 0,
          sender: 'assistant',
          badge: 'MediQueue Guide',
          text: 'Welcome! Ask here about clinic onboarding, the 14-day free trial, plans, appointment booking, or the Patient Portal.',
          actions: [
            { label: 'Start 14-Day Clinic Trial', route: '/register-clinic', primary: true },
            { label: 'Book a Visit', route: '/book' },
          ],
        };
  }

  private scrollToBottom() {
    setTimeout(() => {
      const el = this.messagesContainer?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    }, 30);
  }
}
