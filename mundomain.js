// Variáveis globais
let scene, camera, renderer, controls;
let currentRegion = null;

// Dados dos reinos com cores e alturas refinadas
const regionsConfig = {
    imperial: {
        name: "Império Central",
        color: 0xD2B48C,      // Bege areia dourada
        height: 12,
        trees: 40,
        buildings: ["castle", "palace", "temple", "market", "gardens"]
    },
    mountain: {
        name: "Reino Montanhoso", 
        color: 0x696969,       // Cinza ardósia
        height: 35,
        trees: 20,
        buildings: ["fortress", "mines", "bridges", "watchtowers"]
    },
    forest: {
        name: "Reino Florestal",
        color: 0x228B22,       // Verde floresta vibrante
        height: 10,
        trees: 150,
        buildings: ["village", "elven_tower", "ancient_ruins", "clearings"]
    },
    coastal: {
        name: "Reino Costeiro",
        color: 0x87CEEB,       // Azul marítimo
        height: 3,
        trees: 15,
        buildings: ["port", "lighthouse", "ships", "fishermen_huts", "warehouses"]
    },
    wasteland: {
        name: "Territórios Devastados",
        color: 0x8B7355,       // Marrom terra seca
        height: 18,
        trees: 25,
        buildings: ["abandoned_castle", "broken_walls", "scarred_earth"]
    }
};

// Configuração de iluminação avançada
const lightingConfig = {
    ambient: { color: 0xffffff, intensity: 0.5 },
    sun: { 
        color: 0xffdfba, 
        intensity: 1.2,
        position: { x: 100, y: 120, z: 60 }
    },
    shadowLight: {
        color: 0x5566aa,
        intensity: 0.3
    }
};

// Elementos da UI
const loadingScreen = document.getElementById('loading-screen');
const positionDisplay = document.getElementById('position-display');
const zoomDisplay = document.getElementById('zoom-display');
const locationDisplay = document.getElementById('location-display');

// Arrays para animações
let waterObjects = [];
let ships = [];
let trees = [];

// Inicializa o cenário
function init() {
    // Cria cena
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87CEEB);
    scene.fog = new THREE.Fog(0x87CEEB, 50, 500);

    // Cria câmera
    camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(50, 40, 50);

    // Renderizador
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    document.getElementById('canvas-container').appendChild(renderer.domElement);

    // Controles de órbita
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2 - 0.1;
    controls.minDistance = 20;
    controls.maxDistance = 200;

    // Adiciona iluminação
    setupLighting();

    // Gera terreno
    generateTerrain();

    // Adiciona regiões
    addRegions();

    // Adiciona água (rios e lagos)
    addWater();

    // Adiciona vegetação
    addVegetation();

    // Adiciona cidades e castelos
    addBuildings();

    // Eventos
    setupEvents();

    // Remove loading screen
    setTimeout(() => {
        loadingScreen.classList.add('hidden');
    }, 1000);

    // Inicia render loop
    animate();
}

// Configura iluminação
function setupLighting() {
    // Luz ambiente
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    // Luz solar
    const sunLight = new THREE.DirectionalLight(0xffdfba, 1);
    sunLight.position.set(100, 80, 50);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 500;
    sunLight.shadow.camera.left = -100;
    sunLight.shadow.camera.right = 100;
    sunLight.shadow.camera.top = 100;
    sunLight.shadow.camera.bottom = -100;
    sunLight.shadow.bias = -0.0001;
    scene.add(sunLight);

    // Luz azulada para sombras
    const shadowLight = new THREE.DirectionalLight(0x4455aa, 0.4);
    shadowLight.position.set(-50, 30, -50);
    scene.add(shadowLight);
}

// Gera terreno usando Perlin noise simulado
function generateTerrain() {
    const geometry = new THREE.PlaneGeometry(300, 300, 100, 100);
    geometry.rotateX(-Math.PI / 2);

    const vertices = geometry.attributes.position.array;
    
    for (let i = 0; i < vertices.length; i += 3) {
        const x = vertices[i];
        const z = vertices[i + 2];
        
        // Simulação de noise usando múltiplas camadas de seno/cosseno
        let y = 0;
        y += Math.sin(x * 0.02) * Math.cos(z * 0.02) * 5;
        y += Math.sin(x * 0.05 + 1.23) * Math.cos(z * 0.05 + 2.34) * 3;
        y += Math.sin(x * 0.1 + 3.45) * Math.cos(z * 0.1 + 4.56) * 1.5;
        y += Math.sin(x * 0.2 + 5.67) * Math.cos(z * 0.2 + 6.78) * 0.5;
        
        vertices[i + 1] = y;
    }
    
    geometry.computeVertexNormals();
    
    // Cria material
    const material = new THREE.MeshStandardMaterial({
        color: 0x7cfc00,
        wireframe: false,
        roughness: 0.9,
        metalness: 0.1,
        flatShading: false
    });
    
    const terrain = new THREE.Mesh(geometry, material);
    terrain.receiveShadow = true;
    scene.add(terrain);
    
    return terrain;
}

