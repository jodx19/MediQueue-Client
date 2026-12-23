import {
  HybridLandingAssistantTransport,
  LocalGuidedAssistantTransport,
  getAssistantSuggestions,
} from './landing-assistant.knowledge';

describe('LocalGuidedAssistantTransport', () => {
  const transport = new LocalGuidedAssistantTransport();

  it('enforces medical safety guardrail and avoids medical advice', async () => {
    const res = await transport.reply('عندي صداع وسخونية اخد جرعة دواء ايه؟', 'patient', 'ar');
    expect(res.badge).toContain('سلامة طبية');
    expect(res.actions?.some((a) => a.route === '/book')).toBe(true);
  });

  it('returns transparent plans, prices, quotas, and 14-day trial for pricing queries', async () => {
    const res = await transport.reply('ما هي الباقات والاسعار؟', 'clinic', 'ar');
    expect(res.text).toContain('14 يوماً');
    expect(res.text).toContain('299 ج.م');
    expect(res.text).toContain('999 ج.م');
    expect(res.actions?.some((a) => a.route === '/register-clinic' && a.queryParams?.['plan'] === 'pro')).toBe(true);
  });

  it('honestly reports mobile app coming soon status with web portal fallback', async () => {
    const res = await transport.reply('هل يوجد تطبيق موبايل android و ios؟', 'all', 'ar');
    expect(res.badge).toContain('قريباً');
    expect(res.actions?.some((a) => a.anchor === 'mobile-app-soon')).toBe(true);
    expect(res.actions?.some((a) => a.route === '/auth/patient-login')).toBe(true);
  });

  it('supports English queries for booking and clinic onboarding', async () => {
    const book = await transport.reply('How do I book an appointment?', 'patient', 'en');
    expect(book.actions?.some((a) => a.route === '/book')).toBe(true);

    const clinic = await transport.reply('register clinic trial', 'clinic', 'en');
    expect(clinic.actions?.some((a) => a.route === '/register-clinic')).toBe(true);
  });

  it('filters quick suggestions by selected audience', () => {
    const clinicOnly = getAssistantSuggestions('ar', 'clinic');
    const patientOnly = getAssistantSuggestions('ar', 'patient');
    expect(clinicOnly.every((s) => s.audience === 'clinic')).toBe(true);
    expect(patientOnly.every((s) => s.audience === 'patient')).toBe(true);
  });
});

describe('HybridLandingAssistantTransport', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('uses live backend AI reply when ApiResponse envelope returns usedLiveModel: true', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        isSuccess: true,
        data: {
          usedLiveModel: true,
          badge: 'AI Live',
          text: 'Custom free-form AI answer from server.',
          actions: [{ label: 'Register Clinic', route: '/register-clinic', primary: true }],
        },
      }),
    } as unknown as Response);

    const transport = new HybridLandingAssistantTransport('https://localhost:7001');
    const res = await transport.reply('Anything open-ended', 'clinic', 'en', []);
    expect(res.badge).toBe('AI Live');
    expect(res.text).toBe('Custom free-form AI answer from server.');
    expect(res.actions?.[0]?.route).toBe('/register-clinic');
  });

  it('falls back silently to LocalGuidedAssistantTransport when backend is offline or unconfigured', async () => {
    globalThis.fetch = jest.fn().mockRejectedValue(new Error('Network down'));

    const transport = new HybridLandingAssistantTransport('https://localhost:7001');
    const res = await transport.reply('ما هي الباقات؟', 'clinic', 'ar', []);
    expect(res.text).toContain('14 يوماً');
    expect(res.actions?.some((a) => a.route === '/register-clinic')).toBe(true);
  });
});
