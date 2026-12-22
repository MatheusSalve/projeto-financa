const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;

// Diretório de dados no AppData do usuário
const userDataPath = app.getPath('userData');
const dataPath = path.join(userDataPath, 'dados-financeiros.json');

function loadData() {
  if (fs.existsSync(dataPath)) {
    return fs.readFileSync(dataPath, 'utf-8');
  }
  return null;
}

function saveData(data) {
  if (data && data !== 'null') {
    fs.writeFileSync(dataPath, data, 'utf-8');
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 850,
    title: "Controle Financeiro 2027",
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    }
  });

  mainWindow.loadFile('index.html');

  mainWindow.webContents.on('did-finish-load', async () => {
    try {
      const savedData = loadData();
      if (savedData) {
        const safeData = savedData.replace(/'/g, "\\'");
        await mainWindow.webContents.executeJavaScript(`
          localStorage.setItem('cf27', '${safeData}');
          if (typeof render === 'function') render();
        `);
      }
    } catch (err) {
      console.error('Erro ao carregar dados iniciais:', err);
    }
  });
}

const menuTemplate = [
  {
    label: 'App',
    submenu: [
      { label: 'Recarregar', role: 'reload' },
      { label: 'Sair', role: 'quit' }
    ]
  },
  {
    label: 'Desenvolvedor',
    submenu: [
      { label: 'Ferramentas', role: 'toggleDevTools' }
    ]
  }
];

// Handlers para IPC
const { ipcMain } = require('electron');

ipcMain.on('save-data', (event, data) => {
  saveData(data);
});

ipcMain.handle('load-data', () => {
  return loadData();
});

app.whenReady().then(() => {
  createWindow();
  Menu.setApplicationMenu(Menu.buildFromTemplate(menuTemplate));
});

app.on('window-all-closed', async () => {
  // O salvamento agora é feito de forma proativa pelo renderer ou aqui no fechamento
  if (process.platform !== 'darwin') app.quit();
});
