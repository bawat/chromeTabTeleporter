// options.js
document.getElementById('save').addEventListener('click', () => {
  const url = document.getElementById('serverUrl').value;
  chrome.storage.local.set({ serverUrl: url }, () => {
    document.getElementById('status').innerText = 'Saved. Reload extension to reconnect.';
    chrome.runtime.sendMessage({ type: 'CONNECT' });
  });
});

chrome.storage.local.get(['serverUrl'], (result) => {
  if (result.serverUrl) document.getElementById('serverUrl').value = result.serverUrl;
});