declare module "pdf-parse" {
  interface PDFParseResult {
    text: string;
    [key: string]: unknown;
  }

  function pdfParse(
    data: Buffer | Uint8Array | ArrayBuffer,
    options?: unknown,
  ): Promise<PDFParseResult>;

  export default pdfParse;
}

// Optional: provide a very loose type for the Gemini client so TypeScript
// is satisfied even if the library types are not picked up in this project.
declare module "@google/generative-ai" {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  export class GoogleGenerativeAI {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    constructor(apiKey: string);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    getGenerativeModel(options: { model: string }): any;
  }
}

