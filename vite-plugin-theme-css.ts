/**
 * Vite plugin to inject theme.css link in production builds
 *
 * In production mode, this plugin adds a <link> tag to load the
 * compiled theme CSS file that was generated at build time.
 *
 * In development mode, the theme is loaded dynamically via the API.
 */

import type { Plugin } from "vite";

export function injectThemeCSS(): Plugin {
  return {
    name: "inject-theme-css",
    transformIndexHtml(html, ctx) {
      // Only inject in production builds
      if (ctx.bundle) {
        // Insert theme.css link before closing </head>
        return html.replace(
          "</head>",
          '  <link rel="stylesheet" href="/theme.css" />\n  </head>'
        );
      }
      return html;
    },
  };
}
