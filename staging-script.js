/**
 * ForwardX Feedback Tool - Staging Script
 *
 * Voeg dit script toe aan je staging websites om tekst-extractie
 * mogelijk te maken in de ForwardX Feedback Tool.
 *
 * Gebruik:
 * <script src="https://jouw-domein.nl/staging-script.js"></script>
 *
 * Plaats dit script voor de </body> tag.
 */

(function() {
  'use strict';

  // Listen for messages from the feedback tool
  window.addEventListener('message', function(event) {
    // Check if it's a request from our feedback tool
    if (event.data && event.data.type === 'FORWARDX_GET_TEXT') {
      const x = event.data.x;
      const y = event.data.y;

      // Find element at position
      const element = document.elementFromPoint(x, y);

      if (element) {
        let text = '';

        // Get text content based on element type
        if (element.tagName === 'IMG') {
          // For images, get alt text or nearby caption
          text = element.alt || element.title || '[Afbeelding]';
        } else if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
          // For form elements, get value or placeholder
          text = element.value || element.placeholder || '';
        } else {
          // For other elements, get direct text content
          // Try to get just the text of this element, not children
          const clone = element.cloneNode(true);

          // Remove child elements to get only direct text
          const children = clone.querySelectorAll('*');
          children.forEach(child => {
            if (child.children.length === 0) {
              // Keep leaf nodes
            } else {
              child.remove();
            }
          });

          text = element.innerText || element.textContent || '';

          // Trim and limit length
          text = text.trim().substring(0, 200);

          // If text is too long or empty, try to get more specific text
          if (!text || text.length > 100) {
            // Get just the first text node
            const walker = document.createTreeWalker(
              element,
              NodeFilter.SHOW_TEXT,
              null,
              false
            );

            const firstTextNode = walker.nextNode();
            if (firstTextNode && firstTextNode.textContent.trim()) {
              text = firstTextNode.textContent.trim().substring(0, 100);
            }
          }
        }

        // Send text back to feedback tool
        if (window.parent !== window) {
          window.parent.postMessage({
            type: 'FORWARDX_TEXT_SELECTED',
            text: text,
            tagName: element.tagName,
            className: element.className
          }, '*');
        }
      }
    }
  });

  // Add visual feedback when hovering (optional, can be removed)
  let hoverStyle = null;

  function addHoverStyles() {
    if (hoverStyle) return;

    hoverStyle = document.createElement('style');
    hoverStyle.textContent = `
      .forwardx-hover {
        outline: 2px solid #f97316 !important;
        outline-offset: 2px !important;
        cursor: crosshair !important;
      }
    `;
    document.head.appendChild(hoverStyle);
  }

  // Check if we're in an iframe (feedback tool context)
  if (window.parent !== window) {
    addHoverStyles();

    // Notify parent that script is loaded
    window.parent.postMessage({
      type: 'FORWARDX_SCRIPT_LOADED',
      url: window.location.href
    }, '*');

    console.log('✅ ForwardX Feedback Script loaded');
  }
})();
