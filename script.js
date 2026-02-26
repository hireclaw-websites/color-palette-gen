/**
 * ColorPalette - Color Palette Generator
 * A comprehensive tool for designers to generate, preview, and export color palettes
 */

class ColorPalette {
    constructor() {
        this.colors = [];
        this.lockedColors = new Set();
        this.savedPalettes = JSON.parse(localStorage.getItem('savedPalettes') || '[]');
        this.currentHarmony = 'random';
        this.colorblindMode = 'normal';
        
        this.init();
    }

    init() {
        this.cacheElements();
        this.bindEvents();
        this.generatePalette();
    }

    cacheElements() {
        this.paletteContainer = document.getElementById('paletteContainer');
        this.harmonySelect = document.getElementById('harmonyMode');
        this.colorblindSelect = document.getElementById('colorblindMode');
        this.generateBtn = document.getElementById('generateBtn');
        this.savePaletteBtn = document.getElementById('savePaletteBtn');
        this.savedPalettesBtn = document.getElementById('savedPalettesBtn');
        this.savedModal = document.getElementById('savedModal');
        this.closeModal = document.getElementById('closeModal');
        this.savedPalettesList = document.getElementById('savedPalettesList');
        this.toast = document.getElementById('toast');
        this.exportButtons = document.querySelectorAll('.btn-export');
    }

