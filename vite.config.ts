import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { content } from "./lightspeed/content";

/** Writes the words from lightspeed/content.ts into lightspeed/index.html, so the page needs no JavaScript to be read. */
function lightspeedContent(): Plugin {
  return {
    name: "lightspeed-content",
    buildStart() {
      for (const [section, lines] of Object.entries(content))
        for (const [key, text] of Object.entries(lines))
          if (!text.trim() || /\bTODO\b|\bTBD\b|lorem ipsum|placeholder/i.test(text))
            throw new Error(`lightspeed/content.ts: "${section}.${key}" still needs its final text`);
    },
    transformIndexHtml: {
      order: "pre",
      handler(html, ctx) {
        if (!ctx.path.startsWith("/lightspeed/")) return html;
        return html.replace(/\{\{(\w+)\.(\w+)\}\}/g, (_, section, key) => {
          const text = content[section]?.[key];
          if (text === undefined) throw new Error(`lightspeed/content.ts: "${section}.${key}" is missing`);
          return text;
        });
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), lightspeedContent()],
  build: {
    rollupOptions: { input: { index: "index.html", lightspeed: "lightspeed/index.html" } },
  },
});