// Adiciona regiões diferentes ao terreno
function addRegions() {
    Object.keys(regionsConfig).forEach(key => {
        const geo = new THREE.PlaneGeometry(60, 60, 30, 30);
        geo.rotateX(-Math.PI / 2);
        
        const vertices = geo.attributes.position.array;
        const heights = [];
        let offsetX = 0, offsetZ = 0;

        switch(key) {
            case 'imperial': offsetX = -80; offsetZ = -60; break;
            case 'mountain': offsetX = 60; offsetZ = -80; break;
            case 'forest': offsetX = -90; offsetZ = 50; break;
            case 'coastal': offsetX = 70; offsetZ = 40; break;
            case 'wasteland': offsetX = 0; offsetZ = 80; break;
        }
        
        for (let i = 0; i < vertices.length; i += 3) {
            const x = vertices[i];
            const z = vertices[i + 2];
            
            const localX = x + offsetX;
            const localZ = z + offsetZ;
            
            // Aplica altura baseada na região e posicionamento
            let height = regionsConfig[key].height;
            height += Math.sin(localX * 0.1) * Math.cos(localZ * 0.1) * 3;
            height += Math.sin(localX * 0.2 + 1.5) * 1.5;
            
            vertices[i + 1] = height;
            heights.push(height);
        }
        
        geo.setAttribute('height', new THREE.Float32BufferAttribute(heights, 1));
        geo.computeVertexNormals();
        
        const material = new THREE.MeshStandardMaterial({
            color: regionsConfig[key].color,
            roughness: 0.95,
            metalness: 0.05
        });
        
        const region = new THREE.Mesh(geo, material);
        region.position.set(offsetX, 0, offsetZ);
        region.receiveShadow = true;
        region.userData = { name: key, type: 'region' };
        scene.add(region);
    });
}

// Adiciona água (rios e lagos)
function addWater() {
    // Lago central
    const lakeGeo = new THREE.CircleGeometry(25, 32);
    lakeGeo.rotateX(-Math.PI / 2);
    const lakeMat = new THREE.MeshStandardMaterial({
        color: 0x4169E1,
        transparent: true,
        opacity: 0.8,
        roughness: 0.1,
        metalness: 0.3
    });
    const lake = new THREE.Mesh(lakeGeo, lakeMat);
    lake.position.set(-10, 2, -5);
    scene.add(lake);
    
    // Rio conectado ao lago
    const riverGeo = new THREE.PlaneGeometry(15, 120);
    riverGeo.rotateX(-Math.PI / 2);
    const riverMat = new THREE.MeshStandardMaterial({
        color: 0x1E90FF,
        transparent: true,
        opacity: 0.7,
        roughness: 0.05,
        metalness: 0.4
    });
    const river = new THREE.Mesh(riverGeo, riverMat);
    river.position.set(15, 3, 20);
    river.rotation.y = 0.3;
    scene.add(river);
    
    // Oceano na borda
    const oceanGeo = new THREE.PlaneGeometry(400, 400);
    oceanGeo.rotateX(-Math.PI / 2);
    const oceanMat = new THREE.MeshStandardMaterial({
        color: 0x006994,
        transparent: true,
        opacity: 0.6,
        roughness: 0.02,
        metalness: 0.5
    });
    const ocean = new THREE.Mesh(oceanGeo, oceanMat);
    ocean.position.set(0, 1, -180);
    scene.add(ocean);
}

// Adiciona vegetação (árvores)
function addVegetation() {
    // Criar textura simples de folha
    const leafTexture = createSimpleTexture('#228B22', '#006400');
    
    // Adicionar árvores nas regiões adequadas
    for (let i = 0; i < 150; i++) {
        const treeType = Math.random();
        
        if (treeType < 0.7) {
            // Pinheiro
            createTree('pine', getRandomPosition());
        } else if (treeType < 0.9) {
            // Carvalha
            createTree('oak', getRandomPosition());
        } else {
            // Palmeira
            createTree('palm', getRandomPosition());
        }
    }
}