    bindEvents() {
        // Generate button
        this.generateBtn.addEventListener('click', () => this.generatePalette());
        
        // Spacebar to generate
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && e.target.tagName !== 'SELECT') {
                e.preventDefault();
                this.generatePalette();
            }
        });

        // Harmony mode change
        this.harmonySelect.addEventListener('change', (e) => {
            this.currentHarmony = e.target.value;
            this.generatePalette();
        });

        // Colorblind mode change
        this.colorblindSelect.addEventListener('change', (e) => {
            this.colorblindMode = e.target.value;
            this.applyColorblindMode();
        });

        // Save palette
        this.savePaletteBtn.addEventListener('click', () => this.savePalette());

        // Show saved palettes
        this.savedPalettesBtn.addEventListener('click', () => this.showSavedPalettes());

        // Close modal
        this.closeModal.addEventListener('click', () => this.hideModal());
        this.savedModal.addEventListener('click', (e) => {
            if (e.target === this.savedModal) this.hideModal();
        });

        // Export buttons
        this.exportButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const format = btn.dataset.format;
                this.exportPalette(format);
            });
        });
    }

    // ==================== Color Generation ====================

    generatePalette() {
        const harmony = this.currentHarmony;
        const baseHue = Math.random() * 360;
        
        let newColors = [];

        switch (harmony) {
            case 'random':
                newColors = this.generateRandomPalette();
                break;
            case 'analogous':
                newColors = this.generateAnalogousPalette(baseHue);
                break;
            case 'monochromatic':
                newColors = this.generateMonochromaticPalette(baseHue);
                break;
            case 'triad':
                newColors = this.generateTriadPalette(baseHue);
                break;
            case 'complementary':
                newColors = this.generateComplementaryPalette(baseHue);
                break;
            case 'split-complementary':
                newColors = this.generateSplitComplementaryPalette(baseHue);
                break;
            case 'tetradic':
                newColors = this.generateTetradicPalette(baseHue);
                break;
            case 'square':
                newColors = this.generateSquarePalette(baseHue);
                break;
            default:
                newColors = this.generateRandomPalette();
        }

        // Preserve locked colors
        for (let i = 0; i < 5; i++) {
            if (this.lockedColors.has(i) && this.colors[i]) {
                newColors[i] = this.colors[i];
            }
        }

        this.colors = newColors;
        this.renderPalette();
        this.applyColorblindMode();
    }

    generateRandomPalette() {
        return Array(5).fill(null).map(() => ({
            h: Math.random() * 360,
            s: 30 + Math.random() * 70,
            l: 30 + Math.random() * 50
        }));
    }

    generateAnalogousPalette(baseHue) {
        return [
            { h: (baseHue - 30 + 360) % 360, s: 60, l: 50 },
            { h: (baseHue - 15 + 360) % 360, s: 65, l: 55 },
            { h: baseHue, s: 70, l: 50 },
            { h: (baseHue + 15) % 360, s: 65, l: 55 },
            { h: (baseHue + 30) % 360, s: 60, l: 50 }
        ];
    }

    generateMonochromaticPalette(baseHue) {
        const baseSat = 50 + Math.random() * 30;
        return [
            { h: baseHue, s: baseSat, l: 25 },
            { h: baseHue, s: baseSat, l: 40 },
            { h: baseHue, s: baseSat, l: 55 },
            { h: baseHue, s: baseSat, l: 70 },
            { h: baseHue, s: baseSat, l: 85 }
        ];
    }

    generateTriadPalette(baseHue) {
        return [
            { h: baseHue, s: 70, l: 50 },
            { h: (baseHue + 120) % 360, s: 70, l: 50 },
            { h: (baseHue + 240) % 360, s: 70, l: 50 },
            { h: baseHue, s: 50, l: 70 },
            { h: (baseHue + 120) % 360, s: 50, l: 30 }
        ];
    }

    generateComplementaryPalette(baseHue) {
        const compHue = (baseHue + 180) % 360;
        return [
            { h: baseHue, s: 70, l: 40 },
            { h: baseHue, s: 60, l: 60 },
            { h: baseHue, s: 50, l: 80 },
            { h: compHue, s: 70, l: 50 },
            { h: compHue, s: 60, l: 70 }
        ];
    }

    generateSplitComplementaryPalette(baseHue) {
        return [
            { h: baseHue, s: 70, l: 50 },
            { h: (baseHue + 150) % 360, s: 65, l: 50 },
            { h: (baseHue + 210) % 360, s: 65, l: 50 },
            { h: baseHue, s: 50, l: 70 },
            { h: (baseHue + 150) % 360, s: 50, l: 70 }
        ];
    }

    generateTetradicPalette(baseHue) {
        return [
            { h: baseHue, s: 70, l: 50 },
            { h: (baseHue + 90) % 360, s: 70, l: 50 },
            { h: (baseHue + 180) % 360, s: 70, l: 50 },
            { h: (baseHue + 270) % 360, s: 70, l: 50 },
            { h: baseHue, s: 50, l: 70 }
        ];
    }

    generateSquarePalette(baseHue) {
        return [
            { h: baseHue, s: 65, l: 50 },
            { h: (baseHue + 90) % 360, s: 65, l: 50 },
            { h: (baseHue + 180) % 360, s: 65, l: 50 },
            { h: (baseHue + 270) % 360, s: 65, l: 50 },
            { h: baseHue, s: 50, l: 75 }
        ];
    }

    // ==================== Rendering ====================

    renderPalette() {
        this.paletteContainer.innerHTML = '';
        
        this.colors.forEach((color, index) => {
            const hex = this.hslToHex(color.h, color.s, color.l);
            const rgb = this.hslToRgb(color.h, color.s, color.l);
            const isDark = color.l < 50;
            const isLocked = this.lockedColors.has(index);

            const swatch = document.createElement('div');
            swatch.className = `color-swatch ${isDark ? 'dark' : ''}`;
            swatch.style.backgroundColor = hex;
            swatch.dataset.index = index;

            swatch.innerHTML = `
                <button class="color-lock ${isLocked ? 'locked' : ''}" data-index="${index}" title="${isLocked ? 'Unlock' : 'Lock'} color">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="${isLocked ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
                        ${isLocked 
                            ? '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>'
                            : '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>'
                        }
                    </svg>
                </button>
                <div class="color-info">
                    <div class="color-hex">${hex}</div>
                    <div class="color-rgb">${rgb.r}, ${rgb.g}, ${rgb.b}</div>
                </div>
            `;

            // Click to copy
            swatch.addEventListener('click', (e) => {
                if (!e.target.closest('.color-lock')) {
                    this.copyToClipboard(hex);
                }
            });

            // Lock toggle
            const lockBtn = swatch.querySelector('.color-lock');
            lockBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleLock(index);
            });

            this.paletteContainer.appendChild(swatch);
        });
    }

    // ==================== Colorblind Simulation ====================

    applyColorblindMode() {
        if (this.colorblindMode === 'normal') {
            this.renderPalette();
            return;
        }

        const swatches = this.paletteContainer.querySelectorAll('.color-swatch');
        swatches.forEach((swatch, index) => {
            const color = this.colors[index];
            const rgb = this.hslToRgb(color.h, color.s, color.l);
            const simulated = this.simulateColorblind(rgb.r, rgb.g, rgb.b, this.colorblindMode);
            const hex = this.rgbToHex(simulated.r, simulated.g, simulated.b);
            
            swatch.style.backgroundColor = hex;
            
            // Update text colors based on new luminance
            const luminance = (0.299 * simulated.r + 0.587 * simulated.g + 0.114 * simulated.b) / 255;
            swatch.classList.toggle('dark', luminance < 0.5);
        });
    }

    simulateColorblind(r, g, b, type) {
        // Normalize to 0-1
        let R = r / 255;
        let G = g / 255;
        let B = b / 255;

        // Convert to linear RGB
        R = R <= 0.04045 ? R / 12.92 : Math.pow((R + 0.055) / 1.055, 2.4);
        G = G <= 0.04045 ? G / 12.92 : Math.pow((G + 0.055) / 1.055, 2.4);
        B = B <= 0.04045 ? B / 12.92 : Math.pow((B + 0.055) / 1.055, 2.4);

        let newR, newG, newB;

        switch (type) {
            case 'protanopia':
                newR = 0.567 * R + 0.433 * G;
                newG = 0.558 * R + 0.442 * G;
                newB = 0 + 0.242 * G + 0.758 * B;
                break;
            case 'deuteranopia':
                newR = 0.625 * R + 0.375 * G;
                newG = 0.7 * R + 0.3 * G;
                newB = 0 + 0.3 * G + 0.7 * B;
                break;
            case 'tritanopia':
                newR = 0.95 * R + 0.05 * G;
                newG = 0 + 0.433 * G + 0.567 * B;
                newB = 0 + 0.475 * G + 0.525 * B;
                break;
            case 'achromatopsia':
                const gray = 0.299 * R + 0.587 * G + 0.114 * B;
                newR = newG = newB = gray;
                break;
            default:
                return { r, g, b };
        }

        // Convert back to sRGB
        newR = newR <= 0.0031308 ? 12.92 * newR : 1.055 * Math.pow(newR, 1/2.4) - 0.055;
        newG = newG <= 0.0031308 ? 12.92 * newG : 1.055 * Math.pow(newG, 1/2.4) - 0.055;
        newB = newB <= 0.0031308 ? 12.92 * newB : 1.055 * Math.pow(newB, 1/2.4) - 0.055;

        return {
            r: Math.round(Math.max(0, Math.min(1, newR)) * 255),
            g: Math.round(Math.max(0, Math.min(1, newG)) * 255),
            b: Math.round(Math.max(0, Math.min(1, newB)) * 255)
        };
    }

    // ==================== Actions ====================

    toggleLock(index) {
        if (this.lockedColors.has(index)) {
            this.lockedColors.delete(index);
        } else {
            this.lockedColors.add(index);
        }
        this.renderPalette();
        this.applyColorblindMode();
    }

    copyToClipboard(text) {
        navigator.clipboard.writeText(text).then(() => {
            this.showToast(`Copied ${text} to clipboard`);
        });
    }

    showToast(message) {
        this.toast.textContent = message;
        this.toast.classList.add('show');
        setTimeout(() => {
            this.toast.classList.remove('show');
        }, 2000);
    }

    // ==================== Save/Load ====================

    savePalette() {
        const palette = {
            id: Date.now(),
            date: new Date().toLocaleString(),
            colors: [...this.colors],
            harmony: this.currentHarmony
        };
        
        this.savedPalettes.unshift(palette);
        localStorage.setItem('savedPalettes', JSON.stringify(this.savedPalettes));
        this.showToast('Palette saved to collection');
    }

    showSavedPalettes() {
        this.renderSavedPalettes();
        this.savedModal.classList.add('active');
    }

    hideModal() {
        this.savedModal.classList.remove('active');
    }

    renderSavedPalettes() {
        if (this.savedPalettes.length === 0) {
            this.savedPalettesList.innerHTML = `
                <div class="empty-state">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"/>
                    </svg>
                    <p>No saved palettes yet</p>
                    <p style="font-size: 0.875rem; margin-top: 8px;">Generate and save your favorite color combinations</p>
                </div>
            `;
            return;
        }

        this.savedPalettesList.innerHTML = this.savedPalettes.map(palette => {
            const colorBars = palette.colors.map(c => {
                const hex = this.hslToHex(c.h, c.s, c.l);
                return `<div class="saved-palette-color" style="background: ${hex}"></div>`;
            }).join('');

            return `
                <div class="saved-palette-item">
                    <div class="saved-palette-colors">${colorBars}</div>
                    <div class="saved-palette-info">
                        <span class="saved-palette-date">${palette.date}</span>
                        <span style="font-size: 0.75rem; color: var(--text-muted); text-transform: capitalize;">${palette.harmony}</span>
                    </div>
                    <div class="saved-palette-actions">
                        <button class="btn btn-load" data-id="${palette.id}">Load</button>
                        <button class="btn btn-danger" data-delete="${palette.id}">Delete</button>
                    </div>
                </div>
            `;
        }).join('');

        // Bind load buttons
        this.savedPalettesList.querySelectorAll('.btn-load').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.dataset.id);
                this.loadPalette(id);
            });
        });

        // Bind delete buttons
        this.savedPalettesList.querySelectorAll('.btn-danger').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.dataset.delete);
                this.deletePalette(id);
            });
        });
    }

    loadPalette(id) {
        const palette = this.savedPalettes.find(p => p.id === id);
        if (palette) {
            this.colors = [...palette.colors];
            this.currentHarmony = palette.harmony;
            this.harmonySelect.value = palette.harmony;
            this.lockedColors.clear();
            this.renderPalette();
            this.applyColorblindMode();
            this.hideModal();
            this.showToast('Palette loaded');
        }
    }

    deletePalette(id) {
        this.savedPalettes = this.savedPalettes.filter(p => p.id !== id);
        localStorage.setItem('savedPalettes', JSON.stringify(this.savedPalettes));
        this.renderSavedPalettes();
    }

    // ==================== Export ====================

    exportPalette(format) {
        const hexColors = this.colors.map(c => this.hslToHex(c.h, c.s, c.l));
        
        switch (format) {
            case 'css':
                this.downloadFile('palette.css', this.generateCSS(hexColors), 'text/css');
                break;
            case 'scss':
                this.downloadFile('palette.scss', this.generateSCSS(hexColors), 'text/scss');
                break;
            case 'json':
                this.downloadFile('palette.json', this.generateJSON(hexColors), 'application/json');
                break;
            case 'png':
                this.exportPNG(hexColors);
                break;
            case 'svg':
                this.downloadFile('palette.svg', this.generateSVG(hexColors), 'image/svg+xml');
                break;
        }
    }

    generateCSS(colors) {
        return `:root {
${colors.map((c, i) => `  --color-${i + 1}: ${c};`).join('\n')}
}

/* Usage example:
.primary { background: var(--color-1); }
.secondary { background: var(--color-2); }
.accent { background: var(--color-3); }
*/`;
    }

    generateSCSS(colors) {
        return `${colors.map((c, i) => `$color-${i + 1}: ${c};`).join('\n')}

// Usage example:
// .primary { background: $color-1; }`;
    }

    generateJSON(colors) {
        const data = {
            name: "Generated Palette",
            harmony: this.currentHarmony,
            created: new Date().toISOString(),
            colors: colors.map((hex, i) => ({
                name: `Color ${i + 1}`,
                hex: hex,
                rgb: this.hexToRgb(hex)
            }))
        };
        return JSON.stringify(data, null, 2);
    }

    generateSVG(colors) {
        const width = 800;
        const height = 200;
        const swatchWidth = width / colors.length;
        
        const rects = colors.map((c, i) => 
            `  <rect x="${i * swatchWidth}" y="0" width="${swatchWidth}" height="${height}" fill="${c}"/>`
        ).join('\n');

        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
${rects}
</svg>`;
    }

    exportPNG(colors) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const width = 1200;
        const height = 400;
        canvas.width = width;
        canvas.height = height;

        const swatchWidth = width / colors.length;

        colors.forEach((color, i) => {
            ctx.fillStyle = color;
            ctx.fillRect(i * swatchWidth, 0, swatchWidth, height);
            
            // Add hex text
            ctx.fillStyle = this.getContrastColor(color);
            ctx.font = 'bold 24px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(color.toUpperCase(), i * swatchWidth + swatchWidth / 2, height / 2);
        });

        canvas.toBlob(blob => {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'palette.png';
            a.click();
            URL.revokeObjectURL(url);
        });
    }

    downloadFile(filename, content, type) {
        const blob = new Blob([content], { type });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    }

    // ==================== Utilities ====================

    hslToHex(h, s, l) {
        const rgb = this.hslToRgb(h, s, l);
        return this.rgbToHex(rgb.r, rgb.g, rgb.b);
    }

    hslToRgb(h, s, l) {
        s /= 100;
        l /= 100;
        const k = n => (n + h / 30) % 12;
        const a = s * Math.min(l, 1 - l);
        const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
        return {
            r: Math.round(255 * f(0)),
            g: Math.round(255 * f(8)),
            b: Math.round(255 * f(4))
        };
    }

    rgbToHex(r, g, b) {
        return '#' + [r, g, b].map(x => {
            const hex = Math.round(x).toString(16);
            return hex.length === 1 ? '0' + hex : hex;
        }).join('');
    }

    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    }

    getContrastColor(hex) {
        const rgb = this.hexToRgb(hex);
        const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
        return luminance > 0.5 ? '#000000' : '#ffffff';
    }
}

// Initialize
new ColorPalette();
