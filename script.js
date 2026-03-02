// script.js
// lógica da cena Three.js, interação e dados dos projetos

// variáveis globais para cena, câmera, renderizador etc.
let scene, camera, renderer;
let stars;
const planets = [];

// dados fictícios dos projetos exibidos no modal
const projectData = [
    {
        name: 'Projeto 1',
        desc: 'Descrição do projeto 1...',
        tech: 'HTML, CSS, JS',
        github: '#',
        demo: '#'
    },
    {
        name: 'Projeto 2',
        desc: 'Descrição do projeto 2...',
        tech: 'HTML, CSS, JS',
        github: '#',
        demo: '#'
    },
    {
        name: 'Projeto 3',
        desc: 'Descrição do projeto 3...',
        tech: 'HTML, CSS, JS',
        github: '#',
        demo: '#'
    },
    {
        name: 'Projeto 4',
        desc: 'Descrição do projeto 4...',
        tech: 'HTML, CSS, JS',
        github: '#',
        demo: '#'
    }
];

// ---------------------------------------------------
// inicialização da cena e configuração básica
function init() {
    const container = document.getElementById('scene-container');

    // cena e fundo
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0B0F1A);

    // câmera perspectiva com framing mais cinematográfico
    camera = new THREE.PerspectiveCamera(
        60,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    camera.position.set(0, 5, 25);
    camera.lookAt(0, 0, 0);

    // renderizador principal
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(renderer.domElement);

    // iluminação ambiente para preencher sombras sutis
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5); // leve boost
    scene.add(ambientLight);

    // luz direcional simulando "sol" distante
    const sunLight = new THREE.DirectionalLight(0xffffff, 1.0);
    sunLight.position.set(100, 100, 50);
    sunLight.castShadow = true;
    scene.add(sunLight);

    // fonte principal de luz colorida para efeito dramático
    const mainLight = new THREE.PointLight(0x3B82F6, 1.5);
    mainLight.position.set(50, 50, 50);
    scene.add(mainLight);

    // rim light para contornos e profundidade
    const rimLight = new THREE.PointLight(0xffffff, 0.8);
    rimLight.position.set(-50, -20, 30);
    scene.add(rimLight);

    // cria estrelas e planetas
    createStarField();
    createPlanets();

    // neblina exponencial para dar sensação de profundidade
    scene.fog = new THREE.FogExp2(0x0B0F1A, 0.002);

    // eventos de janela e interação
    window.addEventListener('resize', onWindowResize);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('click', onClick);

    animate();
}

// ---------------------------------------------------
// gera um campo de estrelas usando THREE.Points e textura simples
function createStarField() {
    const starGeometry = new THREE.BufferGeometry();
    const starCount = 15000;
    const positions = [];
    const colors = [];

    for (let i = 0; i < starCount; i++) {
        const r = THREE.MathUtils.randFloat(50, 200);
        const theta = THREE.MathUtils.randFloat(0, Math.PI * 2);
        const phi = THREE.MathUtils.randFloat(0, Math.PI);
        const x = r * Math.sin(phi) * Math.cos(theta);
        const y = r * Math.sin(phi) * Math.sin(theta);
        const z = r * Math.cos(phi);
        positions.push(x, y, z);

        // variação de brilho/temperatura (tons de branco cinza)
        const brightness = THREE.MathUtils.randFloat(0.5, 1);
        colors.push(brightness, brightness, brightness);
    }

    starGeometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(positions, 3)
    );
    starGeometry.setAttribute(
        'color',
        new THREE.Float32BufferAttribute(colors, 3)
    );

    const starTexture = new THREE.TextureLoader().load(
        'https://threejs.org/examples/textures/sprites/disc.png'
    );

    const starMaterial = new THREE.PointsMaterial({
        size: 0.7,
        sizeAttenuation: true,
        map: starTexture,
        vertexColors: true,
        transparent: true,
        opacity: 0.9
    });

    stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);
}

