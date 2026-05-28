class PatrolScene {
  constructor(container) {
    this.container = container;
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    
    this.buildings = new Map();
    this.patrolPoints = new Map();
    this.personnel = new Map();
    this.personnelTargets = new Map();
    this.routes = new Map();
    this.tracks = new Map();
    this.anomalies = new Map();
    this.cameras = new Map();
    this.labelElements = new Map();
    this.labelContainer = null;
    
    this.showLabels = true;
    this.showRoutes = true;
    this.showTracks = true;
    this.showCameras = true;
    this.selectedPersonnelId = null;
    this.selectedCameraId = null;
    
    this.playbackActive = false;
    this.playbackData = null;
    this.playbackTime = 0;
    this.playbackSpeed = 1;
    this.playbackMesh = null;
    this.playbackTrack = null;
    
    this.onPersonnelClick = null;
    this.onCameraClick = null;
    this.onPlaybackUpdate = null;
    
    this.init();
    this.createLabelContainer();
    this.animate();
    this.setupEventListeners();
  }

  init() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0a0e1a);
    this.scene.fog = new THREE.Fog(0x0a0e1a, 100, 300);

    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    this.camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
    this.camera.position.set(80, 80, 80);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.minDistance = 20;
    this.controls.maxDistance = 200;
    this.controls.maxPolarAngle = Math.PI / 2.2;

    const ambientLight = new THREE.AmbientLight(0x404060, 0.5);
    this.scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(50, 100, 50);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 500;
    directionalLight.shadow.camera.left = -100;
    directionalLight.shadow.camera.right = 100;
    directionalLight.shadow.camera.top = 100;
    directionalLight.shadow.camera.bottom = -100;
    this.scene.add(directionalLight);

    const pointLight = new THREE.PointLight(0x00d4ff, 0.5, 100);
    pointLight.position.set(0, 50, 0);
    this.scene.add(pointLight);

    this.createGround();
    this.createRoads();
    this.createGrid();
  }

  createLabelContainer() {
    this.labelContainer = document.createElement('div');
    this.labelContainer.style.cssText = `
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      overflow: hidden;
    `;
    this.container.appendChild(this.labelContainer);
  }

  createGround() {
    const groundGeometry = new THREE.PlaneGeometry(
      CONFIG.SIZES.parkWidth,
      CONFIG.SIZES.parkDepth
    );
    const groundMaterial = new THREE.MeshStandardMaterial({
      color: CONFIG.COLORS.ground,
      roughness: 0.9,
      metalness: 0.1
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    const borderGeometry = new THREE.EdgesGeometry(
      new THREE.PlaneGeometry(CONFIG.SIZES.parkWidth, CONFIG.SIZES.parkDepth)
    );
    const borderMaterial = new THREE.LineBasicMaterial({ color: 0x00d4ff, linewidth: 2 });
    const border = new THREE.LineSegments(borderGeometry, borderMaterial);
    border.rotation.x = -Math.PI / 2;
    border.position.y = 0.01;
    this.scene.add(border);
  }

  createRoads() {
    const roadMaterial = new THREE.MeshStandardMaterial({
      color: CONFIG.COLORS.road,
      roughness: 0.8
    });

    const mainRoadH = new THREE.Mesh(
      new THREE.PlaneGeometry(CONFIG.SIZES.parkWidth, CONFIG.SIZES.roadWidth),
      roadMaterial
    );
    mainRoadH.rotation.x = -Math.PI / 2;
    mainRoadH.position.y = 0.01;
    this.scene.add(mainRoadH);

    const mainRoadV = new THREE.Mesh(
      new THREE.PlaneGeometry(CONFIG.SIZES.roadWidth, CONFIG.SIZES.parkDepth),
      roadMaterial
    );
    mainRoadV.rotation.x = -Math.PI / 2;
    mainRoadV.position.y = 0.01;
    this.scene.add(mainRoadV);

    const roadPositions = [
      { x: 0, z: -35, w: CONFIG.SIZES.parkWidth, h: CONFIG.SIZES.roadWidth },
      { x: 0, z: 30, w: CONFIG.SIZES.parkWidth, h: CONFIG.SIZES.roadWidth },
      { x: -35, z: 0, w: CONFIG.SIZES.roadWidth, h: CONFIG.SIZES.parkDepth },
      { x: 35, z: 0, w: CONFIG.SIZES.roadWidth, h: CONFIG.SIZES.parkDepth }
    ];

    roadPositions.forEach(pos => {
      const road = new THREE.Mesh(
        new THREE.PlaneGeometry(pos.w, pos.h),
        roadMaterial
      );
      road.rotation.x = -Math.PI / 2;
      road.position.set(pos.x, 0.01, pos.z);
      this.scene.add(road);
    });
  }

  createGrid() {
    const gridHelper = new THREE.GridHelper(
      Math.max(CONFIG.SIZES.parkWidth, CONFIG.SIZES.parkDepth),
      50,
      0x1e3a5f,
      0x1a2332
    );
    gridHelper.position.y = 0.02;
    this.scene.add(gridHelper);
  }

  loadBuildings(buildings) {
    buildings.forEach(building => {
      const color = CONFIG.COLORS.building[building.type] || 0x888888;
      
      const geometry = new THREE.BoxGeometry(
        building.size.width,
        building.size.height,
        building.size.depth
      );
      
      const material = new THREE.MeshStandardMaterial({
        color: color,
        roughness: 0.7,
        metalness: 0.3,
        transparent: true,
        opacity: 0.9
      });
      
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(
        building.position.x,
        building.size.height / 2,
        building.position.z
      );
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData = { type: 'building', data: building };
      
      const edges = new THREE.EdgesGeometry(geometry);
      const lineMaterial = new THREE.LineBasicMaterial({ color: 0x00d4ff, transparent: true, opacity: 0.5 });
      const wireframe = new THREE.LineSegments(edges, lineMaterial);
      wireframe.position.copy(mesh.position);
      
      this.scene.add(mesh);
      this.scene.add(wireframe);
      this.buildings.set(building.id, { mesh, wireframe });
    });
  }

  loadPatrolPoints(points) {
    points.forEach(point => {
      const geometry = new THREE.CylinderGeometry(1, 1, 0.2, 16);
      const material = new THREE.MeshStandardMaterial({
        color: CONFIG.COLORS.patrolPoint,
        emissive: CONFIG.COLORS.patrolPoint,
        emissiveIntensity: 0.3,
        transparent: true,
        opacity: 0.8
      });
      
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(point.position.x, 0.1, point.position.z);
      mesh.userData = { type: 'patrolPoint', data: point };
      
      const ringGeometry = new THREE.RingGeometry(1.5, 2, 32);
      const ringMaterial = new THREE.MeshBasicMaterial({
        color: CONFIG.COLORS.patrolPoint,
        transparent: true,
        opacity: 0.5,
        side: THREE.DoubleSide
      });
      const ring = new THREE.Mesh(ringGeometry, ringMaterial);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(point.position.x, 0.15, point.position.z);
      
      this.scene.add(mesh);
      this.scene.add(ring);
      this.patrolPoints.set(point.id, { mesh, ring, data: point });
    });
  }

  loadRoutes(routes) {
    routes.forEach((route, routeIndex) => {
      const heightOffset = routeIndex * 0.15 + 0.1;
      const points = route.points.map(p => new THREE.Vector3(p.x, heightOffset, p.z));
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const material = new THREE.LineDashedMaterial({
        color: new THREE.Color(route.color),
        linewidth: 3,
        dashSize: 3,
        gapSize: 1.5,
        transparent: true,
        opacity: 0.85
      });
      
      const line = new THREE.Line(geometry, material);
      line.computeLineDistances();
      line.visible = this.showRoutes;
      line.renderOrder = routes.length - routeIndex;
      
      const group = new THREE.Group();
      group.add(line);
      
      points.forEach((point, index) => {
        const markerGeometry = new THREE.SphereGeometry(0.4, 8, 8);
        const markerMaterial = new THREE.MeshBasicMaterial({ 
          color: route.color,
          transparent: true,
          opacity: 0.9
        });
        const marker = new THREE.Mesh(markerGeometry, markerMaterial);
        marker.position.copy(point);
        marker.renderOrder = routes.length - routeIndex + 1;
        group.add(marker);
      });
      
      this.scene.add(group);
      this.routes.set(route.id, { group, data: route, height: heightOffset });
    });
  }

  loadCameras(cameras) {
    cameras.forEach(camera => {
      const group = new THREE.Group();
      
      const poleGeometry = new THREE.CylinderGeometry(0.1, 0.15, 5, 8);
      const poleMaterial = new THREE.MeshStandardMaterial({ color: 0x666666 });
      const pole = new THREE.Mesh(poleGeometry, poleMaterial);
      pole.position.y = 2.5;
      group.add(pole);
      
      const bodyGeometry = new THREE.BoxGeometry(0.8, 0.5, 0.5);
      const bodyMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x333333,
        emissive: 0x0066ff,
        emissiveIntensity: 0.3
      });
      const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
      body.position.y = 5.2;
      body.userData.isCameraBody = true;
      group.add(body);
      
      const lensGeometry = new THREE.CylinderGeometry(0.2, 0.3, 0.3, 16);
      const lensMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x00aaff,
        emissive: 0x00aaff,
        emissiveIntensity: 0.5,
        transparent: true,
        opacity: 0.8
      });
      const lens = new THREE.Mesh(lensGeometry, lensMaterial);
      lens.rotation.x = Math.PI / 2;
      lens.position.y = 5.2;
      lens.position.z = 0.4;
      group.add(lens);
      
      if (camera.status === 'online') {
        const indicatorGeometry = new THREE.SphereGeometry(0.15, 8, 8);
        const indicatorMaterial = new THREE.MeshBasicMaterial({ 
          color: 0x00ff00,
          transparent: true,
          opacity: 0.8
        });
        const indicator = new THREE.Mesh(indicatorGeometry, indicatorMaterial);
        indicator.position.y = 5.8;
        indicator.userData.isPulse = true;
        group.add(indicator);
      }
      
      const direction = new THREE.Vector3(0, 0, 1);
      direction.applyAxisAngle(new THREE.Vector3(0, 1, 0), (camera.angle || 0) * Math.PI / 180);
      const coneGeometry = new THREE.ConeGeometry(1, 8, 8, 1, true);
      const coneMaterial = new THREE.MeshBasicMaterial({
        color: 0x00aaff,
        transparent: true,
        opacity: 0.15,
        side: THREE.DoubleSide
      });
      const cone = new THREE.Mesh(coneGeometry, coneMaterial);
      cone.position.copy(direction.clone().multiplyScalar(4));
      cone.position.y = 5;
      cone.lookAt(group.position.clone().add(direction.clone().multiplyScalar(10)));
      cone.rotateX(Math.PI / 2);
      group.add(cone);
      
      group.position.set(camera.position.x, 0, camera.position.z);
      group.userData = { type: 'camera', data: camera };
      group.visible = this.showCameras;
      
      this.scene.add(group);
      this.cameras.set(camera.id, { group, data: camera });
    });
  }

  toggleCameras(show) {
    this.showCameras = show;
    this.cameras.forEach(cameraObj => {
      cameraObj.group.visible = show;
    });
  }

  selectCamera(cameraId) {
    if (this.selectedCameraId) {
      const prevObj = this.cameras.get(this.selectedCameraId);
      if (prevObj) {
        prevObj.group.traverse(child => {
          if (child.userData.isCameraBody && child.material) {
            child.material.emissive.setHex(0x0066ff);
            child.material.emissiveIntensity = 0.3;
          }
        });
      }
    }
    
    this.selectedCameraId = cameraId;
    
    if (cameraId) {
      const cameraObj = this.cameras.get(cameraId);
      if (cameraObj) {
        cameraObj.group.traverse(child => {
          if (child.userData.isCameraBody && child.material) {
            child.material.emissive.setHex(0xffff00);
            child.material.emissiveIntensity = 0.8;
          }
        });
      }
    }
  }

  startPlayback(trackData) {
    this.stopPlayback();
    this.playbackData = trackData;
    this.playbackTime = 0;
    this.playbackActive = true;
    
    const geometry = new THREE.BufferGeometry().setFromPoints(
      trackData.points.map(p => new THREE.Vector3(p.position.x, 0.3, p.position.z))
    );
    const material = new THREE.LineBasicMaterial({
      color: 0x00d4ff,
      transparent: true,
      opacity: 0.8,
      linewidth: 3
    });
    this.playbackTrack = new THREE.Line(geometry, material);
    this.scene.add(this.playbackTrack);
    
    const bodyGeometry = new THREE.CylinderGeometry(0.8, 1, 3, 8);
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: 0xff00ff,
      emissive: 0xff00ff,
      emissiveIntensity: 0.5
    });
    this.playbackMesh = new THREE.Mesh(bodyGeometry, bodyMaterial);
    this.playbackMesh.position.y = 1.5;
    this.scene.add(this.playbackMesh);
    
    const headGeometry = new THREE.SphereGeometry(0.6, 16, 16);
    const headMaterial = new THREE.MeshStandardMaterial({ color: 0xffe4c4 });
    const head = new THREE.Mesh(headGeometry, headMaterial);
    head.position.y = 3.5;
    this.playbackMesh.add(head);
    
    this.updatePlaybackPosition();
  }

  stopPlayback() {
    this.playbackActive = false;
    this.playbackData = null;
    this.playbackTime = 0;
    
    if (this.playbackMesh) {
      this.scene.remove(this.playbackMesh);
      this.playbackMesh = null;
    }
    if (this.playbackTrack) {
      this.scene.remove(this.playbackTrack);
      this.playbackTrack = null;
    }
  }

  updatePlaybackPosition() {
    if (!this.playbackData || !this.playbackMesh) return;
    
    const points = this.playbackData.points;
    const totalDuration = (new Date(points[points.length - 1].timestamp) - new Date(points[0].timestamp)) / 1000;
    const currentTime = this.playbackTime * totalDuration;
    
    let targetIndex = 0;
    for (let i = 0; i < points.length - 1; i++) {
      const t1 = (new Date(points[i].timestamp) - new Date(points[0].timestamp)) / 1000;
      const t2 = (new Date(points[i + 1].timestamp) - new Date(points[0].timestamp)) / 1000;
      if (currentTime >= t1 && currentTime < t2) {
        const alpha = (currentTime - t1) / (t2 - t1);
        const p1 = points[i].position;
        const p2 = points[i + 1].position;
        this.playbackMesh.position.x = p1.x + (p2.x - p1.x) * alpha;
        this.playbackMesh.position.z = p1.z + (p2.z - p1.z) * alpha;
        targetIndex = i;
        break;
      }
    }
    
    if (currentTime >= totalDuration) {
      const lastPoint = points[points.length - 1].position;
      this.playbackMesh.position.x = lastPoint.x;
      this.playbackMesh.position.z = lastPoint.z;
      targetIndex = points.length - 1;
    }
    
    if (this.onPlaybackUpdate) {
      this.onPlaybackUpdate({
        time: this.playbackTime,
        currentTime: currentTime,
        totalDuration: totalDuration,
        pointIndex: targetIndex
      });
    }
  }

  setPlaybackTime(time) {
    this.playbackTime = Math.max(0, Math.min(1, time));
    this.updatePlaybackPosition();
  }

  setPlaybackSpeed(speed) {
    this.playbackSpeed = speed;
  }

  loadPersonnel(personnelList) {
    personnelList.forEach(person => {
      this.createPersonnelMesh(person);
      this.personnelTargets.set(person.id, {
        x: person.position.x,
        z: person.position.z,
        currentX: person.position.x,
        currentZ: person.position.z
      });
    });
  }

  createPersonnelMesh(person) {
    const group = new THREE.Group();
    
    const bodyGeometry = new THREE.CylinderGeometry(0.8, 1, 3, 8);
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: CONFIG.COLORS.personnel,
      emissive: CONFIG.COLORS.personnel,
      emissiveIntensity: 0.5
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 1.5;
    body.castShadow = true;
    group.add(body);
    
    const headGeometry = new THREE.SphereGeometry(0.6, 16, 16);
    const headMaterial = new THREE.MeshStandardMaterial({ color: 0xffe4c4 });
    const head = new THREE.Mesh(headGeometry, headMaterial);
    head.position.y = 3.5;
    head.castShadow = true;
    group.add(head);
    
    const ringGeometry = new THREE.RingGeometry(1.5, 2, 32);
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: CONFIG.COLORS.personnel,
      transparent: true,
      opacity: 0.5,
      side: THREE.DoubleSide
    });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.05;
    group.add(ring);
    
    if (person.status === 'on_duty') {
      const pulseGeometry = new THREE.RingGeometry(2, 2.5, 32);
      const pulseMaterial = new THREE.MeshBasicMaterial({
        color: 0x00ff88,
        transparent: true,
        opacity: 0.8,
        side: THREE.DoubleSide
      });
      const pulse = new THREE.Mesh(pulseGeometry, pulseMaterial);
      pulse.rotation.x = -Math.PI / 2;
      pulse.position.y = 0.03;
      pulse.userData.isPulse = true;
      group.add(pulse);
    }
    
    group.position.set(person.position.x, 0, person.position.z);
    group.userData = { type: 'personnel', data: person };
    
    this.scene.add(group);
    this.personnel.set(person.id, { group, data: person });
  }

  updatePersonnelPosition(personId, position) {
    const personObj = this.personnel.get(personId);
    if (personObj) {
      personObj.data.position = position;
      
      const target = this.personnelTargets.get(personId);
      if (target) {
        target.x = position.x;
        target.z = position.z;
      } else {
        this.personnelTargets.set(personId, {
          x: position.x,
          z: position.z,
          currentX: position.x,
          currentZ: position.z
        });
        personObj.group.position.set(position.x, 0, position.z);
      }
    }
  }

  updatePersonnelSmooth(deltaTime) {
    const lerpFactor = Math.min(deltaTime * 5, 1);
    this.personnelTargets.forEach((target, personId) => {
      const personObj = this.personnel.get(personId);
      if (!personObj) return;
      
      target.currentX += (target.x - target.currentX) * lerpFactor;
      target.currentZ += (target.z - target.currentZ) * lerpFactor;
      
      personObj.group.position.x = target.currentX;
      personObj.group.position.z = target.currentZ;
    });
  }

  updatePersonnelStatus(personId, status) {
    const personObj = this.personnel.get(personId);
    if (personObj) {
      personObj.data.status = status;
      
      const pulse = personObj.group.children.find(c => c.userData.isPulse);
      if (status === 'on_duty' && !pulse) {
        const pulseGeometry = new THREE.RingGeometry(2, 2.5, 32);
        const pulseMaterial = new THREE.MeshBasicMaterial({
          color: 0x00ff88,
          transparent: true,
          opacity: 0.8,
          side: THREE.DoubleSide
        });
        const newPulse = new THREE.Mesh(pulseGeometry, pulseMaterial);
        newPulse.rotation.x = -Math.PI / 2;
        newPulse.position.y = 0.03;
        newPulse.userData.isPulse = true;
        personObj.group.add(newPulse);
      } else if (status !== 'on_duty' && pulse) {
        personObj.group.remove(pulse);
      }
    }
  }

  addTrackPoint(personnelId, position) {
    let trackObj = this.tracks.get(personnelId);
    
    if (!trackObj) {
      const geometry = new THREE.BufferGeometry();
      const material = new THREE.LineBasicMaterial({
        color: CONFIG.COLORS.track,
        transparent: true,
        opacity: 0.8
      });
      const line = new THREE.Line(geometry, material);
      line.visible = this.showTracks;
      this.scene.add(line);
      trackObj = { line, points: [] };
      this.tracks.set(personnelId, trackObj);
    }
    
    trackObj.points.push(new THREE.Vector3(position.x, 0.2, position.z));
    
    if (trackObj.points.length > 100) {
      trackObj.points.shift();
    }
    
    trackObj.line.geometry.dispose();
    trackObj.line.geometry = new THREE.BufferGeometry().setFromPoints(trackObj.points);
  }

  addAnomaly(anomaly) {
    const group = new THREE.Group();
    
    const geometry = new THREE.ConeGeometry(2, 4, 8);
    const material = new THREE.MeshStandardMaterial({
      color: new THREE.Color(anomaly.color),
      emissive: new THREE.Color(anomaly.color),
      emissiveIntensity: 0.5,
      transparent: true,
      opacity: 0.9
    });
    
    const cone = new THREE.Mesh(geometry, material);
    cone.position.y = 2;
    cone.rotation.x = Math.PI;
    group.add(cone);
    
    const ringGeometry = new THREE.RingGeometry(2, 3, 32);
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: new THREE.Color(anomaly.color),
      transparent: true,
      opacity: 0.6,
      side: THREE.DoubleSide
    });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.1;
    ring.userData.isPulse = true;
    group.add(ring);
    
    group.position.set(anomaly.position.x, 0, anomaly.position.z);
    group.userData = { type: 'anomaly', data: anomaly };
    
    this.scene.add(group);
    this.anomalies.set(anomaly.id, { group, data: anomaly, createdAt: Date.now() });
    
    setTimeout(() => {
      this.removeAnomaly(anomaly.id);
    }, 30000);
  }

  removeAnomaly(anomalyId) {
    const anomalyObj = this.anomalies.get(anomalyId);
    if (anomalyObj) {
      this.scene.remove(anomalyObj.group);
      this.anomalies.delete(anomalyId);
    }
  }

  selectPersonnel(personnelId) {
    if (this.selectedPersonnelId) {
      const prevObj = this.personnel.get(this.selectedPersonnelId);
      if (prevObj) {
        prevObj.group.children.forEach(child => {
          if (child.material) {
            child.material.emissive.setHex(CONFIG.COLORS.personnel);
          }
        });
      }
    }
    
    this.selectedPersonnelId = personnelId;
    
    if (personnelId) {
      const personObj = this.personnel.get(personnelId);
      if (personObj) {
        personObj.group.children.forEach(child => {
          if (child.material && child.material.emissive) {
            child.material.emissive.setHex(CONFIG.COLORS.personnelSelected);
          }
        });
      }
    }
  }

  focusOnPersonnel(personnelId) {
    const personObj = this.personnel.get(personnelId);
    if (personObj) {
      const target = personObj.group.position.clone();
      target.y += 20;
      target.x += 30;
      target.z += 30;
      
      this.camera.position.lerp(target, 0.1);
      this.controls.target.lerp(personObj.group.position, 0.1);
    }
  }

  toggleLabels(show) {
    this.showLabels = show;
    this.updateLabels();
  }

  toggleRoutes(show) {
    this.showRoutes = show;
    this.routes.forEach(route => {
      route.group.visible = show;
    });
  }

  toggleTracks(show) {
    this.showTracks = show;
    this.tracks.forEach(track => {
      track.line.visible = show;
    });
  }

  resetView() {
    this.camera.position.set(80, 80, 80);
    this.controls.target.set(0, 0, 0);
    this.controls.update();
  }

  updateLabels() {
    if (!this.showLabels) {
      this.labelElements.forEach((label) => {
        label.style.display = 'none';
      });
      return;
    }

    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    const halfWidth = width / 2;
    const halfHeight = height / 2;

    this.personnel.forEach((personObj, id) => {
      let label = this.labelElements.get(id);
      
      if (!label) {
        label = document.createElement('div');
        label.className = 'label person';
        label.textContent = personObj.data.name;
        label.style.cssText = `
          position: absolute;
          background: rgba(0, 212, 255, 0.9);
          color: white;
          padding: 4px 10px;
          border-radius: 4px;
          font-size: 12px;
          white-space: nowrap;
          pointer-events: auto;
          cursor: pointer;
          font-weight: 500;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
          transition: opacity 0.2s;
          z-index: 100;
        `;
        label.onclick = (e) => {
          e.stopPropagation();
          if (this.onPersonnelClick) {
            this.onPersonnelClick(personObj.data);
          }
        };
        this.labelContainer.appendChild(label);
        this.labelElements.set(id, label);
      }

      const position = personObj.group.position.clone();
      position.y += 6;

      const screenPos = position.project(this.camera);
      
      if (screenPos.z < 1 && screenPos.z > -1) {
        const x = screenPos.x * halfWidth + halfWidth;
        const y = -screenPos.y * halfHeight + halfHeight;
        
        if (x >= -50 && x <= width + 50 && y >= -20 && y <= height + 20) {
          label.style.display = 'block';
          label.style.left = x + 'px';
          label.style.top = y + 'px';
          label.style.transform = 'translate(-50%, -50%)';
        } else {
          label.style.display = 'none';
        }
      } else {
        label.style.display = 'none';
      }
    });

    this.labelElements.forEach((label, id) => {
      if (!this.personnel.has(id)) {
        label.remove();
        this.labelElements.delete(id);
      }
    });
  }

  setupEventListeners() {
    window.addEventListener('resize', () => this.onResize());
    
    this.container.addEventListener('click', (event) => this.onClick(event));
  }

  onResize() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  onClick(event) {
    const rect = this.container.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    
    this.raycaster.setFromCamera(this.mouse, this.camera);
    
    const allMeshes = [];
    this.personnel.forEach(personObj => {
      personObj.group.traverse(child => {
        if (child.isMesh) {
          allMeshes.push(child);
        }
      });
    });
    
    if (this.showCameras) {
      this.cameras.forEach(cameraObj => {
        cameraObj.group.traverse(child => {
          if (child.isMesh) {
            allMeshes.push(child);
          }
        });
      });
    }
    
    const intersects = this.raycaster.intersectObjects(allMeshes);
    
    if (intersects.length > 0) {
      let obj = intersects[0].object;
      while (obj.parent && !obj.userData.type) {
        obj = obj.parent;
      }
      
      if (obj.userData.type === 'personnel' && this.onPersonnelClick) {
        this.onPersonnelClick(obj.userData.data);
      } else if (obj.userData.type === 'camera' && this.onCameraClick) {
        this.selectCamera(obj.userData.data.id);
        this.onCameraClick(obj.userData.data);
      }
    }
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    
    const time = Date.now() * 0.001;
    if (!this.lastTime) this.lastTime = time;
    const deltaTime = time - this.lastTime;
    this.lastTime = time;
    
    this.updatePersonnelSmooth(deltaTime);
    
    if (this.playbackActive && this.playbackData) {
      const points = this.playbackData.points;
      const totalDuration = (new Date(points[points.length - 1].timestamp) - new Date(points[0].timestamp)) / 1000;
      this.playbackTime += (deltaTime * this.playbackSpeed) / Math.max(totalDuration, 1);
      if (this.playbackTime >= 1) {
        this.playbackTime = 1;
      }
      this.updatePlaybackPosition();
    }
    
    this.personnel.forEach(personObj => {
      personObj.group.children.forEach(child => {
        if (child.userData.isPulse) {
          const scale = 1 + Math.sin(time * 3) * 0.2;
          child.scale.set(scale, scale, 1);
          child.material.opacity = 0.5 + Math.sin(time * 3) * 0.3;
        }
      });
    });
    
    this.anomalies.forEach(anomalyObj => {
      anomalyObj.group.children.forEach(child => {
        if (child.userData.isPulse) {
          const scale = 1 + Math.sin(time * 5) * 0.3;
          child.scale.set(scale, scale, 1);
          child.material.opacity = 0.4 + Math.sin(time * 5) * 0.3;
        }
      });
      anomalyObj.group.rotation.y += 0.02;
    });
    
    this.patrolPoints.forEach(pointObj => {
      pointObj.ring.rotation.z += 0.01;
    });
    
    this.controls.update();
    this.updateLabels();
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    if (this.labelContainer) {
      this.labelContainer.remove();
    }
    this.labelElements.clear();
    
    if (this.renderer) {
      this.renderer.dispose();
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
