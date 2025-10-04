document.addEventListener('DOMContentLoaded', () => {
    const introScreen = document.getElementById('intro-screen');
    const mainContent = document.getElementById('main-content');
    const startButton = document.getElementById('start-button');
    const mazeGameSection = document.getElementById('maze-game-section'); // Mudado para Labirinto
    const winScreen = document.getElementById('win-screen'); // Tela de vitória do Labirinto
    const discoverTruthButton = document.getElementById('discover-truth-button'); // Botão de vitória
    const postsContainer = document.querySelector('.posts-container');
    const controls = document.getElementById('controls'); // Controles do Labirinto
    const particleEmitter = document.getElementById('particle-emitter'); // Elemento para as partículas

    const postsContent = [
        '"Fingir que não vi é mais fácil."',
        '"Quem pensa diferente merece nada."',
        '"Desculpa, estou ocupado demais com a minha vida."',
        '"Você está errado, minha opinião que importa."',
        '"Curtidas valem mais que abraço."'
    ];

    let gameInjected = false;

    // --- FUNÇÕES DE TRANSIÇÃO DE TELA ---
    startButton.addEventListener('click', () => {
        introScreen.classList.remove('active');
        setTimeout(() => {
            introScreen.style.display = 'none';
            mainContent.style.display = 'flex';
            setTimeout(() => {
                mainContent.classList.add('active');
                injectPosts();
                setupCrackedHearts();
                createRedParticles(10); // NOVO: Cria poucas partículas vermelhas (ex: 10)
                setTimeout(() => injectMazeGame(), 1000); // INJETA LABIRINTO
            }, 50);
        }, 800);
    });

    function injectPosts() {
        postsContent.forEach((content, index) => {
            const postDiv = document.createElement('div');
            postDiv.className = 'post';
            const p = document.createElement('p');
            p.textContent = content;
            postDiv.appendChild(p);
            postsContainer.appendChild(postDiv);
            setTimeout(() => {
                postDiv.style.opacity = 1;
                postDiv.style.transform = 'translateY(0)';
            }, 300 + index * 100);
        });
    }

    function setupCrackedHearts() {
        const heartChar = '💔';
        for (let i = 0; i < 8; i++) {
            const heart = document.createElement('div');
            heart.className = 'cracked-heart';
            heart.textContent = heartChar;
            heart.style.left = `${Math.random() * 100}vw`;
            heart.style.animationDelay = `${Math.random() * 10}s`;
            mainContent.appendChild(heart);
        }
    }

    // NOVO: Função para criar partículas vermelhas
    function createRedParticles(count) {
        for (let i = 0; i < count; i++) {
            const particle = document.createElement('div');
            particle.className = 'red-particle';
            particle.style.left = `${Math.random() * 100}vw`;
            particle.style.top = `${Math.random() * 100}vh`;
            particle.style.animationDuration = `${Math.random() * 5 + 5}s`; // Duração entre 5 e 10 segundos
            particle.style.animationDelay = `${Math.random() * 5}s`; // Atraso aleatório
            particleEmitter.appendChild(particle);
        }
    }


    // --- LÓGICA DO JOGO DE LABIRINTO (LABIRINTO CLÁSSICO) ---
    const canvas = document.getElementById('mazeCanvas');
    const ctx = canvas.getContext('2d');

    const mazeGridSize = 9; 
    const mazeSize = mazeGridSize * 2 + 1; 
    const cellSize = canvas.width / mazeSize; 
    let maze = [];
    let player = { x: 1, y: 1, size: cellSize * 0.7 }; 
    let heart = { x: mazeSize - 2, y: mazeSize - 2 }; 

    function generateMaze() {
        maze = [];
        for (let y = 0; y < mazeSize; y++) {
            maze[y] = new Array(mazeSize).fill('w');
        }

        function carvePath(x, y) {
            maze[y][x] = 'p'; 
            
            const allDirections = [
                { dx: 2, dy: 0, wx: x + 1, wy: y }, 
                { dx: -2, dy: 0, wx: x - 1, wy: y }, 
                { dx: 0, dy: 2, wx: x, wy: y + 1 }, 
                { dx: 0, dy: -2, wx: x, wy: y - 1 }  
            ];

            let goalOriented = [];
            let nonGoalOriented = [];

            for (const dir of allDirections) {
                if (dir.dx > 0 || dir.dy > 0) { 
                    goalOriented.push(dir);
                } else {
                    nonGoalOriented.push(dir);
                }
            }

            // Garante que o Labirinto não seja muito fácil/direto
            goalOriented = shuffle(goalOriented);
            nonGoalOriented = shuffle(nonGoalOriented);

            const directions = goalOriented.concat(nonGoalOriented); 
            
            for (const dir of directions) {
                const newX = x + dir.dx;
                const newY = y + dir.dy;

                if (newX > 0 && newX < mazeSize - 1 && newY > 0 && newY < mazeSize - 1 && maze[newY][newX] === 'w') {
                    maze[dir.wy][dir.wx] = 'p'; 
                    carvePath(newX, newY);
                }
            }
        }

        function shuffle(array) {
            for (let i = array.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [array[i], array[j]] = [array[j], array[i]];
            }
            return array;
        }

        carvePath(1, 1);
        
        maze[player.y][player.x] = 'p';
        maze[heart.y][heart.x] = 'p';
    }

    function drawMaze() {
        // Cores hardcoded para evitar dependência de variáveis que sumiram
        const wallColor = '#333333'; 
        const pathColor = '#111111'; 

        for (let y = 0; y < mazeSize; y++) {
            for (let x = 0; x < mazeSize; x++) {
                ctx.fillStyle = (maze[y][x] === 'w') ? wallColor : pathColor;
                ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
            }
        }
    }

    function drawPlayer() {
        const playerColor = '#ffcc00'; 
        ctx.fillStyle = playerColor;
        const playerX = player.x * cellSize + cellSize / 2;
        const playerY = player.y * cellSize + cellSize / 2;
        ctx.beginPath();
        ctx.arc(playerX, playerY, player.size / 2, 0, Math.PI * 2);
        ctx.fill();
    }

    function drawHeart() {
        const heartColor = '#ff3333'; 
        ctx.fillStyle = heartColor;
        const heartX = heart.x * cellSize + cellSize / 2;
        const heartY = heart.y * cellSize + cellSize / 2;
        
        // Desenha um coração simples
        ctx.beginPath();
        ctx.moveTo(heartX, heartY + player.size * 0.7); 
        ctx.bezierCurveTo(
            heartX + player.size, heartY + player.size * 0.2,
            heartX + player.size * 0.8, heartY - player.size * 0.8,
            heartX, heartY - player.size * 0.4
        );
        ctx.bezierCurveTo(
            heartX - player.size * 0.8, heartY - player.size * 0.8,
            heartX - player.size, heartY + player.size * 0.2,
            heartX, heartY + player.size * 0.7
        );
        ctx.fill();
    }

    function checkWin() {
        if (player.x === heart.x && player.y === heart.y) {
            winScreen.style.display = 'block';
            mazeGameSection.style.boxShadow = '0 0 40px var(--primary-red)';
            window.removeEventListener('keydown', handleKeyPress); 
            controls.querySelectorAll('button').forEach(btn => btn.removeEventListener('click', handleButtonClick)); 
        }
    }

    function movePlayer(direction) {
        let newX = player.x;
        let newY = player.y;

        switch (direction) {
            case 'up': newY--; break;
            case 'down': newY++; break;
            case 'left': newX--; break;
            case 'right': newX++; break;
        }

        if (newX >= 0 && newX < mazeSize && newY >= 0 && newY < mazeSize && maze[newY][newX] === 'p') {
            player.x = newX;
            player.y = newY;
            drawGame(); 
            checkWin();
        }
    }

    function handleKeyPress(e) {
        let direction = null;
        switch (e.key) {
            case 'ArrowUp': case 'w': direction = 'up'; break;
            case 'ArrowDown': case 's': direction = 'down'; break;
            case 'ArrowLeft': case 'a': direction = 'left'; break;
            case 'ArrowRight': case 'd': direction = 'right'; break;
        }
        if (direction) movePlayer(direction);
    }

    function handleButtonClick(e) {
        const direction = e.currentTarget.getAttribute('data-dir');
        movePlayer(direction);
    }

    function setupControls() {
        controls.querySelectorAll('button').forEach(btn => {
            btn.addEventListener('click', handleButtonClick);
        });
        window.addEventListener('keydown', handleKeyPress);
    }

    function drawGame() {
        ctx.clearRect(0, 0, canvas.width, canvas.height); 
        drawMaze();
        drawHeart(); 
        drawPlayer(); 
    }

    function injectMazeGame() {
        if (gameInjected) return;
        gameInjected = true;
        mazeGameSection.classList.add('active'); 
        
        generateMaze(); 
        drawGame(); 
        setupControls(); 

        discoverTruthButton.addEventListener('click', () => {
            window.location.href = "https://www.youtube.com/@ÉoThal3s";
        });
    }
});