// ---------------------------------------------------
// cria planetas com texturas e pequenas atmosferas
function createPlanets() {
    const loader = new THREE.TextureLoader();
    const geometry = new THREE.SphereGeometry(1.8, 64, 64);
    const textures = [
        loader.load('https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg'),
        loader.load('https://threejs.org/examples/textures/planets/jupiter.jpg'),
        loader.load('https://threejs.org/examples/textures/planets/mars_1k_color.jpg'),
        loader.load('https://threejs.org/examples/textures/planets/mercury.jpg')
    ];

    for (let i = 0; i < textures.length; i++) {
        const material = new THREE.MeshStandardMaterial({
            map: textures[i],
            metalness: 0.0,
            roughness: 0.7
        });

        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(
            THREE.MathUtils.randFloatSpread(40),
            THREE.MathUtils.randFloatSpread(40),
            THREE.MathUtils.randFloatSpread(40)
        );
        mesh.userData = { index: i };

        // atmosfera como esfera levemente maior com material standard para brilho sutil
        const atmosferaGeo = new THREE.SphereGeometry(1.85, 64, 64);
        const atmosferaMat = new THREE.MeshStandardMaterial({
            color: 0x3B82F6,
            transparent: true,
            opacity: 0.15,
            side: THREE.BackSide,
            metalness: 0,
            roughness: 1
        });
        const atmosfera = new THREE.Mesh(atmosferaGeo, atmosferaMat);
        mesh.add(atmosfera);

        scene.add(mesh);
        planets.push(mesh);
    }
}

// ---------------------------------------------------
// loop de animação principal
function animate() {
    requestAnimationFrame(animate);

    // rotação das estrelas e movimentação dos planetas
    stars.rotation.y += 0.0003;

    planets.forEach((p, idx) => {
        p.rotation.x += 0.0015;
        p.rotation.y += 0.0025;
        const floatSpeed = 0.0003;
        p.position.y += Math.sin(Date.now() * floatSpeed + idx) * 0.002;
        p.position.x += Math.cos(Date.now() * floatSpeed / 2 + idx) * 0.002;
    });

    // câmera oscila suavemente
    const t = Date.now() * 0.00005;
    camera.position.x += (Math.sin(t) * 20 - camera.position.x) * 0.05;
    camera.position.y += (Math.sin(t * 0.5) * 10 - camera.position.y) * 0.05;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
}

// ---------------------------------------------------
// ajuste de tamanho de tela
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// ---------------------------------------------------
// lógica de interações por ponteiro
let raycaster = new THREE.Raycaster();
let mouse = new THREE.Vector2();
let INTERSECTED = null;

function onPointerMove(event) {
    const rect = renderer.domElement.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(planets);

    if (intersects.length > 0) {
        if (INTERSECTED !== intersects[0].object) {
            if (INTERSECTED) {
                INTERSECTED.scale.set(1, 1, 1);
                INTERSECTED.material.emissive.set(0x000000);
            }
            INTERSECTED = intersects[0].object;
            INTERSECTED.scale.set(1.2, 1.2, 1.2);
            INTERSECTED.material.emissive.set(0x3B82F6);
        }
    } else {
        if (INTERSECTED) {
            INTERSECTED.scale.set(1, 1, 1);
            INTERSECTED.material.emissive.set(0x000000);
        }
        INTERSECTED = null;
    }
}

function onClick(event) {
    if (INTERSECTED) {
        const idx = INTERSECTED.userData.index;
        openModal(projectData[idx]);
    }
}

// ---------------------------------------------------
// modal de exibição de dados
function openModal(data) {
    document.getElementById('modal-title').textContent = data.name;
    document.getElementById('modal-desc').textContent = data.desc;
    document.getElementById('modal-tech').innerHTML =
        '<strong>Tecnologias:</strong> ' + data.tech;
    document.getElementById('modal-github').href = data.github;
    document.getElementById('modal-demo').href = data.demo;
    document.getElementById('modal').classList.add('show');
}

document.getElementById('modal-close').addEventListener('click', () => {
    document.getElementById('modal').classList.remove('show');
});

// inicializa assim que a página carrega
window.addEventListener('load', init);
