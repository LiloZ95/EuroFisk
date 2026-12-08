import React from "react";
import { renderToPipeableStream } from "react-dom/server";
// @ts-expect-error Node's stream types are supplied by the SSR runtime.
import { PassThrough } from "node:stream";
import App from "./app/App";
import type { Lang } from "./app/lib/LangContext";
import { ROSENGARD_ASSETS } from "./app/lib/rosengardAssets";
import { ROSENGARD_COPY } from "./app/lib/rosengardCopy";
import { ROSENGARD_CATEGORIES, dishText, dishesFor } from "./app/lib/rosengardMenu";
import "./styles/index.css";

/** The top picture of the start page. The preload in the head names this file, so the picture is downloaded once. */
export const heroImage = ROSENGARD_ASSETS.hero;

/** The headlines and dishes of the menu page in one language, in the order the page shows them. Used for the structured data. */
export function menuSections(lang: Lang) {
  const copy = ROSENGARD_COPY[lang];
  return [
    { name: copy.seafood, items: [{ name: copy.seafood, description: copy.seafoodContents }] },
    ...ROSENGARD_CATEGORIES.map((category) => ({
      name: copy[category.labelKey as keyof typeof copy] as string,
      items: dishesFor(category.items, lang).map((dish) => dishText(dish, lang)),
    })),
  ];
}

export function render(path: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const output = new PassThrough();
    const chunks: Uint8Array[] = [];
    output.on("data", (chunk: Uint8Array) => chunks.push(new Uint8Array(chunk)));
    output.on("end", () => {
      const length = chunks.reduce((sum, chunk) => sum + chunk.byteLength, 0);
      const result = new Uint8Array(length);
      let offset = 0;
      for (const chunk of chunks) { result.set(chunk, offset); offset += chunk.byteLength; }
      // The stream can leave stray NUL characters in the text. They are never part of a page, so they are removed.
      resolve(new TextDecoder().decode(result).replace(/\0/g, ""));
    });
    const stream = renderToPipeableStream(React.createElement(App as React.ComponentType<{ initialPath?: string }>, { initialPath: path }), {
      onAllReady() { stream.pipe(output); },
      onShellError: reject,
      onError(error) { console.error(error); },
    });
  });
}