// Gera posição aleatória
function getRandomPosition() {
    let x, z;
    const attempts = 10;
    
    for (let i = 0; i < attempts; i++) {
        x = (Math.random() - 0.5) * 250;
        z = (Math.random() - 0.5) * 250;
        
        // Evita áreas de água
        const distToLake = Math.sqrt((x + 10) ** 2 + (z + 5) ** 2);
        const distToRiver = Math.sqrt((x - 15) ** 2 + (z - 20) ** 2);
        
        if (distToLake > 25 && distToRiver > 15) {
            return { x, z };
        }
    }
    
    return { x: (Math.random() - 0.5) * 200, z: (Math.random() - 0.5) * 200 };
}

// Cria árvore específica
function createTree(type, pos) {
    const group = new THREE.Group();
    group.position.set(pos.x, 0, pos.z);
    
    // Escala aleatória
    const scale = 0.8 + Math.random() * 0.5;
    group.scale.set(scale, scale, scale);
    
    let trunkColor, foliageColor;
    
    switch(type) {
        case 'pine':
            trunkColor = 0x8B4513;
            foliageColor = 0x006400;
            break;
        case 'oak':
            trunkColor = 0xCD853F;
            foliageColor = 0x228B22;
            break;
        case 'palm':
            trunkColor = 0xD2691E;
            foliageColor = 0x32CD32;
            break;
    }
    
    // Tronco
    const trunkGeo = new THREE.CylinderGeometry(0.3, 0.5, 2, 6);
    const trunkMat = new THREE.MeshStandardMaterial({ color: trunkColor });
    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.position.y = 1;
    trunk.castShadow = true;
    group.add(trunk);
    
    // Folhagem
    let foliage;
    if (type === 'pine') {
        foliage = new THREE.ConeGeometry(2, 4, 8);
    } else if (type === 'oak') {
        foliage = new THREE.SphereGeometry(2.5, 8, 8);
    } else {
        foliage = new THREE.CylinderGeometry(0, 1.5, 3, 6);
    }
    
    const foliageMat = new THREE.MeshStandardMaterial({ color: foliageColor });
    const foliageMesh = new THREE.Mesh(foliage, foliageMat);
    
    if (type === 'pine') {
        foliageMesh.position.y = 3;
    } else if (type === 'oak') {
        foliageMesh.position.y = 2.5;
    } else {
        foliageMesh.position.y = 3.5;
    }
    
    foliageMesh.castShadow = true;
    group.add(foliageMesh);
    
    group.traverse(mesh => {
        if (mesh.isMesh) mesh.castShadow = true;
    });
    
    scene.add(group);
}

// Gera textura simples
function createSimpleTexture(color1, color2) {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    
    ctx.fillStyle = color1;
    ctx.fillRect(0, 0, 64, 64);
    
    ctx.fillStyle = color2;
    for (let i = 0; i < 20; i++) {
        const x = Math.floor(Math.random() * 64);
        const y = Math.floor(Math.random() * 64);
        const size = Math.floor(Math.random() * 4) + 1;
        ctx.fillRect(x, y, size, size);
    }
    
    const texture = new THREE.CanvasTexture(canvas);
    return texture;
}

// Adiciona construções (castelos, cidades)
function addBuildings() {
    // Castelo no Império Central
    createCastle(-70, -55, 0xC9A063);
    
    // Fortaleza na Montanha
    createFortress(65, -75, 0x696969);
    
    // Cidade portuária
    createPortCity(75, 35, 0xF5DEB3);
    
    // Vila florestal
    createVillage(-85, 55, 0xDEB887);
    
    // Ruínas
    createRuins(5, 85);
    
    // Estradas conectando regiões
    createRoads();
}

