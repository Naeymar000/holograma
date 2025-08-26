
                                let scene, camera, renderer, heart, base, hologramBeam, heartLight, baseLight;
let isMouseDown = false;
let previousMousePosition = {
    x: 0,
    y: 0
};

let isHologramOn = false;
let targetHeartScale = { x: 0.2, y: 0.2, z: 0.2 };
let initialBeamPosition, finalBeamPosition;

function init() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x00000a);
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5;
    camera.position.y = 1;
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    document.body.appendChild(renderer.domElement);

    const heartShape = new THREE.Shape();
    const x_offset = -2.5, y_offset = -5;
    heartShape.moveTo(x_offset + 2.5, y_offset + 2.5);
    heartShape.bezierCurveTo(x_offset + 2.5, y_offset + 2.5, x_offset + 2, y_offset, x_offset, y_offset);
    heartShape.bezierCurveTo(x_offset - 3, y_offset, x_offset - 3, y_offset + 3.5, x_offset - 3, y_offset + 3.5);
    heartShape.bezierCurveTo(x_offset - 3, y_offset + 5.5, x_offset - 1.5, y_offset + 7.7, x_offset + 2.5, y_offset + 9.5);
    heartShape.bezierCurveTo(x_offset + 6, y_offset + 7.7, x_offset + 8, y_offset + 5.5, x_offset + 8, y_offset + 3.5);
    heartShape.bezierCurveTo(x_offset + 8, y_offset + 3.5, x_offset + 8, y_offset, x_offset + 5, y_offset);
    heartShape.bezierCurveTo(x_offset + 3.5, y_offset, x_offset + 2.5, y_offset + 2.5, x_offset + 2.5, y_offset + 2.5);
    const extrudeSettings = { depth: 1, bevelEnabled: true, bevelSegments: 2, steps: 2, bevelSize: 0.5, bevelThickness: 0.5 };
    const geometry = new THREE.ExtrudeGeometry(heartShape, extrudeSettings);
    geometry.center();

    const heartMaterial = new THREE.MeshStandardMaterial({
        color: 0xff00ff, emissive: 0x880088, emissiveIntensity: 1.5,
        roughness: 0.1, metalness: 0.9, transparent: true, opacity: 0.7, side: THREE.FrontSide
    });
    heart = new THREE.Mesh(geometry, heartMaterial);
    heart.scale.set(0.2, 0.2, 0.2);
    heart.rotation.x = Math.PI;
    heart.position.y = 1.5;
    scene.add(heart);

    const baseGeometry = new THREE.CylinderGeometry(1.5, 1.8, 0.4, 8);
    const baseMaterial = new THREE.MeshStandardMaterial({ color: 0x333344, roughness: 0.5, metalness: 0.7, emissive: 0x111122 });
    base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.y = -0.5;
    scene.add(base);

    const baseGlowGeometry = new THREE.CylinderGeometry(0.7, 0.7, 0.1, 16);
    const baseGlowMaterial = new THREE.MeshStandardMaterial({
        color: 0xff00ff, emissive: 0xff00ff, emissiveIntensity: 2.0,
        transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending
    });
    const baseGlow = new THREE.Mesh(baseGlowGeometry, baseGlowMaterial);
    baseGlow.position.y = baseGeometry.parameters.height / 2 - baseGlowGeometry.parameters.height / 2;
    base.add(baseGlow);

    const beamHeight = 2.4;

    const hologramBeamGeometry = new THREE.CylinderGeometry(2, 1.2, beamHeight, 32, 1, true);
    const hologramBeamMaterial = new THREE.MeshBasicMaterial({
        color: 0xff00ff, transparent: true, opacity: 0.12,
        blending: THREE.AdditiveBlending, side: THREE.DoubleSide
    });
    hologramBeam = new THREE.Mesh(hologramBeamGeometry, hologramBeamMaterial);

    initialBeamPosition = base.position.y + 0.2;
    finalBeamPosition = base.position.y + 0.2 + beamHeight / 2;
    hologramBeam.position.y = initialBeamPosition;
    scene.add(hologramBeam);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.1);
    scene.add(ambientLight);
    heartLight = new THREE.PointLight(0xff00ff, 3, 5);
    heartLight.position.copy(heart.position);
    heartLight.position.y += 0.2;
    scene.add(heartLight);
    baseLight = new THREE.PointLight(0xff00ff, 2, 4);
    baseLight.position.copy(base.position);
    baseLight.position.y += 0.5;
    scene.add(baseLight);

    heart.visible = false;
    hologramBeam.visible = false;
    heartLight.intensity = 0;
    baseLight.intensity = 0;

    const toggleButton = document.getElementById('toggleButton');
    toggleButton.addEventListener('click', toggleHologram);

    window.addEventListener('resize', onWindowResize, false);
    document.addEventListener('mousedown', onMouseDown, false);
    document.addEventListener('mouseup', onMouseUp, false);
    document.addEventListener('mousemove', onMouseMove, false);
    document.addEventListener('touchstart', onTouchStart, { passive: false });
    document.addEventListener('touchend', onTouchEnd, { passive: false });
    document.addEventListener('touchmove', onTouchMove, { passive: false });
}

