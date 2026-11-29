import React from "react";
import { renderToPipeableStream } from "react-dom/server";
// @ts-expect-error Node's stream types are supplied by the SSR runtime.
import { PassThrough } from "node:stream";
import App from "./app/App";
import "./styles/index.css";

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
      resolve(new TextDecoder().decode(result));
    });
    const stream = renderToPipeableStream(React.createElement(App as React.ComponentType<{ initialPath?: string }>, { initialPath: path }), {
      onAllReady() { stream.pipe(output); },
      onShellError: reject,
      onError(error) { console.error(error); },
    });
  });
}