// Cria castelo
function createCastle(x, z, color) {
    const castleGroup = new THREE.Group();
    castleGroup.position.set(x, 12, z);
    
    // Muralhas externas
    const wallHeight = 8;
    const wallGeo = new THREE.BoxGeometry(25, wallHeight, 25);
    const wallMat = new THREE.MeshStandardMaterial({ color: color });
    
    for (let i = 0; i < 4; i++) {
        const wall = new THREE.Mesh(wallGeo, wallMat);
        wall.position.set(
            i % 2 === 0 ? 12 : -12,
            wallHeight / 2,
            i < 2 ? -12 : 12
        );
        wall.castShadow = true;
        castleGroup.add(wall);
    }
    
    // Torres
    const towerGeo = new THREE.CylinderGeometry(3, 4, 12, 8);
    const towerPositions = [
        { x: 14, z: 14 },
        { x: -14, z: 14 },
        { x: 14, z: -14 },
        { x: -14, z: -14 }
    ];
    
    towerPositions.forEach(pos => {
        const tower = new THREE.Mesh(towerGeo, wallMat);
        tower.position.set(pos.x, 6, pos.z);
        tower.castShadow = true;
        castleGroup.add(tower);
    });
    
    // Torre do palácio
    const palaceTowerGeo = new THREE.CylinderGeometry(5, 7, 20, 8);
    const palaceTower = new THREE.Mesh(palaceTowerGeo, wallMat);
    palaceTower.position.set(0, 10, 0);
    palaceTower.castShadow = true;
    castleGroup.add(palaceTower);
    
    // Telhado pontiagudo
    const roofGeo = new THREE.ConeGeometry(7, 6, 8);
    const roof = new THREE.Mesh(roofGeo, new THREE.MeshStandardMaterial({ color: 0x8B4513 }));
    roof.position.set(0, 23, 0);
    roof.castShadow = true;
    castleGroup.add(roof);
    
    // Bandeira
    const flagPole = new THREE.CylinderGeometry(0.2, 0.2, 3, 4);
    const flagPoleMesh = new THREE.Mesh(flagPole, new THREE.MeshStandardMaterial({ color: 0x888888 }));
    flagPoleMesh.position.set(0, 26.5, 0);
    castleGroup.add(flagPoleMesh);
    
    scene.add(castleGroup);
}

// Cria fortaleza montanhosa
function createFortress(x, z, color) {
    const fortressGroup = new THREE.Group();
    fortressGroup.position.set(x, 20, z);
    
    // Muro principal
    const wallWidth = 18;
    const wallHeight = 10;
    const wallGeo = new THREE.BoxGeometry(wallWidth, wallHeight, wallWidth);
    const wallMat = new THREE.MeshStandardMaterial({ color: color });
    const mainWall = new THREE.Mesh(wallGeo, wallMat);
    mainWall.position.y = wallHeight / 2;
    mainWall.castShadow = true;
    fortressGroup.add(mainWall);
    
    // Portão
    const gateGeo = new THREE.BoxGeometry(6, 5, 3);
    const gateMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
    const gate = new THREE.Mesh(gateGeo, gateMat);
    gate.position.set(0, 2.5, wallWidth / 2 + 1.5);
    gate.castShadow = true;
    fortressGroup.add(gate);
    
    // Ponte levadiça
    const bridgeGeo = new THREE.BoxGeometry(4, 0.5, 12);
    const bridgeMat = new THREE.MeshStandardMaterial({ color: 0x654321 });
    const bridge = new THREE.Mesh(bridgeGeo, bridgeMat);
    bridge.position.set(0, 2, wallWidth / 2 + 8);
    bridge.castShadow = true;
    fortressGroup.add(bridge);
    
    scene.add(fortressGroup);
}

// Cria cidade portuária
function createPortCity(x, z, color) {
    const cityGroup = new THREE.Group();
    cityGroup.position.set(x, 3, z);
    
    // Casas portuárias
    for (let i = 0; i < 12; i++) {
        const house = new THREE.Mesh(
            new THREE.BoxGeometry(3 + Math.random(), 2 + Math.random() * 2, 3 + Math.random()),
            new THREE.MeshStandardMaterial({ 
                color: color + Math.random() * 200000 - 100000 
            })
        );
        
        house.position.set(
            (Math.random() - 0.5) * 40,
            (house.geometry.parameters.height || 2) / 2,
            (Math.random() - 0.5) * 30
        );
        
        house.castShadow = true;
        cityGroup.add(house);
    }
    
    // Farol
    const lighthouseGroup = new THREE.Group();
    lighthouseGroup.position.set(10, 0, -10);
    
    const towerGeo = new THREE.CylinderGeometry(2, 3, 12, 8);
    const tower = new THREE.Mesh(towerGeo, new THREE.MeshStandardMaterial({ color: 0xFFFFFF }));
    tower.position.y = 6;
    tower.castShadow = true;
    lighthouseGroup.add(tower);
    
    const lightRoomGeo = new THREE.CylinderGeometry(2.5, 2.5, 3, 8);
    const lightRoom = new THREE.Mesh(lightRoomGeo, new THREE.MeshStandardMaterial({ color: 0xFFD700, emissive: 0xFFD700 }));
    lightRoom.position.y = 12;
    lighthouseGroup.add(lightRoom);
    
    const lightCapGeo = new THREE.SphereGeometry(2.5, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2);
    const lightCap = new THREE.Mesh(lightCapGeo, new THREE.MeshStandardMaterial({ color: 0xFFD700 }));
    lightCap.position.y = 15;
    lighthouseGroup.add(lightCap);
    
    cityGroup.add(lighthouseGroup);
    
    // Navios
    for (let i = 0; i < 3; i++) {
        const ship = createShip();
        ship.position.set(
            -20 + Math.random() * 10,
            0,
            -15 + Math.random() * 5
        );
        cityGroup.add(ship);
    }
    
    scene.add(cityGroup);
}

