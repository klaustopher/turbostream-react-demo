declare module "@hotwired/turbo" {
  export const StreamActions: Record<string, (this: StreamElement) => void>;
  export function renderStreamMessage(html: string): void;

  export interface StreamElement extends HTMLElement {
    target: string;
    targets: string;
    templateContent: DocumentFragment;
    targetElements: Element[];
    getAttribute(name: string): string | null;
  }
}
