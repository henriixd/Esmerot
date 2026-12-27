const{app,BrowserWindow,shell,Menu}=require('electron'),path=require('path');
app.setAppUserModelId('online.esmerot.jogo');let w;
if(!app.requestSingleInstanceLock())app.quit();else{
app.on('second-instance',()=>{if(w){if(w.isMinimized())w.restore();w.focus()}});
app.whenReady().then(()=>{Menu.setApplicationMenu(null);w=new BrowserWindow({width:1280,height:800,minWidth:480,minHeight:520,title:'Esmerot',backgroundColor:'#000000',icon:path.join(__dirname,'icon.png'),webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,devTools:false}});
w.loadFile(path.join(__dirname,'shell','index.html'));
w.webContents.setWindowOpenHandler(({url})=>{if(url.startsWith('https://'))shell.openExternal(url);return{action:'deny'}});w.webContents.on('will-navigate',e=>e.preventDefault());
w.webContents.on('before-input-event',(e,i)=>{if(i.type=='keyDown'&&i.key=='F11'){w.setFullScreen(!w.isFullScreen());e.preventDefault()}})});
app.on('window-all-closed',()=>app.quit())}
