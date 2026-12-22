import { FONTS } from '#lib/config/fonts.js';

// Map of font ids to their Google Fonts URLs
const fontUrls = Object.fromEntries(FONTS.map((f) => [f.id, f.url]));

// Keep track of which fonts have been loaded
const loadedFonts = new Set(['inter']); // Inter will be loaded by default
const preloadedFonts = new Set(['inter']); // Track preloaded fonts

/**
 * Dynamically load a font if it hasn't been loaded yet
 * @param {string} fontName - The name of the font to load
 * @returns {Promise} A promise that resolves when the font is loaded
 */
export function loadFont(fontName) {
  if (loadedFonts.has(fontName)) {
    return Promise.resolve(); // Font already loaded
  }
  if (!fontUrls[fontName]) {
    return Promise.reject(new Error(`Unknown font: ${fontName}`));
  }
  
  return new Promise((resolve, reject) => {
    try {
      // If the font is preloaded, convert the preload to a full load
      const existingPreload = document.querySelector(`link[href="${fontUrls[fontName]}"][rel="preload"]`);
      
      if (existingPreload) {
        // Convert preload to stylesheet
        existingPreload.rel = 'stylesheet';
        existingPreload.onload = () => {
          loadedFonts.add(fontName);
          resolve();
        };
        existingPreload.onerror = (err) => {
          console.error('Failed to convert preloaded font:', fontName, err);
          reject(err);
        };
        
        // Fallback
        setTimeout(() => {
          if (!loadedFonts.has(fontName)) {
            loadedFonts.add(fontName);
            resolve();
          }
        }, 1000);
        return;
      }
      
      // Create new stylesheet link if not preloaded
      const link = document.createElement('link');
      link.href = fontUrls[fontName];
      link.rel = 'stylesheet';
      link.type = 'text/css';
      link.onload = () => {
        loadedFonts.add(fontName);
        resolve();
      };
      link.onerror = (err) => {
        console.error('Failed to load font:', fontName, err);
        reject(err);
      };
      document.head.appendChild(link);
      
      // Fallback - resolve after a timeout in case onload doesn't fire
      setTimeout(() => {
        if (!loadedFonts.has(fontName)) {
          loadedFonts.add(fontName);
          resolve();
        }
      }, 2000);
    } catch (error) {
      console.error('Error loading font:', error);
      reject(error);
    }
  });
}

/**
 * Preload a font on hover without fully loading it
 * @param {string} fontName - The name of the font to preload
 */
export function preloadFontOnHover(fontName) {
  if (!fontUrls[fontName] || loadedFonts.has(fontName) || preloadedFonts.has(fontName)) {
    return; // Already loaded or preloaded
  }
  
  const link = document.createElement('link');
  link.href = fontUrls[fontName];
  link.rel = 'preload';
  link.as = 'style';
  link.type = 'text/css';
  document.head.appendChild(link);
  preloadedFonts.add(fontName);
  
}

/**
 * Check if a font is currently loaded
 * @param {string} fontName - The name of the font to check
 * @returns {boolean} - Whether the font is loaded
 */
export function isFontLoaded(fontName) {
  return loadedFonts.has(fontName);
} 