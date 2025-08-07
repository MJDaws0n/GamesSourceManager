const { exec } = require('child_process');
const fs = require('fs');
const net = require('net');
const WebSocket = require('ws');
const { execFile } = require('child_process');
const path = require('path');
const mime = require('mime-types');

// Function to find an open port dynamically
function getOpenPort() {
	return new Promise((resolve, reject) => {
		const server = net.createServer();
		server.listen(0, () => {
			const port = server.address().port;
			server.close(() => resolve(port));
		});
		server.on('error', (err) => reject(err));
	});
}

// Start the WebSocket server with a dynamic open port
getOpenPort().then((chosenPort) => {
	// Write the chosen port to a file
	fs.writeFileSync('.tmp/port.txt', chosenPort.toString(), 'utf8');
	
	// Start Neutralino app (assuming it will read the port from the file)
	exec('neu run', (error, stdout, stderr) => {
		if (error) {
			process.exit(0);
		}
		process.exit(0);
	});
	
	// Set up WebSocket server on the chosen port
	const wss = new WebSocket.Server({ port: chosenPort });
	
	// When a WebSocket connection is established
	wss.on('connection', (ws) => {
		console.log(`New WebSocket connection on port ${chosenPort}`);
		
		// Receive messages from the client
		ws.on('message', async (message) => {
			const jsonData = JSON.parse(message);
			
			if(jsonData.action === 'gameExecLocation') {
				try {
					const folder = await selectFolder();

					if(folder === 'NOTHING') {
						ws.send(JSON.stringify({
							action: 'gameExecLocation',
							data: {
								canceled: true
							}
						}));
					} else{
						ws.send(JSON.stringify({
							action: 'gameExecLocation',
							data: {
								canceled: false,
								folder: folder
							}
						}));
					}
				} catch(error) {}
			}

			if(jsonData.action === 'gameExecutable') {
				try {
					const folder = await selectFile('Executable files (*.exe)|*.exe');

					if(folder === 'NOTHING') {
						ws.send(JSON.stringify({
							action: 'gameExecutable',
							data: {
								canceled: true
							}
						}));
					} else{
						ws.send(JSON.stringify({
							action: 'gameExecutable',
							data: {
								canceled: false,
								file: folder
							}
						}));
					}
				} catch(error) {}
			}

			if(jsonData.action === 'gameIcon') {
				try {
					const folder = await selectFile('Image files (*.png, *.jpg, *.jpeg, *.gif, *.bmp, *.webp, *.svg)|*.png;*.jpg;*.jpeg;*.gif;*.bmp;*.webp;*.svg');

					if(folder === 'NOTHING') {
						ws.send(JSON.stringify({
							action: 'gameIcon',
							data: {
								canceled: true
							}
						}));
					} else{
						ws.send(JSON.stringify({
							action: 'gameIcon',
							data: {
								canceled: false,
								file: folder
							}
						}));
					}
				} catch(error) {}
			}

			if(jsonData.action === 'gameExecLocationEdit') {
				try {
					const folder = await selectFolder();

					if(folder === 'NOTHING') {
						ws.send(JSON.stringify({
							action: 'gameExecLocationEdit',
							data: {
								canceled: true
							}
						}));
					} else{
						ws.send(JSON.stringify({
							action: 'gameExecLocationEdit',
							data: {
								canceled: false,
								folder: folder
							}
						}));
					}
				} catch(error) {}
			}

			if(jsonData.action === 'gameExecutableEdit') {
				try {
					const folder = await selectFile('Executable files (*.exe)|*.exe');

					if(folder === 'NOTHING') {
						ws.send(JSON.stringify({
							action: 'gameExecutableEdit',
							data: {
								canceled: true
							}
						}));
					} else{
						ws.send(JSON.stringify({
							action: 'gameExecutableEdit',
							data: {
								canceled: false,
								file: folder
							}
						}));
					}
				} catch(error) {}
			}

			if(jsonData.action === 'gameIconEdit') {
				try {
					const folder = await selectFile('Image files (*.png, *.jpg, *.jpeg, *.gif, *.bmp, *.webp, *.svg)|*.png;*.jpg;*.jpeg;*.gif;*.bmp;*.webp;*.svg');

					if(folder === 'NOTHING') {
						ws.send(JSON.stringify({
							action: 'gameIconEdit',
							data: {
								canceled: true
							}
						}));
					} else{
						ws.send(JSON.stringify({
							action: 'gameIconEdit',
							data: {
								canceled: false,
								file: folder
							}
						}));
					}
				} catch(error) {}
			}

			if(jsonData.action === 'addGame') {
				if (!fs.existsSync('./resources/settings.json')) {
					fs.writeFileSync(path, JSON.stringify({}));
				}

				const settings = fs.readFileSync('./resources/settings.json', 'utf8');
				const game = {
					name: jsonData.data.name,
					icon: jsonData.data.icon,
					executable: jsonData.data.executable,
					execDir: jsonData.data.execDir
				}

				var data;

				try {
					data = JSON.parse(settings);
					if(!data.games){
						data.games = [];
					}
					data.games.push(game);
				} catch(err){
					data = [];
					data.games = [];
					data.games.push(game);
				}

				fs.writeFileSync('./resources/settings.json', JSON.stringify(data));
			}
			
			if(jsonData.action === 'gameList') {
				if (!fs.existsSync('./resources/settings.json')) {
					fs.writeFileSync(path, JSON.stringify({}));
				}

				const settings = fs.readFileSync('./resources/settings.json', 'utf8');
				var data;

				try {
					data = JSON.parse(settings);
				} catch(err){
					data = [];
				}

				if(data.games){
					data.games.forEach(game => {
						if (!fs.existsSync(game.icon)) {
							//#region 
							const dataUrl = 'data:image/png;base64,iV'+
							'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'+
							'PbSfgvujl9e2fensaSdm5iR/0etPeAvBYq9PNY/tDu'+
							'wn4efTi+nYnp0ZPQQNYyBG9vQy4dxu2+M5lw77XX9P'+
							'aee/A+6OXNZCJ3BL+znZe/V7/0PwdYYTHW5psbtsf2'+
							'knAlOhFDWhj/hB+h/bq57qsnb83XdDKZHPc/tBGAt4'+
							'RvaSBbcPc8Du1V6/XT9p6vckhLUw21+0PTSegvN//X'+
							'+qdPBZ+x/bq5bquvT/Yr8RTDU825+0PzSZg/+jFDOk'+
							'N3BF+5/Za2nVmu6/X/VKjk819+0NzCfhxwpOUbVmBr'+
							'7Aw/C7utaRrTvtvObN2g78LlrD9oZkEPF/gW4Iu3tu'+
							'4MvyO7vXyay6npHkLt//R0IRL2f7QRAI+Hb2ERm3J6'+
							'T4jkNF1B8fzZ8P8B+3nwel4bmjgp1k+L/vpzTi+xiE'+
							'D/+vvs0/nXlM/ni2ZzGZszMosFz2ZKj3FH7ibW5iR+'+
							'vUl6zN7yGKV9NP/Pw3+KOBG31xT3bL1UJ8ZW+L2Bxj'+
							'htAFWe6nbX93zdp6obPsDjHA0C/pY60I+x/joSUtte'+
							'BuPDrD972Gj6IkPaaueXxl/J9tHT1Zqz5v5VZ/bf/p'+
							'wz1VmYpRDuXcpK/0NRzEheqJSu1blOz1v/uf4dIc+a'+
							'3aU3Zm22CMyT3MB+7r5VZJhXqO2Oyct9VNkx7iMY7g'+
							'7epmNG8eb+As2Zg2WZSF/4AFu52ZeiJ6WlNIIe3PpE'+
							'p8ce4qz2CJ6ipKWrIlXqa/Bjn98YcjKPMET3MNtzOB'+
							'a5kUvT9Ir+b/of/lc4PhfkgAAACV0RVh0ZGF0ZTpjc'+
							'mVhdGUAMjAyNS0wNC0xOVQyMDo0MzoyNSswMDowMF4'+
							'9fbsAAAAldEVYdGRhdGU6bW9kaWZ5ADIwMjUtMDQtM'+
							'TlUMjA6NDM6MjUrMDA6MDAvYMUHAAAAKHRFWHRkYXR'+
							'lOnRpbWVzdGFtcAAyMDI1LTA0LTE5VDIwOjQzOjI1K'+
							'zAwOjAweHXk2AAAAABJRU5ErkJggg==';
							//#endregion

							ws.send(JSON.stringify({ action: 'gameList', data: { name: game.name, description: game.description, icon: dataUrl }}));
						} else{
							const mimeType = mime.lookup(game.icon);
							const base64 = fs.readFileSync(game.icon).toString('base64');
							const dataUrl = `data:${mimeType};base64,${base64}`;
							ws.send(JSON.stringify({ action: 'gameList', data: { name: game.name, description: game.description, icon: dataUrl }}));
						}
					});
				}
			}

			if(jsonData.action === 'launch'){
				const gameName = jsonData.data.name;

				if (!fs.existsSync('./resources/settings.json')) {
					fs.writeFileSync(path, JSON.stringify({}));
				}

				const settings = fs.readFileSync('./resources/settings.json', 'utf8');
				var data;

				try {
					data = JSON.parse(settings);
				} catch(err){
					data = [];
				}

				if(data.games){
					data.games.forEach(game => {
						if(game.name === gameName){
							const gameExecutable = game.executable;
							const gameExecDir = game.execDir;

							if (!fs.existsSync(gameExecutable)) {
								ws.send(JSON.stringify({ action: 'error', data: { message: `Game executable not found: ${gameExecutable}` }}));
								return;
							}
							if (!fs.existsSync(gameExecDir)) {
								ws.send(JSON.stringify({ action: 'error', data: { message: `Game executable directory not found: ${gameExecutable}` }}));
								return;
							}

							execFile(gameExecutable, { cwd: gameExecDir }, (err) => {
								ws.send(JSON.stringify({ action: 'error', data: { message: `Game closed or crashed: ${gameExecutable}` }}));
							});
						}
					});
				}
			}

			if(jsonData.action === 'gameInfoEdit'){
				const gameName = jsonData.data.name;

				if (!fs.existsSync('./resources/settings.json')) {
					fs.writeFileSync(path, JSON.stringify({}));
				}

				const settings = fs.readFileSync('./resources/settings.json', 'utf8');
				var data;

				try {
					data = JSON.parse(settings);
				} catch(err){
					data = [];
				}

				if(data.games){
					data.games.forEach(game => {
						if(game.name === gameName){
							ws.send(JSON.stringify({ action: 'gameInfoEdit', data: { name: game.name, description: game.description, icon: game.icon, executable: game.executable, execDir: game.execDir }}));
						}
					});
				}
			}

			if(jsonData.action === 'delete'){
				const gameName = jsonData.data.name;

				if (!fs.existsSync('./resources/settings.json')) {
					fs.writeFileSync(path, JSON.stringify({}));
				}

				const settings = fs.readFileSync('./resources/settings.json', 'utf8');
				var data;

				try {
					data = JSON.parse(settings);
				} catch(err){
					data = [];
				}

				const newGames = [];
				if(data.games){
					data.games.forEach(game => {
						if(game.name !== gameName){
							newGames.push(game)
						}
					});
				}

				data.games = newGames;

				fs.writeFileSync('./resources/settings.json', JSON.stringify(data));
			}

			if(jsonData.action === 'editGame'){
				const gameName = jsonData.data.name;

				if (!fs.existsSync('./resources/settings.json')) {
					fs.writeFileSync(path, JSON.stringify({}));
				}

				const settings = fs.readFileSync('./resources/settings.json', 'utf8');
				var data;

				try {
					data = JSON.parse(settings);
				} catch(err){
					data = [];
				}

				const newGames = [];
				if(data.games){
					data.games.forEach(game => {
						if(game.name !== gameName){
							newGames.push(game)
						} else{
							game.name = jsonData.data.nameUpdate;
							game.icon = jsonData.data.icon;
							game.executable = jsonData.data.executable;
							game.execDir = jsonData.data.execDir;
							newGames.push(game)
						}
					});
				}

				data.games = newGames;

				fs.writeFileSync('./resources/settings.json', JSON.stringify(data));
			}
		});
		
		// Handle WebSocket connection close
		ws.on('close', () => {
			console.log('WebSocket connection closed');
		});
	});
	
	console.log(`WebSocket server running on ws://localhost:${chosenPort}`);
}).catch((err) => {
	console.error('Error finding an open port:', err);
});

function selectFile(allowed) {
	return new Promise((resolve, reject) => {
		const dialogPath = './resources/FileDialog.exe';
		const args = [
			'Open',
			'~Game Exectuable',
			'ThisPC',
			allowed
		  ];
		
		execFile(dialogPath, args, (error, stdout) => {
		  if (error) {
			console.error(`Error: ${error.message}`);
			return;
		  }
		  const selectedFile = stdout.trim().slice(1, -1);
		  if (!selectedFile) {
			resolve('NOTHING');
			return;
		  }
		  resolve(selectedFile);
		});
	});
}
function selectFolder() {
	return new Promise((resolve, reject) => {
		const dialogPath = './resources/FileDialog.exe';
		const args = [
			'Folder',
			'~Game Exectuable Folder (Usually the same as the game\'s executable)',
			'ThisPC'
		  ];
	  
		execFile(dialogPath, args, (error, stdout) => {
		  if (error) {
			console.error(`Error: ${error.message}`);
			reject(error);
			return;
		  }
		  const selectedFolder = stdout.trim().slice(1, -1);  // Clean up extra quotes
		  if (!selectedFolder) {
			resolve('NOTHING');
			return;
		  }
		  resolve(selectedFolder);
		});
	});
}