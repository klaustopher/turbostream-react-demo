import { type ComponentType, StrictMode, useState, useEffect } from "react";
import { type Root, createRoot } from "react-dom/client";
import { StreamActions, renderStreamMessage } from "@hotwired/turbo";

type Props = Record<string, unknown>;

const roots = new WeakMap<Element, Root>();

// --- Mounting ---

export function mountComponent(elementId: string, Component: ComponentType<any>): void {
  const el = document.getElementById(elementId);
  if (!el || el.hasAttribute("data-react-mounted")) return;

  let initialProps: Props = {};
  const propsJson = el.dataset.reactProps;
  if (propsJson) {
    try {
      initialProps = JSON.parse(propsJson);
    } catch (e) {
      console.error("[react-turbo] Failed to parse data-react-props:", e);
      return;
    }
  }

  const root = createRoot(el);
  roots.set(el, root);
  el.setAttribute("data-react-mounted", "");

  root.render(
    <StrictMode>
      <TurboStreamBridge element={el} component={Component} initialProps={initialProps} />
    </StrictMode>
  );
}

// --- Bridge component ---
// Holds props in state and listens for custom events on its DOM element.
// The turbo stream action dispatches events; this component picks them up.
// No registry — the DOM element IS the communication channel.

function TurboStreamBridge({
  element,
  component: Component,
  initialProps,
}: {
  element: HTMLElement;
  component: ComponentType<any>;
  initialProps: Props;
}) {
  const [props, setProps] = useState(initialProps);

  useEffect(() => {
    const itemHandler = (e: Event) => {
      const { collection, itemId, updates } = (e as CustomEvent).detail;

      setProps((prev) => {
        const arr = prev[collection];
        if (!Array.isArray(arr)) {
          console.error(`[react-turbo] prop "${collection}" is not an array`);
          return prev;
        }

        const next = {
          ...prev,
          [collection]: arr.map((existing: any) =>
            String(existing.id) === itemId ? { ...existing, ...updates } : existing
          ),
        };

        // Keep DOM attribute in sync for Turbo page cache
        element.dataset.reactProps = JSON.stringify(next);

        return next;
      });
    };

    const updateHandler = (e: Event) => {
      const updates = (e as CustomEvent).detail as Record<string, string>;

      setProps((prev) => {
        const next = { ...prev, ...updates };
        element.dataset.reactProps = JSON.stringify(next);
        return next;
      });
    };

    element.addEventListener("react-turbo:update-item", itemHandler);
    element.addEventListener("react-turbo:update", updateHandler);
    return () => {
      element.removeEventListener("react-turbo:update-item", itemHandler);
      element.removeEventListener("react-turbo:update", updateHandler);
    };
  }, [element]);

  return <Component {...props} />;
}

// --- Cleanup ---

function unmountAll(): void {
  document.querySelectorAll("[data-react-mounted]").forEach((el) => {
    roots.get(el)?.unmount();
    roots.delete(el);
    el.removeAttribute("data-react-mounted");
  });
}

// --- Turbo Stream action ---
// Knows nothing about React. Just dispatches a DOM event on the target element.

const BASE_ATTRS = new Set(["action", "target", "targets"]);
const ITEM_ATTRS = new Set([...BASE_ATTRS, "collection", "item-id"]);

function registerStreamActions(): void {
  // Merge attributes into top-level props
  StreamActions.react_update = function () {
    if (!this.target) {
      console.error("[react-turbo] react_update requires a target");
      return;
    }

    const targetEl = document.getElementById(this.target);
    if (!targetEl) {
      console.error(`[react-turbo] No element found with id "${this.target}"`);
      return;
    }

    const updates: Record<string, string> = {};
    for (const attr of this.attributes) {
      if (!BASE_ATTRS.has(attr.name)) {
        updates[attr.name] = attr.value;
      }
    }

    targetEl.dispatchEvent(
      new CustomEvent("react-turbo:update", { detail: updates })
    );
  };

  // Merge attributes into a specific item in a collection prop
  StreamActions.react_update_item = function () {
    const collection = this.getAttribute("collection");
    const itemId = this.getAttribute("item-id");

    if (!this.target || !collection || !itemId) {
      console.error("[react-turbo] react_update_item requires target, collection, and item-id");
      return;
    }

    const targetEl = document.getElementById(this.target);
    if (!targetEl) {
      console.error(`[react-turbo] No element found with id "${this.target}"`);
      return;
    }

    const updates: Record<string, string> = {};
    for (const attr of this.attributes) {
      if (!ITEM_ATTRS.has(attr.name)) {
        updates[attr.name] = attr.value;
      }
    }

    targetEl.dispatchEvent(
      new CustomEvent("react-turbo:update-item", {
        detail: { collection, itemId, updates },
      })
    );
  };
}

// --- Fetch helper ---

export async function turboStreamFetch(url: string, method: string = "POST"): Promise<void> {
  const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute("content");

  const response = await fetch(url, {
    method,
    headers: {
      "Accept": "text/vnd.turbo-stream.html",
      "X-CSRF-Token": csrfToken || "",
    },
  });

  if (response.ok) {
    const html = await response.text();
    renderStreamMessage(html);
  }
}

// --- Init ---

export function initReactTurbo(): void {
  registerStreamActions();
  document.addEventListener("turbo:before-render", () => unmountAll());
  document.addEventListener("turbo:before-cache", () => unmountAll());
}
