How to Install and Use
Start the Server:

On Computer A, run node server.js.

Note Computer A's IPv4 using ipconfig (e.g., 192.168.1.50).

Install Extension (On Both Computers):

Go to chrome://extensions.

Enable "Developer Mode" (top right).

Click "Load Unpacked" and select the tab-teleporter folder.

Configure (On Both Computers):

Right-click the extension icon -> Options.

Enter ws://192.168.1.50:8080.

Click Save.

[Optional] Install the server as a service

NSSM is a lightweight, widely used, and reliable open-source utility that wraps any executable (like node.exe) and runs it as a Windows Service.

1. Download NSSM
Download the latest version of NSSM (usually a ZIP file) from the official website.

Unzip the file. Inside, you'll find an nssm.exe file (choose the one from the win64 directory if your OS is 64-bit).

Move nssm.exe to a permanent location, such as C:\nssm\nssm.exe.

2. Configure Your Service
You will install the service using the command prompt. Make sure you know the full path to your Node.js executable and your server script.

Node.js Path: Typically C:\Program Files\nodejs\node.exe (or wherever you installed it).

Server Path: The location of your Node.js server script (e.g., C:\TabTeleporter\server.js).

Open an Administrative Command Prompt or PowerShell and run the following command:

Bash

"C:\nssm\nssm.exe" install TabTeleporterService
This will open a graphical user interface (GUI) window.

3. NSSM Configuration Steps
In the NSSM GUI, fill out the three main tabs:

A. Details Tab (Mandatory)
Field	Value	Explanation
Path	C:\Program Files\nodejs\node.exe	The path to the Node.js runtime executable.
Startup directory	C:\TabTeleporter\	The directory where your server.js file is located.
Arguments	server.js	The name of your Node.js server file.

Export to Sheets

B. LogOn Tab (Recommended)
Field	Value	Explanation
Local System account	Selected	Runs the service using the built-in system account (good for reliability).

Export to Sheets

C. I/O Tab (Optional, but useful for debugging)
This tells the service manager where to write your server's console output and errors.

Field	Value	Explanation
Output (stdout)	C:\TabTeleporter\server_log.log	Records successful PINGs and connection messages.
Error (stderr)	C:\TabTeleporter\server_error.log	Records any Node.js startup or runtime errors.

Export to Sheets

4. Install and Start the Service
Click Install Service.

Once installed, open the Windows Services Manager (type services.msc in the Run dialog).

Find your service named TabTeleporterService.

Right-click the service and select Start.
