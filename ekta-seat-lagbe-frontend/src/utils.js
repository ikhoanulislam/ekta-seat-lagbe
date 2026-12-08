// Plain JavaScript utility consumed by TypeScript.
export function installExternalLinkSafety() {
  const links = document.querySelectorAll('a[target="_blank"]');
  links.forEach(link => link.setAttribute('rel', 'noopener noreferrer'));
}
