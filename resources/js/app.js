Neutralino.filesystem.readFile('./.tmp/port.txt').then(port => {
    appData.port = port;
    
    const socket = new WebSocket('ws://localhost:' + port);
    appData.socket = socket;

    socket.onopen = () => {
        socket.send(JSON.stringify({
            action: 'gameList'
        }));
    }
    
    socket.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if(data.action === 'gameExecLocation') {
            enableApp();
            if(!data.data.canceled) {
                document.querySelector('#gameExecLocationBtn span').textContent = data.data.folder;
            }
        }
        if(data.action === 'gameExecutable') {
            enableApp();
            if(!data.data.canceled) {
                document.querySelector('#gameExecutableBtn span').textContent = data.data.file;
            }
        }
        if(data.action === 'gameIcon') {
            enableApp();
            if(!data.data.canceled) {
                document.querySelector('#gameIconBtn span').textContent = data.data.file;
            }
        }
        if(data.action === 'gameList') {
            newGame(data.data.name, data.data.description, data.data.icon);
        }
        if(data.action === 'gameExecLocationEdit') {
            enableApp();
            if(!data.data.canceled) {
                document.querySelector('#gameExecLocationEditBtn span').textContent = data.data.folder;
            }
        }
        if(data.action === 'gameExecutableEdit') {
            enableApp();
            if(!data.data.canceled) {
                document.querySelector('#gameExecutableEditBtn span').textContent = data.data.file;
            }
        }
        if(data.action === 'gameIconEdit') {
            enableApp();
            if(!data.data.canceled) {
                document.querySelector('#gameIconEditBtn span').textContent = data.data.file;
            }
        }
        if(data.action === 'gameInfoEdit') {
            enableApp();
            document.querySelector('#gameIconEditBtn span').textContent = data.data.icon;
            document.querySelector('#gameExecLocationEditBtn span').textContent = data.data.execDir;
            document.querySelector('#gameExecutableEditBtn span').textContent = data.data.executable;
        }
    };
});

document.querySelector('#addGameBtn').addEventListener('click', ()=>{
    let gameName = document.querySelector('#gameName').value;
    let gameIcon = document.querySelector('#gameIconBtn span').textContent;
    let gameExecDir = document.querySelector('#gameExecutableBtn span').textContent;
    let gameDir= document.querySelector('#gameExecLocationBtn span').textContent;
    
    appData.socket.send(JSON.stringify({
        action: 'addGame',
        data: {
            name: gameName,
            icon: gameIcon,
            executable: gameExecDir,
            execDir: gameDir
        }
    }));
});

function disableApp() {
    const overlay = document.getElementById('overlay');
    overlay.style.display = 'block'; // Show the overlay
    document.body.style.pointerEvents = 'none'; // Disable interactions
}

function enableApp() {
    const overlay = document.getElementById('overlay');
    overlay.style.display = 'none'; // Hide the overlay
    document.body.style.pointerEvents = 'auto'; // Enable interactions
}

function newGame(name, description, icon){
    const status = 'WIP';
    const li = document.createElement("li");
    li.className = "flex items-start justify-between p-4 rounded-md bg-gray-800 hover:bg-gray-700 transition-colors duration-200 cursor-pointer game";
    li.innerHTML = `
    <div class="flex items-start space-x-4">
        <img src="${icon}" alt="Game Icon" class="w-12 h-12 rounded-md flex-shrink-0" />
        <div>
        <h3 class="text-lg font-semibold">${name}</h3>
        <p class="text-sm text-gray-400 mt-1 max-w-md">${description}</p>
        </div>
    </div>
    <div class="flex items-center space-x-2 text-yellow-400 text-sm font-semibold">
        <i class="fas fa-circle"></i>
        <span>${status}</span>
    </div>
    `;

    li.addEventListener('click', ()=>{
        appData.socket.send(JSON.stringify({
            action: 'launch',
            data: {
                name: name
            }
        }));
    });

    li.addEventListener('contextmenu', (e)=>{
        e.preventDefault();

        showContextMenu(name, e.clientX, e.clientY);
    });

    document.querySelector('#gameList').append(li);
}

