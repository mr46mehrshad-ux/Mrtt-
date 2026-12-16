const { app, BrowserWindow, Menu } = require("electron");
const path = require("path");
function createWindow() {
  Menu.setApplicationMenu(null);
  const win = new BrowserWindow({ width: 1200, height: 800, autoHideMenuBar: true });
  win.loadFile(path.join(__dirname, "..", "dist", "index.html"));
}
app.whenReady().then(createWindow);
app.on("window-all-closed", () => app.quit());
