"use client";

import type { ComponentPropsWithoutRef, MouseEvent } from "react";

function rememberCompany(event: MouseEvent<HTMLAnchorElement>) {
  if (event.defaultPrevented || event.button !== 0 || event.altKey ||
    event.ctrlKey || event.metaKey || event.shiftKey) return;

  const link = event.currentTarget;
  const company = link.closest(".letter-company");
  if (!company?.id || link.target || link.hasAttribute("download")) return;

  // WebKit can restore the last fragment instead of the saved scroll position.
  // Update the existing entry so Back takes one step, even from the contents.
  const fragment = `#${company.id}`;
  if (location.hash !== fragment) {
    history.replaceState(history.state, "", fragment);
  }
}

export function LetterCompanyLink(props: Omit<ComponentPropsWithoutRef<"a">, "onClick">) {
  return <a {...props} onClick={rememberCompany} />;
}