// Cria navegação
function createShip() {
    const shipGroup = new THREE.Group();
    
    // Casco
    const hullGeo = new THREE.BoxGeometry(6, 2, 12);
    const hull = new THREE.Mesh(hullGeo, new THREE.MeshStandardMaterial({ color: 0x8B4513 }));
    hull.position.y = 1;
    hull.castShadow = true;
    shipGroup.add(hull);
    
    // Mastro
    const mastGeo = new THREE.CylinderGeometry(0.2, 0.2, 10, 4);
    const mast = new THREE.Mesh(mastGeo, new THREE.MeshStandardMaterial({ color: 0x654321 }));
    mast.position.set(0, 5, 0);
    mast.castShadow = true;
    shipGroup.add(mast);
    
    // Vela
    const sailGeo = new THREE.PlaneGeometry(8, 7);
    const sailMat = new THREE.MeshStandardMaterial({ 
        color: 0xFFFFFF, 
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9
    });
    const sail = new THREE.Mesh(sailGeo, sailMat);
    sail.position.set(0, 6, 0);
    sail.rotation.y = Math.PI / 2;
    sail.castShadow = true;
    shipGroup.add(sail);
    
    return shipGroup;
}

// Cria vila florestal
function createVillage(x, z, color) {
    const villageGroup = new THREE.Group();
    villageGroup.position.set(x, 8, z);
    
    for (let i = 0; i < 8; i++) {
        const houseGeo = new THREE.ConeGeometry(3, 4, 4);
        const houseMat = new THREE.MeshStandardMaterial({ color: color });
        const house = new THREE.Mesh(houseGeo, houseMat);
        
        house.position.set(
            (Math.random() - 0.5) * 30,
            2,
            (Math.random() - 0.5) * 25
        );
        
        house.castShadow = true;
        villageGroup.add(house);
    }
    
    // Moinho
    const millGroup = new THREE.Group();
    const millBody = new THREE.Mesh(
        new THREE.CylinderGeometry(2, 2.5, 6),
        new THREE.MeshStandardMaterial({ color: 0xDEB887 })
    );
    millBody.position.y = 3;
    millGroup.add(millBody);
    
    const millRoof = new THREE.Mesh(
        new THREE.ConeGeometry(4, 2, 6),
        new THREE.MeshStandardMaterial({ color: 0x654321 })
    );
    millRoof.position.y = 7;
    millGroup.add(millRoof);
    
    const millBlades = new THREE.Mesh(
        new THREE.BoxGeometry(6, 0.3, 0.3),
        new THREE.MeshStandardMaterial({ color: 0xFFFFFF })
    );
    millBlades.position.set(3, 8, 0);
    millBlades.castShadow = true;
    millGroup.add(millBlades);
    
    const millBladeY = new THREE.Mesh(
        new THREE.BoxGeometry(0.3, 0.3, 6),
        new THREE.MeshStandardMaterial({ color: 0xFFFFFF })
    );
    millBladeY.position.set(3, 8, 0);
    millBladeY.rotation.y = Math.PI / 2;
    millBladeY.castShadow = true;
    millGroup.add(millBladeY);
    
    millGroup.position.set(-10, 0, -8);
    villageGroup.add(millGroup);
    
    scene.add(villageGroup);
}