function showContextMenu(name, x, y){
    document.querySelector('#context-menu').style.display = '';
    document.querySelector('#menu-name').textContent = name;
    document.querySelector('#context-menu').style.left = x + 'px';
    document.querySelector('#context-menu').style.top = y + 'px';

    document.querySelector('#context-menu').setAttribute('data-editname', name);
}

function hideContextMenu(){
    document.querySelector('#context-menu').style.display = 'none';
}

var modalPopupDeleteConfirm = false;
var modalPopupEditConfirm = false;

document.addEventListener('click', (e)=>{
    if(!e.target.classList.contains('game')){
        hideContextMenu();
    }
    if(modalPopupDeleteConfirm && e.target.id == 'deleteModal' && e.target.id !== 'game-delete'){
        document.querySelector('#deleteModal').classList.add('opacity-0', 'pointer-events-none');
        modalPopupDeleteConfirm = false;
    }
    if(modalPopupEditConfirm && e.target.id == 'editGameModal'){
        document.querySelector('#editGameModal').classList.add('opacity-0', 'pointer-events-none');
        modalPopupEditConfirm = false;
    }
    if(e.target.id == 'close-delete'){
        document.querySelector('#deleteModal').classList.add('opacity-0', 'pointer-events-none');
        modalPopupDeleteConfirm = false;
    }
    if(e.target.id == 'cancelEditGame'){
        document.querySelector('#editGameModal').classList.add('opacity-0', 'pointer-events-none');
        modalPopupEditConfirm = false;
    }
});

document.addEventListener('contextmenu', (e)=>{
    e.preventDefault();
});


document.querySelector('#game-delete').addEventListener('click', ()=>{
    document.querySelector('#deleteModal').classList.remove('opacity-0', 'pointer-events-none');
    modalPopupDeleteConfirm = true;
    document.querySelector('#deleteConfirmText').textContent = 'Are you sure you want to delete '+document.querySelector('#context-menu').getAttribute('data-editname');
});

document.querySelector('#game-settings').addEventListener('click', ()=>{
    document.querySelector('#editGameModal').classList.remove('opacity-0', 'pointer-events-none');
    modalPopupEditConfirm = true;

    document.querySelector('#editGameTitle').textContent = 'Edit '+document.querySelector('#context-menu').getAttribute('data-editname');
    document.querySelector('#gameNameEdit').value = document.querySelector('#context-menu').getAttribute('data-editname');
    disableApp();
    appData.socket.send(JSON.stringify({
        action: 'gameInfoEdit',
        data: {
            name: document.querySelector('#context-menu').getAttribute('data-editname')
        }
    }));
});

document.querySelector('#confirm-delete').addEventListener('click', ()=>{
    appData.socket.send(JSON.stringify({
        action: 'delete',
        data: {
            name: document.querySelector('#context-menu').getAttribute('data-editname')
        }
    }));

    document.querySelector('#deleteModal').classList.add('opacity-0', 'pointer-events-none');
    modalPopupDeleteConfirm = false;
    window.location.reload();
});

document.querySelector('#editGameBtn').addEventListener('click', ()=>{
    let gameName = document.querySelector('#gameNameEdit').value;
    let gameIcon = document.querySelector('#gameIconEditBtn span').textContent;
    let gameExecDir = document.querySelector('#gameExecutableEditBtn span').textContent;
    let gameDir = document.querySelector('#gameExecLocationEditBtn span').textContent;
    
    appData.socket.send(JSON.stringify({
        action: 'editGame',
        data: {
            name: document.querySelector('#context-menu').getAttribute('data-editname'),
            nameUpdate: gameName,
            icon: gameIcon,
            executable: gameExecDir,
            execDir: gameDir
        }
    }));
});