function toggleHologram() {
    isHologramOn = !isHologramOn;
    const toggleButton = document.getElementById('toggleButton');
    toggleButton.textContent = isHologramOn ? 'Apagar' : 'Encender';

    if (isHologramOn) {
        animateOn();
    } else {
        animateOff();
    }
}

function animateOn() {
    heart.visible = true;
    hologramBeam.visible = true;

    hologramBeam.position.y = initialBeamPosition;
    hologramBeam.scale.y = 0;
    new TWEEN.Tween(hologramBeam.scale)
        .to({ y: 1 }, 500)
        .easing(TWEEN.Easing.Quadratic.Out)
        .start();
    new TWEEN.Tween(hologramBeam.position)
        .to({ y: finalBeamPosition }, 500)
        .easing(TWEEN.Easing.Quadratic.Out)
        .start();

    heart.scale.set(0, 0, 0);
    new TWEEN.Tween(heart.scale)
        .to(targetHeartScale, 1000)
        .easing(TWEEN.Easing.Elastic.Out)
        .delay(300)
        .start();

    new TWEEN.Tween(baseLight)
        .to({ intensity: 2 }, 700)
        .start();
    new TWEEN.Tween(heartLight)
        .to({ intensity: 3 }, 1000)
        .delay(300)
        .start();
}

function animateOff() {
    new TWEEN.Tween(heart.scale)
        .to({ x: 0, y: 0, z: 0 }, 500)
        .easing(TWEEN.Easing.Elastic.In)
        .start();

    new TWEEN.Tween(heartLight)
        .to({ intensity: 0 }, 300)
        .start();
    new TWEEN.Tween(baseLight)
        .to({ intensity: 0 }, 500)
        .delay(200)
        .start();

    const beamTween = new TWEEN.Tween(hologramBeam.scale)
        .to({ y: 0 }, 400)
        .easing(TWEEN.Easing.Quadratic.In)
        .delay(300);

    new TWEEN.Tween(hologramBeam.position)
        .to({ y: initialBeamPosition }, 400)
        .easing(TWEEN.Easing.Quadratic.In)
        .delay(300)
        .start();

    beamTween.onComplete(() => {
        heart.visible = false;
        hologramBeam.visible = false;
    });
    beamTween.start();
}

function onMouseDown(e) {
    isMouseDown = true;
    previousMousePosition.x = e.clientX;
    previousMousePosition.y = e.clientY;
}
function onMouseUp() { isMouseDown = false; }
function onMouseMove(e) {
    if (!isMouseDown || !isHologramOn) return;
    const deltaMove = { x: e.clientX - previousMousePosition.x, y: e.clientY - previousMousePosition.y };
    heart.rotation.y += deltaMove.x * 0.01;
    heart.rotation.x += deltaMove.y * 0.01;
    previousMousePosition = { x: e.clientX, y: e.clientY };
}
function onTouchStart(e) {

    if (e.target.id === 'toggleButton') {
        return;
    }

    if (e.touches.length === 1) {
        isMouseDown = true;
        previousMousePosition.x = e.touches[0].clientX;
        previousMousePosition.y = e.touches[0].clientY;

        e.preventDefault();
    }
}
function onTouchEnd() { isMouseDown = false; }
function onTouchMove(e) {
    if (!isMouseDown || e.touches.length !== 1 || !isHologramOn) return;
    const deltaMove = { x: e.touches[0].clientX - previousMousePosition.x, y: e.touches[0].clientY - previousMousePosition.y };
    heart.rotation.y += deltaMove.x * 0.01;
    heart.rotation.x += deltaMove.y * 0.01;
    previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    e.preventDefault();
}
function onWindowResize() {
    const aspect = window.innerWidth / window.innerHeight;
    camera.aspect = aspect;

    if (aspect < 1) {

        camera.position.z = 7.5;
        camera.position.y = 1.5;
    } else {
        camera.position.z = 5;
        camera.position.y = 1;
    }

    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    requestAnimationFrame(animate);

    TWEEN.update();

    if (isHologramOn) {
        if (!isMouseDown) {
            heart.rotation.y += 0.002;
        }
        const time = Date.now() * 0.001;
        const pulse = 1 + Math.sin(time * 2) * 0.02;
        heart.scale.x = targetHeartScale.x * pulse;
        heart.scale.y = targetHeartScale.y * pulse;
        heart.scale.z = targetHeartScale.z * pulse;
    }

    renderer.render(scene, camera);
}

init();
animate();
                            