// Cria ruínas
function createRuins(x, z) {
    const ruinsGroup = new THREE.Group();
    ruinsGroup.position.set(x, 10, z);
    
    const ruinMat = new THREE.MeshStandardMaterial({ color: 0x8B4513 });
    
    // Muros destruídos
    const ruinedWallGeo = new THREE.BoxGeometry(15, 4, 3);
    for (let i = 0; i < 3; i++) {
        const wall = new THREE.Mesh(ruinedWallGeo, ruinMat);
        wall.position.set(
            (Math.random() - 0.5) * 20,
            2,
            (Math.random() - 0.5) * 15
        );
        wall.castShadow = true;
        ruinsGroup.add(wall);
    }
    
    // Coluna quebrada
    const columnGeo = new THREE.CylinderGeometry(1, 1.2, 8, 6);
    const column = new THREE.Mesh(columnGeo, ruinMat);
    column.position.set(0, 4, 0);
    column.castShadow = true;
    ruinsGroup.add(column);
    
    scene.add(ruinsGroup);
}

// Crea estradas
function createRoads() {
    const roadWidth = 3;
    const roadPoints = [
        [-70, -55], // Castelo
        [-80, -60], // Centro do império
        [-85, 55],  // Vila florestal
        [75, 35],   // Porto
        [65, -75]   // Fortaleza
    ];
    
    roadPoints.forEach(([x, z]) => {
        const roadGeo = new THREE.CircleGeometry(roadWidth, 32);
        roadGeo.rotateX(-Math.PI / 2);
        const roadMat = new THREE.MeshStandardMaterial({ 
            color: 0x8B7355,
            roughness: 0.8
        });
        const road = new THREE.Mesh(roadGeo, roadMat);
        road.position.set(x, 0.1, z);
        road.receiveShadow = true;
        scene.add(road);
    });
}

// Setup de eventos
function setupEvents() {
    // Botões de navegação
    document.getElementById('btn-império').addEventListener('click', () => {
        flyToLocation(-80, 40, -60, 60);
        updateLocation('Império Central');
    });
    
    document.getElementById('btn-montanha').addEventListener('click', () => {
        flyToLocation(60, 50, -80, 70);
        updateLocation('Reino Montanhoso');
    });
    
    document.getElementById('btn-floresta').addEventListener('click', () => {
        flyToLocation(-90, 40, 50, 70);
        updateLocation('Reino Florestal');
    });
    
    document.getElementById('btn-costeiro').addEventListener('click', () => {
        flyToLocation(70, 30, 40, 60);
        updateLocation('Reino Costeiro');
    });
    
    document.getElementById('btn-devastado').addEventListener('click', () => {
        flyToLocation(5, 40, 80, 60);
        updateLocation('Territórios Devastados');
    });
    
    // Resize handler
    window.addEventListener('resize', onWindowResize);
    
    // Mouse move para posição
    document.addEventListener('mousemove', onMouseMove);
}

// Animar para localização
function flyToLocation(x, y, z, fov) {
    new TWEEN.Tween(camera.position)
        .to({ x, y, z }, 2000)
        .easing(TWEEN.Easing.Cubic.Out)
        .start();
    
    new TWEEN.Tween(controls.target)
        .to({ x: 0, y: 0, z: 0 }, 2000)
        .easing(TWEEN.Easing.Cubic.Out)
        .start();
    
    new TWEEN.Tween(camera)
        .to({ fov }, 2000)
        .easing(TWEEN.Easing.Cubic.Out)
        .start();
    
    camera.updateProjectionMatrix();
}

// Atualiza display de localização
function updateLocation(name) {
    locationDisplay.textContent = name;
}

// Handler do mouse move
function onMouseMove(event) {
    const normalizedX = (event.clientX / window.innerWidth) * 2 - 1;
    const normalizedY = -(event.clientY / window.innerHeight) * 2 + 1;
    
    positionDisplay.textContent = `(${normalizedX.toFixed(2)}, ${normalizedY.toFixed(2)})`;
}

// Handler de resize
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// Loop de animação
function animate(time) {
    requestAnimationFrame(animate);
    
    TWEEN.update(time);
    controls.update();
    
    // Animação suave da água
    const waterObjects = scene.children.filter(obj => 
        obj.material && obj.material.opacity < 1
    );
    
    waterObjects.forEach(water => {
        water.position.y = 1 + Math.sin(Date.now() * 0.001) * 0.3;
    });
    
    // Movimento suave dos navios
    const ships = scene.children.filter(obj => obj.isGroup);
    ships.forEach(ship => {
        if (ship.children.some(child => child.isMesh && child.material.color.getHex() === 0x8B4513)) {
            ship.position.y = Math.sin(time * 0.001) * 0.3;
            ship.rotation.z = Math.sin(time * 0.0005) * 0.05;
        }
    });
    
    renderer.render(scene, camera);
}

// Iniciar aplicação quando DOM estiver pronto
document.addEventListener('DOMContentLoaded', init);