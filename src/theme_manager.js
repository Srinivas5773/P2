/* ==========================================================================
   THEME MANAGER & ACCESSIBILITY PALETTES
   Manages dynamic UI color palettes: Cyberpunk, Neon Arcade, Forest Glow,
   and High-Contrast Accessibility Mode.
   ========================================================================== */

const THEMES = {
    cyberpunk: {
        id: 'cyberpunk',
        name: 'Cyberpunk 2077',
        bg: '#090a0f',
        primary: '#f43f5e',
        secondary: '#06b6d4',
        accent: '#eab308',
        cardBg: '#131622',
        textColor: '#f8fafc'
    },
    neon_arcade: {
        id: 'neon_arcade',
        name: 'Neon Arcade',
        bg: '#050510',
        primary: '#a855f7',
        secondary: '#ec4899',
        accent: '#22c55e',
        cardBg: '#110e24',
        textColor: '#ffffff'
    },
    forest_glow: {
        id: 'forest_glow',
        name: 'Forest Glow',
        bg: '#06170d',
        primary: '#10b981',
        secondary: '#84cc16',
        accent: '#f59e0b',
        cardBg: '#0f291e',
        textColor: '#ecfdf5'
    },
    high_contrast: {
        id: 'high_contrast',
        name: 'High-Contrast A11y',
        bg: '#000000',
        primary: '#ffff00',
        secondary: '#00ffff',
        accent: '#ffffff',
        cardBg: '#1a1a1a',
        textColor: '#ffffff'
    }
};

class ThemeManager {
    constructor() {
        this.currentTheme = 'cyberpunk';
        this.load();
    }

    getThemes() {
        return Object.values(THEMES);
    }

    getCurrentTheme() {
        return THEMES[this.currentTheme] || THEMES.cyberpunk;
    }

    setTheme(themeId) {
        if (!THEMES[themeId]) {
            throw new Error(`Theme '${themeId}' not recognized.`);
        }
        this.currentTheme = themeId;
        this.applyToDOM();
        this.save();
        return this.getCurrentTheme();
    }

    applyToDOM() {
        if (typeof document === 'undefined') return;
        const theme = this.getCurrentTheme();
        const root = document.documentElement;

        root.style.setProperty('--bg-color', theme.bg);
        root.style.setProperty('--primary-color', theme.primary);
        root.style.setProperty('--secondary-color', theme.secondary);
        root.style.setProperty('--accent-color', theme.accent);
        root.style.setProperty('--card-bg', theme.cardBg);
        root.style.setProperty('--text-color', theme.textColor);
    }

    save() {
        try {
            if (typeof localStorage !== 'undefined') {
                localStorage.setItem('math_drop_theme', this.currentTheme);
            }
        } catch (e) {
            // Storage quota or sandboxed
        }
    }

    load() {
        try {
            if (typeof localStorage !== 'undefined') {
                const saved = localStorage.getItem('math_drop_theme');
                if (saved && THEMES[saved]) {
                    this.currentTheme = saved;
                }
            }
        } catch (e) {
            // Fallback
        }
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ThemeManager, THEMES };
}
if (typeof window !== 'undefined') {
    window.ThemeManager = ThemeManager;
}
