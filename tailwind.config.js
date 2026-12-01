/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        mq: {
          /* ─── Backgrounds ─── */
          'bg':       '#0A0F1E',   /* page background — darkest */
          'navy':     '#0F172A',   /* sections / sidebar */
          '800':      '#1E293B',   /* cards */
          '700':      '#334155',   /* borders */
          '600':      '#475569',   /* subtle bg / hover */
          '750':      '#293548',   /* between 700 and 800 */

          /* ─── Text ─── */
          'text':     '#F1F5F9',   /* primary text */
          's300':     '#CBD5E1',   /* secondary text */
          's400':     '#94A3B8',   /* muted */
          's500':     '#64748B',   /* very muted */
          's600':     '#475569',   /* extra muted (alias for 600) */

          /* ─── Legacy slate tokens (backward compat) ─── */
          'slate':    '#F8FAFC',
          's200':     '#E2E8F0',

          /* ─── Accent — Medical Teal ─── */
          'teal':     '#0D9488',
          'teal-300': '#5EEAD4',
          'teal-400': '#2DD4BF',
          'teal-500': '#14B8A6',
          'teal-600': '#0F766E',
          'teal-900': '#042F2E',

          /* ─── Legacy teal aliases (backward compat) ─── */
          't400':     '#2DD4BF',
          't600':     '#0F766E',
          't900':     '#042F2E',

          /* ─── Status colors ─── */
          'success':  '#10B981',
          'warning':  '#F59E0B',
          'danger':   '#EF4444',
          'info':     '#3B82F6',
          'purple':   '#8B5CF6',
        },
        /* ─── Clinical Calm Brand Tokens (Landing) ─── */
        brand: {
          DEFAULT: '#0F766E',
          graphic: '#0D9488',
          hover:   '#0D5E57',
          tint:    '#F0FDFA',
          canvas:  '#F6F8FB',
          surface: '#FFFFFF',
          ink:     '#0B1B2B',
          muted:   '#475569',
          line:    '#E2E8F0',
        },
        /* ─── Obsidian & Neon Palettes ─── */
        obsidian: {
          900: '#0B0F19',
          800: '#111827',
          750: '#172032',
          700: '#1E293B',
          600: '#243248',
        },
        neon: {
          emerald: '#10F2A0',
          cyan:    '#00F2FE',
          blue:    '#4FACFE',
          mint:    '#5EEAD4',
        },
        /* ─── Landing tokens (Stage 1 / S2) ───
           SINGLE SOURCE OF TRUTH for the landing page palette.
           Mirrored 1:1 by landing.tokens.scss. Additive only. */
        lp: {
          'bg':         '#060D1A',   /* page background, nav, sections */
          'surface':    '#081122',   /* alternating sections */
          'elevated':   '#09152C',   /* search panel, floating cards, modal */
          'canvas':     '#040812',   /* footer */
          'ticker':     '#040A16',   /* live-activity ticker strip */
          'panel':      '#050C1A',   /* demo preview panels */
          'drawer':     '#0A1224',   /* mobile drawer */
          'preview-to': '#0A1428',   /* demo preview gradient end */
          'plan-to':    '#0A162B',   /* featured plan gradient end */
          'calc-from':  '#0B1528',   /* calculator gradient start */
          'plan-from':  '#0F223D',   /* featured plan gradient start */
          'card':       '#0F1E38',   /* raised card / calc gradient end */
          'b2b-via':    '#0C243B',   /* B2B banner gradient middle */
          'option':     '#0F172A',   /* native <option> background */
          'teal':       '#0D9488',   /* inline SVG logo gradient start */
          'sky':        '#0284C7',   /* inline SVG logo gradient end */
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        cairo: ['Cairo', 'sans-serif'],
        readex: ['Readex Pro', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      fontSize: {
        '2xs': ['10px', '14px'],
        'hero': ['72px', { lineHeight: '1.02', letterSpacing: '-3px' }],
        'display': ['48px', { lineHeight: '1.1', letterSpacing: '-1.5px' }],
        'title': ['32px', { lineHeight: '1.2', letterSpacing: '-0.8px' }],
        /* Hero Scale */
        'hero-xl': ['clamp(52px,6vw,80px)',  { lineHeight:'1.02', letterSpacing:'-3px',   fontWeight:'900' }],
        'hero-sm': ['clamp(32px,4vw,52px)',   { lineHeight:'1.08', letterSpacing:'-2px',   fontWeight:'800' }],
        /* Section Headers */
        'title-lg':['clamp(24px,3vw,36px)',   { lineHeight:'1.2',  letterSpacing:'-1px',   fontWeight:'700' }],
        /* UI Text */
        'body-lg': ['18px', { lineHeight:'1.7', fontWeight:'400' }],
        'body':    ['16px', { lineHeight:'1.6', fontWeight:'400' }],
        'body-sm': ['14px', { lineHeight:'1.5', fontWeight:'400' }],
        'caption': ['12px', { lineHeight:'1.4', fontWeight:'500' }],
        'label':   ['11px', { lineHeight:'1.3', fontWeight:'700', letterSpacing:'0.08em' }],
        'micro':   ['10px', { lineHeight:'1.3', fontWeight:'600', letterSpacing:'0.1em'  }],
      },
      animation: {
        'float':        'float 7s ease-in-out infinite',
        'float-slow':   'float 9s ease-in-out infinite 1s',
        'float-fast':   'float 5s ease-in-out infinite 2s',
        'ticker':       'ticker 25s linear infinite',
        'pulse-dot':    'pulseDot 2s ease-in-out infinite',
        'fade-up':      'fadeUp .7s cubic-bezier(.34,1.56,.64,1) both',
        'fade-up-d1':   'fadeUp .7s cubic-bezier(.34,1.56,.64,1) .1s both',
        'fade-up-d2':   'fadeUp .7s cubic-bezier(.34,1.56,.64,1) .2s both',
        'fade-up-d3':   'fadeUp .7s cubic-bezier(.34,1.56,.64,1) .3s both',
        'scale-in':     'scaleIn .5s cubic-bezier(.34,1.56,.64,1) both',
        'slide-right':  'slideRight .4s cubic-bezier(.34,1.56,.64,1) both',
        'glow-pulse':   'glowPulse 3s ease-in-out infinite',
        'skeleton':     'shimmer 1.5s ease-in-out infinite',
        'spin-slow':    'spin 8s linear infinite',
        'count-up':     'countUp .8s ease-out both',
        'draw-line':    'drawLine 1.5s ease forwards',
        'confetti':     'confetti 1s ease-out forwards',
        'gradient-shift': 'gradientShift 8s ease infinite',
        'glow-breathe':   'glowBreathe 4s ease-in-out infinite',
        'connector-flow': 'connectorFlow 3s ease-in-out infinite',
        'count-up-v2':    'countUpV2 0.8s cubic-bezier(0.34,1.56,0.64,1) both',
      },
      keyframes: {
        float:      { '0%,100%': { transform: 'translateY(0)' },
                      '50%':     { transform: 'translateY(-14px)' } },
        ticker:     { '0%':   { transform: 'translateX(0)' },
                      '100%': { transform: 'translateX(-50%)' } },
        pulseDot:   { '0%,100%': { opacity: '1', transform: 'scale(1)' },
                      '50%':     { opacity: '.3', transform: 'scale(.6)' } },
        fadeUp:     { from: { opacity: '0', transform: 'translateY(20px)' },
                      to:   { opacity: '1', transform: 'translateY(0)' } },
        scaleIn:    { from: { opacity: '0', transform: 'scale(.94)' },
                      to:   { opacity: '1', transform: 'scale(1)' } },
        slideRight: { from: { opacity: '0', transform: 'translateX(24px)' },
                      to:   { opacity: '1', transform: 'translateX(0)' } },
        glowPulse:  { '0%,100%': { boxShadow: '0 0 20px rgba(13,148,136,.2)' },
                      '50%':     { boxShadow: '0 0 50px rgba(13,148,136,.5)' } },
        shimmer:    { '0%':   { backgroundPosition: '-400px 0' },
                      '100%': { backgroundPosition: '400px 0' } },
        countUp:    { from: { opacity: '0', transform: 'translateY(6px)' },
                      to:   { opacity: '1', transform: 'translateY(0)' } },
        drawLine:   { from: { strokeDashoffset: '400' },
                      to:   { strokeDashoffset: '0' } },
        confetti:   { '0%':   { transform: 'translateY(0) rotate(0)',   opacity: '1' },
                      '100%': { transform: 'translateY(80px) rotate(360deg)', opacity: '0' } },
        gradientShift: {
          '0%,100%': { backgroundPosition: '0% 50%' },
          '50%':     { backgroundPosition: '100% 50%' }
        },
        glowBreathe: {
          '0%,100%': { transform: 'scale(1)',    opacity: '0.6' },
          '50%':     { transform: 'scale(1.15)', opacity: '1'   }
        },
        connectorFlow: {
          '0%':   { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' }
        },
        countUpV2: {
          from: { opacity:'0', transform:'translateY(16px) scale(0.95)' },
          to:   { opacity:'1', transform:'translateY(0) scale(1)' }
        },
      },
      boxShadow: {
        'neon-sm':      '0 0 10px rgba(0,242,254,.20)',
        'neon':         '0 0 24px rgba(0,242,254,.28)',
        'neon-lg':      '0 0 60px rgba(0,242,254,.35)',
        'glow-emerald': '0 0 24px rgba(16,242,160,.25)',
        'teal-glow':    '0 0 30px rgba(13,148,136,.25)',
        'teal-glow-sm': '0 0 20px rgba(13,148,136,.2)',
        'teal-glow-md': '0 0 50px rgba(13,148,136,.4)',
        'teal-glow-lg': '0 0 60px rgba(13,148,136,.4)',
        'card':         '0 1px 3px rgba(0,0,0,.3), 0 4px 16px rgba(0,0,0,.2)',
        'card-hover':   '0 4px 24px rgba(0,0,0,.4)',
        'modal':        '0 20px 80px rgba(0,0,0,.6)',
        'glass':        '0 8px 40px rgba(0,0,0,.35)',
        'navy':         '0 8px 32px rgba(15,23,42,.6)',
        'purple-glow':  '0 0 30px rgba(124,58,237,.3)',
        'inner-teal':   'inset 0 1px 0 rgba(45,212,191,.15)',
        'soft':         '0 1px 2px rgba(11, 27, 43, 0.04), 0 8px 24px -4px rgba(11, 27, 43, 0.06)',
        /* ─── Landing shadow tokens (Stage 1 / S2) — additive ─── */
        'lp-glow-20-40':  '0 0 20px rgba(13,148,136,0.4)',
        'lp-glow-20-60':  '0 0 20px rgba(13,148,136,0.6)',
        'lp-glow-30-60':  '0 0 30px rgba(13,148,136,0.6)',
        'lp-glow-50-30':  '0 0 50px rgba(13,148,136,0.3)',
        'lp-teal-10-30':  '0 10px 30px rgba(13,148,136,0.5)',
        'lp-teal-10-35':  '0 10px 35px rgba(13,148,136,0.5)',
        'lp-dark-20-50':  '0 20px 50px rgba(0,0,0,0.5)',
        'lp-dark-20-70':  '0 20px 70px rgba(0,0,0,0.7)',
        'lp-dark-25-80':  '0 25px 80px rgba(0,0,0,0.7)',
      },
      /* Landing text-shadow tokens (drop-shadow-*) — additive */
      dropShadow: {
        'lp-dark-2-12': '0 2px 12px rgba(0,0,0,0.8)',
        'lp-dark-4-24': '0 4px 24px rgba(0,0,0,0.8)',
      },
      backgroundImage: {
        'grid-teal': `
          linear-gradient(rgba(13,148,136,.05) 1px, transparent 1px),
          linear-gradient(90deg, rgba(13,148,136,.05) 1px, transparent 1px)
        `,
        'gradient-teal': 'linear-gradient(135deg, #0D9488, #2DD4BF)',
        'gradient-navy': 'linear-gradient(135deg, #0F172A, #1E293B)',
        'gradient-hero': 'linear-gradient(135deg, #0F172A 0%, #0D2B2B 50%, #0F172A 100%)',
        'card-shine':    'linear-gradient(135deg, rgba(255,255,255,.03) 0%, transparent 50%)',
        /* ─── Landing background tokens (Stage 1 / S2) — additive ─── */
        'lp-hero-glow':  'radial-gradient(ellipse at center, rgba(13,148,136,0.15), rgba(6,13,26,0.75) 80%)',
      },
      backgroundSize: {
        'grid': '60px 60px',
      },
      borderRadius: {
        '2xl': '16px',
        '3xl': '24px',
        '4xl': '32px',
      },
      transitionTimingFunction: {
        'spring': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
        'smooth': 'cubic-bezier(0.4, 0.0, 0.2, 1)',
      },
      transitionDuration: {
        '400': '400ms',
        '600': '600ms',
      },
      spacing: {
        '18': '72px',
        '22': '88px',
      },
    },
  },
  plugins: [],
};
