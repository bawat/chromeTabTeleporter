// content.js

// Create the trigger zone
const zone = document.createElement('div');
zone.id = 'teleport-zone';
zone.innerHTML = "<span>➔</span>";
document.body.appendChild(zone);

let isDragging = false;

// Simple logic: If user clicks the zone, it sends.
// OR: If user drags anything into this zone.

zone.addEventListener('click', () => {
    chrome.runtime.sendMessage({ type: 'DRAG_TRIGGER' });
    zone.classList.add('active');
    setTimeout(() => zone.classList.remove('active'), 1000);
});

// Handle Drag entering the zone
zone.addEventListener('dragenter', (e) => {
    zone.classList.add('hover');
});

zone.addEventListener('dragleave', (e) => {
    zone.classList.remove('hover');
});

// If an item is dropped here (link, text, etc), treat it as a trigger
zone.addEventListener('drop', (e) => {
    e.preventDefault();
    zone.classList.remove('hover');
    chrome.runtime.sendMessage({ type: 'DRAG_TRIGGER' });
});

// To allow dragging "The Page" isn't really possible, 
// but we can detect if the mouse hits the edge with a specific key held?
// Let's stick to the Click/Drop zone for reliability.