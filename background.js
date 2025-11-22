// background.js
let socket = null;
let serverUrl = null;

// Function to check if it's a YouTube watch page
function isYouTubeVideo(url) {
    return url.includes("youtube.com/watch") || url.includes("youtu.be/");
}

// Function to be injected into the YouTube page to get the current time
function getCurrentYouTubeTime() {
    try {
        const video = document.querySelector('video');
        if (video) {
            return video.currentTime;
        }
    } catch (e) {
        return 0;
    }
    return 0;
}

// Helper function to handle sending the WebSocket payload
function sendPayload(url, originalTabId) {
    const payload = {
        type: 'OPEN_REQUEST',
        url: url,
        originalTabId: originalTabId,
        senderId: chrome.runtime.id // Unique ID for tracking
    };
    socket.send(JSON.stringify(payload));
    console.log("Sent move request for", url);
}

// Handles the logic for sending a tab (from context menu or drag trigger)
function sendTab(tab) {
    if (!socket || socket.readyState !== WebSocket.OPEN) {
        console.log("Socket not connected");
        return;
    }

    // 1. Check if it's a YouTube video
    if (isYouTubeVideo(tab.url)) {
        // Use scripting to get the current time
        chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: getCurrentYouTubeTime
        }, (results) => {
            const timeInSeconds = (results && results[0] && results[0].result) ? results[0].result : 0;
            let urlToSend = tab.url;
            
            // Clean existing timestamps before adding a new one
            urlToSend = urlToSend.replace(/([?&])t=\d+s(&|$)/, '$1');
            urlToSend = urlToSend.replace(/[?&]$/, ''); 

            if (timeInSeconds > 0) {
                const separator = urlToSend.includes('?') ? '&' : '?';
                urlToSend += `${separator}t=${Math.floor(timeInSeconds)}s`;
            }
            
            sendPayload(urlToSend, tab.id);
        });
    } else {
        // Non-YouTube tab: send original URL
        sendPayload(tab.url, tab.id);
    }
}


// ------------------ WebSocket & Connection Logic ------------------

function connect() {
  chrome.storage.local.get(['serverUrl'], (res) => {
    if (res.serverUrl) {
      serverUrl = res.serverUrl;
      
      if (socket) socket.close();
      
      socket = new WebSocket(serverUrl);
      socket.onopen = () => console.log("Connected to Teleporter Relay");
      
      socket.onmessage = (event) => {
        const msg = JSON.parse(event.data);
        handleMessage(msg);
      };

      socket.onclose = () => {
        console.log("Connection closed. Attempting reconnect in 5s.");
        setTimeout(connect, 5000); 
      };
      
      socket.onerror = (error) => console.error("WebSocket Error:", error);
      
    } else {
      console.log("Server URL not set. Check options page.");
    }
  });
}

connect();

// ------------------ Chrome API Listeners ------------------

// 2. Create Context Menu
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.remove("send-tab", () => {
    if (chrome.runtime.lastError) {
        // Ignore error if item didn't exist
    }
    chrome.contextMenus.create({
      id: "send-tab",
      title: "Move to other computer",
      // FIX: Use 'page' (default) since 'tab' is unsupported.
      contexts: ["page"]
    });
  });
});

// 3. Handle User Action (Context Menu Click)
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "send-tab") {
    sendTab(tab);
  }
});

// Listen for messages from Content Script (The Drag Trigger)
chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
  if (req.type === 'DRAG_TRIGGER' && sender.tab) {
    sendTab(sender.tab);
  }
  if (req.type === 'CONNECT') connect(); 
});


// ------------------ Incoming Message Handler ------------------

function handleMessage(msg) {
  if (msg.type === 'OPEN_REQUEST') {
    // Open the tab
    chrome.tabs.create({ url: msg.url, active: true }, (newTab) => {
      if (newTab && socket) {
        socket.send(JSON.stringify({
          type: 'ACK_SUCCESS',
          originalTabId: msg.originalTabId
        }));
      } else {
        console.error("Failed to open tab.", chrome.runtime.lastError);
      }
    });
  } 
  
  else if (msg.type === 'ACK_SUCCESS') {
    // The other computer opened it. Close ours.
    chrome.tabs.remove(msg.originalTabId, () => {
        if (chrome.runtime.lastError) {
             console.log("Tab cleanup error:", chrome.runtime.lastError.message);
        }
    });
  }
}

// Keep-alive
setInterval(() => {
    if(socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({type: 'PING'}));
    }
}, 20000);