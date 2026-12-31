import type { Preview } from '@storybook/nextjs-vite';
import { MINIMAL_VIEWPORTS } from 'storybook/viewport';

import '../src/app/globals.css';

// Add font preloading for Storybook
const fontPreload = document.createElement('div');
fontPreload.style.fontFamily = 'Cinzel, Merriweather, serif';
fontPreload.style.position = 'absolute';
fontPreload.style.visibility = 'hidden';
fontPreload.textContent = 'Font preload';
document.body.appendChild(fontPreload);

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    viewport: {
      options: {
        ...MINIMAL_VIEWPORTS,
        // Standard device sizes
        iphone5: {
          name: 'iPhone 5',
          styles: { width: '320px', height: '568px' },
        },
        iphone6: {
          name: 'iPhone 6/7/8',
          styles: { width: '375px', height: '667px' },
        },
        iphonex: {
          name: 'iPhone X',
          styles: { width: '375px', height: '812px' },
        },
        iphone12: {
          name: 'iPhone 12 Pro',
          styles: { width: '390px', height: '844px' },
        },
        ipad: {
          name: 'iPad',
          styles: { width: '768px', height: '1024px' },
        },
        ipadPro: {
          name: 'iPad Pro',
          styles: { width: '1024px', height: '1366px' },
        },
        // Custom sizes
        mobile: {
          name: 'Mobile (375px)',
          styles: {
            width: '375px',
            height: '667px',
          },
        },
        tablet: {
          name: 'Tablet (768px)',
          styles: {
            width: '768px',
            height: '1024px',
          },
        },
        desktop: {
          name: 'Desktop (1440px)',
          styles: {
            width: '1440px',
            height: '900px',
          },
        },
      },
    },
    a11y: {
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: 'todo',
    },
    backgrounds: {
      options: {
        dark: { name: 'dark', value: '#0f0719' },
        light: { name: 'light', value: '#ffffff' },
      },
    },
  },
  initialGlobals: {
    // No background is preselected, so stories sit on the app's own page color
    // from globals.css. The toolbar still offers the options above.
    viewport: { value: 'desktop' },
  },
};

export default preview;
