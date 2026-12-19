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
      nodeIntegration: true,
      contextIsolation: false,
    }
  });

  mainWindow.loadFile('index.html');

  mainWindow.webContents.on('did-finish-load', () => {
    const savedData = loadData();
    if (savedData) {
      // Escapa as aspas simples para injetar com segurança no JS do navegador
      const safeData = savedData.replace(/'/g, "\\'");
      mainWindow.webContents.executeJavaScript(`
        localStorage.setItem('cf27', '${safeData}');
        if (typeof render === 'function') render();
      `);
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

app.whenReady().then(() => {
  createWindow();
  Menu.setApplicationMenu(Menu.buildFromTemplate(menuTemplate));
});

app.on('window-all-closed', async () => {
  try {
    const data = await mainWindow.webContents.executeJavaScript(`localStorage.getItem('cf27')`);
    saveData(data);
  } catch (err) {
    console.error('Erro ao salvar dados:', err);
  }
  if (process.platform !== 'darwin') app.quit();
});
