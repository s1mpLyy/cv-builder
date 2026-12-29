// Every typeface a CV can use, for both headings and body text.
// `family` is the CSS stack; `url` loads it from Google Fonts on demand.
const gf = (q) => `https://fonts.googleapis.com/css2?family=${q}&display=swap`;

export const FONTS = [
  { id: 'inter', label: 'Inter', family: '"Inter", sans-serif', url: gf('Inter:wght@300;400;500;600;700') },
  { id: 'roboto', label: 'Roboto', family: '"Roboto", sans-serif', url: gf('Roboto:wght@300;400;500;700') },
  { id: 'lato', label: 'Lato', family: '"Lato", sans-serif', url: gf('Lato:wght@300;400;700') },
  { id: 'poppins', label: 'Poppins', family: '"Poppins", sans-serif', url: gf('Poppins:wght@300;400;500;600;700') },
  { id: 'opensans', label: 'Open Sans', family: '"Open Sans", sans-serif', url: gf('Open+Sans:wght@300;400;600;700') },
  { id: 'montserrat', label: 'Montserrat', family: '"Montserrat", sans-serif', url: gf('Montserrat:wght@300;400;500;600;700') },
  { id: 'plex', label: 'IBM Plex Sans', family: '"IBM Plex Sans", sans-serif', url: gf('IBM+Plex+Sans:wght@300;400;500;600;700') },
  { id: 'spacegrotesk', label: 'Space Grotesk', family: '"Space Grotesk", sans-serif', url: gf('Space+Grotesk:wght@300;400;500;600;700') },
  { id: 'merriweather', label: 'Merriweather', family: '"Merriweather", serif', url: gf('Merriweather:wght@300;400;700') },
  { id: 'playfair', label: 'Playfair Display', family: '"Playfair Display", serif', url: gf('Playfair+Display:wght@400;500;600;700') },
  { id: 'garamond', label: 'EB Garamond', family: '"EB Garamond", Garamond, serif', url: gf('EB+Garamond:wght@400;500;600;700') },
  { id: 'sourceserif', label: 'Source Serif', family: '"Source Serif 4", serif', url: gf('Source+Serif+4:wght@300;400;600;700') },
];

export const FONT_IDS = FONTS.map((f) => f.id);

export function fontFamily(id) {
  return (FONTS.find((f) => f.id === id) || FONTS[0]).family;
}

// One-tap heading + body combinations.
export const FONT_PAIRINGS = [
  { label: 'Modern', heading: 'spacegrotesk', body: 'inter' },
  { label: 'Classic', heading: 'playfair', body: 'sourceserif' },
  { label: 'Friendly', heading: 'poppins', body: 'opensans' },
  { label: 'Corporate', heading: 'montserrat', body: 'roboto' },
  { label: 'Editorial', heading: 'merriweather', body: 'lato' },
  { label: 'Technical', heading: 'plex', body: 'plex' },
];
