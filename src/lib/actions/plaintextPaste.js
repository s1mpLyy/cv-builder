/**
 * Svelte attachment for contenteditable elements: forces pasted content to be
 * inserted as plain text. Without this, `bind:innerHTML` would accept arbitrary
 * pasted markup/scripts — an XSS surface.
 *
 * Usage: <p contenteditable {@attach plaintextPaste} bind:innerHTML={...} />
 */
export function plaintextPaste(node) {
  function onPaste(event) {
    event.preventDefault();
    const text = (event.clipboardData || window.clipboardData).getData(
      "text/plain"
    );
    document.execCommand("insertText", false, text);
  }

  node.addEventListener("paste", onPaste);
  return () => node.removeEventListener("paste", onPaste);
}
