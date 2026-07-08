const path = require('path');
const Module = require('module');

// Add the project's node_modules to the require.path
const projectRoot = path.join(__dirname, '..');
const nodeModulesPath = path.join(projectRoot, 'node_modules');
Module.globalPaths.push(nodeModulesPath);

console.log('Module.globalPaths:', Module.globalPaths);
console.log('Attempting to require electron...');

try {
  const electron = require('electron');
  console.log('Electron module loaded! Type:', typeof electron);
  console.log('Electron exports:', Object.keys(electron).slice(0, 10));
  
  const { app, BrowserWindow } = electron;
  console.log('app:', typeof app);
  console.log('BrowserWindow:', typeof BrowserWindow);
  
  let mainWindow;

  function createWindow() {
    mainWindow = new BrowserWindow({
      width: 1024,
      height: 768,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
      }
    });

    if (process.env.NODE_ENV === 'development') {
      mainWindow.loadURL('http://localhost:5173');
      mainWindow.webContents.openDevTools();
    } else {
      mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    }

    mainWindow.on('closed', () => {
      mainWindow = null;
    });
  }

  app.on('ready', createWindow);

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });

  app.on('activate', () => {
    if (mainWindow === null) {
      createWindow();
    }
  });
} catch (e) {
  console.error('Failed to load electron:', e.message);
  console.error('Stack:', e.stack);
  process.exit(1);
}
