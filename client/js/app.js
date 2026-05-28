class PatrolApp {
  constructor() {
    this.scene = null;
    this.ui = null;
    this.socket = null;
    
    this.personnelData = [];
    this.routesData = [];
    this.camerasData = [];
    this.patrolTasks = [];
    this.historicalTracks = [];
    
    this.selectedPersonnelId = null;
    this.selectedTrackId = null;
    this.activeRoutes = {};
    this.checkinCount = 0;
    this.anomalyCount = 0;
    
    this.isPlaybackMode = false;
    this.isPlaying = false;
    this.currentPlaybackTrack = null;
    
    this.init();
  }

  init() {
    this.ui = new UIManager();
    
    const container = document.getElementById('three-container');
    this.scene = new PatrolScene(container);
    
    this.scene.onPersonnelClick = (person) => this.handlePersonnelClick(person);
    this.scene.onCameraClick = (camera) => this.handleCameraClick(camera);
    this.scene.onPlaybackUpdate = (data) => this.handlePlaybackUpdate(data);
    
    this.setupAllControls();
    this.connectToServer();
    this.loadInitialData();
  }

  setupAllControls() {
    this.ui.setupControlButtons({
      onResetView: () => this.scene.resetView(),
      onToggleLabels: (show) => this.scene.toggleLabels(show),
      onToggleRoutes: (show) => this.scene.toggleRoutes(show),
      onToggleTracks: (show) => this.scene.toggleTracks(show),
      onToggleCameras: (show) => this.scene.toggleCameras(show)
    });

    this.ui.setupNavTabs({
      onTabChange: (tabId) => this.handleTabChange(tabId)
    });

    this.ui.setupPlaybackControls({
      onToggle: () => this.togglePlayback(),
      onPrev: () => this.skipPlayback(-0.05),
      onNext: () => this.skipPlayback(0.05),
      onStop: () => this.stopPlayback(),
      onSeek: (time) => this.seekPlayback(time),
      onSpeedChange: (speed) => this.scene.setPlaybackSpeed(speed)
    });

    this.ui.setupCameraModal({
      onClose: () => this.scene.selectCamera(null)
    });

    if (this.ui.elements.btnRefreshTasks) {
      this.ui.elements.btnRefreshTasks.onclick = () => this.refreshTasks();
    }

    if (this.ui.elements.btnQueryTracks) {
      this.ui.elements.btnQueryTracks.onclick = () => this.queryHistoricalTracks();
    }

    this.ui.elements.btnToggleCameras.classList.add('active');
  }

  connectToServer() {
    try {
      this.socket = io(CONFIG.SOCKET_URL, {
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000
      });

      this.socket.on('connect', () => {
        this.ui.setConnectionStatus(true);
        this.ui.showNotification('系统连接成功', '已连接到巡更数据服务', 'success');
      });

      this.socket.on('disconnect', () => {
        this.ui.setConnectionStatus(false);
      });

      this.socket.on('initialData', (data) => {
        this.handleInitialData(data);
      });

      this.socket.on('personnelUpdate', (data) => {
        if (!this.isPlaybackMode) {
          this.handlePersonnelUpdate(data);
        }
      });

      this.socket.on('checkin', (data) => {
        this.handleCheckin(data);
      });

      this.socket.on('trackUpdate', (data) => {
        if (!this.isPlaybackMode) {
          this.handleTrackUpdate(data);
        }
      });

      this.socket.on('anomaly', (data) => {
        this.handleAnomaly(data);
      });

      this.socket.on('tasksUpdate', (data) => {
        this.handleTasksUpdate(data);
      });

      this.socket.on('connect_error', () => {
        this.ui.setConnectionStatus(false);
      });

    } catch (error) {
      console.error('Socket connection error:', error);
      this.ui.setConnectionStatus(false);
      this.loadMockData();
    }
  }

  async loadInitialData() {
    try {
      const response = await fetch(`${CONFIG.API_BASE_URL}/api/statistics`, {
        headers: { 'Accept': 'application/json' }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Not a JSON response');
      }
      
      const data = await response.json();
      if (data.success) {
        this.ui.updateStatistics(data.data);
        this.checkinCount = data.data.todayCheckins || 0;
        this.anomalyCount = data.data.pendingAnomalies || 0;
      }
    } catch (error) {
      console.error('Failed to load statistics:', error);
    }
  }

  loadMockData() {
    this.ui.showNotification('使用本地模拟数据', '无法连接到服务器，已切换到本地演示模式', 'warning');
    
    setTimeout(() => {
      const mockBuildings = [
        { id: 'b1', name: '行政办公楼', type: 'office', position: { x: -30, y: 0, z: -20 }, size: { width: 20, height: 30, depth: 15 } },
        { id: 'b2', name: '研发中心 A', type: 'office', position: { x: 10, y: 0, z: -35 }, size: { width: 18, height: 25, depth: 18 } },
        { id: 'b3', name: '研发中心 B', type: 'office', position: { x: 40, y: 0, z: -25 }, size: { width: 18, height: 28, depth: 16 } },
        { id: 'b4', name: '生产车间 1 号', type: 'factory', position: { x: -40, y: 0, z: 20 }, size: { width: 25, height: 15, depth: 30 } },
        { id: 'b5', name: '生产车间 2 号', type: 'factory', position: { x: -10, y: 0, z: 35 }, size: { width: 28, height: 18, depth: 25 } },
        { id: 'b6', name: '仓库', type: 'warehouse', position: { x: 30, y: 0, z: 30 }, size: { width: 22, height: 12, depth: 28 } },
        { id: 'b7', name: '员工宿舍', type: 'residential', position: { x: 50, y: 0, z: 10 }, size: { width: 16, height: 35, depth: 14 } },
        { id: 'b8', name: '食堂', type: 'commercial', position: { x: -50, y: 0, z: 0 }, size: { width: 18, height: 10, depth: 20 } }
      ];

      const mockPatrolPoints = [
        { id: 'p1', name: '大门岗亭', type: 'gate', position: { x: 0, y: 0, z: -50 }, status: 'normal' },
        { id: 'p2', name: '行政楼入口', type: 'entrance', position: { x: -30, y: 0, z: -30 }, status: 'normal' },
        { id: 'p3', name: '研发 A 栋一楼', type: 'floor', position: { x: 10, y: 0, z: -45 }, status: 'normal' },
        { id: 'p4', name: '研发 B 栋一楼', type: 'floor', position: { x: 40, y: 0, z: -35 }, status: 'normal' },
        { id: 'p5', name: '1 号车间入口', type: 'entrance', position: { x: -40, y: 0, z: 5 }, status: 'normal' },
        { id: 'p6', name: '2 号车间入口', type: 'entrance', position: { x: -10, y: 0, z: 20 }, status: 'normal' },
        { id: 'p7', name: '仓库入口', type: 'warehouse', position: { x: 30, y: 0, z: 15 }, status: 'normal' },
        { id: 'p8', name: '宿舍楼入口', type: 'entrance', position: { x: 50, y: 0, z: -5 }, status: 'normal' },
        { id: 'p9', name: '食堂入口', type: 'entrance', position: { x: -50, y: 0, z: -10 }, status: 'normal' },
        { id: 'p10', name: '停车场', type: 'parking', position: { x: 20, y: 0, z: -50 }, status: 'normal' },
        { id: 'p11', name: '监控中心', type: 'control', position: { x: 0, y: 0, z: 0 }, status: 'normal' },
        { id: 'p12', name: '配电室', type: 'utility', position: { x: -20, y: 0, z: 40 }, status: 'normal' }
      ];

      const mockRoutes = [
        {
          id: 'r1',
          name: '白班巡逻路线 A',
          shift: 'day',
          color: '#00ff88',
          points: [
            { x: 0, y: 0, z: -50 },
            { x: -30, y: 0, z: -30 },
            { x: 10, y: 0, z: -45 },
            { x: 40, y: 0, z: -35 },
            { x: 30, y: 0, z: 15 },
            { x: 50, y: 0, z: -5 },
            { x: 0, y: 0, z: 0 }
          ]
        },
        {
          id: 'r2',
          name: '白班巡逻路线 B',
          shift: 'day',
          color: '#00aaff',
          points: [
            { x: 0, y: 0, z: -50 },
            { x: -50, y: 0, z: -10 },
            { x: -40, y: 0, z: 5 },
            { x: -10, y: 0, z: 20 },
            { x: -20, y: 0, z: 40 },
            { x: 0, y: 0, z: 0 }
          ]
        },
        {
          id: 'r3',
          name: '夜班巡逻路线',
          shift: 'night',
          color: '#ffaa00',
          points: [
            { x: 0, y: 0, z: -50 },
            { x: 20, y: 0, z: -50 },
            { x: 40, y: 0, z: -35 },
            { x: 30, y: 0, z: 15 },
            { x: 50, y: 0, z: -5 },
            { x: -20, y: 0, z: 40 },
            { x: -10, y: 0, z: 20 },
            { x: -40, y: 0, z: 5 },
            { x: -50, y: 0, z: -10 },
            { x: -30, y: 0, z: -30 },
            { x: 0, y: 0, z: 0 }
          ]
        }
      ];

      const mockPersonnel = [
        { id: 'u1', name: '张伟', role: 'security', status: 'on_duty', position: { x: 0, y: 0, z: -45 }, lastUpdate: new Date().toISOString(), routeId: 'r1', deviceId: 'd001' },
        { id: 'u2', name: '李明', role: 'security', status: 'on_duty', position: { x: -35, y: 0, z: -25 }, lastUpdate: new Date().toISOString(), routeId: 'r2', deviceId: 'd002' },
        { id: 'u3', name: '王芳', role: 'supervisor', status: 'on_duty', position: { x: 15, y: 0, z: -40 }, lastUpdate: new Date().toISOString(), routeId: 'r1', deviceId: 'd003' },
        { id: 'u4', name: '刘强', role: 'security', status: 'on_duty', position: { x: 35, y: 0, z: 10 }, lastUpdate: new Date().toISOString(), routeId: 'r3', deviceId: 'd004' },
        { id: 'u5', name: '陈静', role: 'security', status: 'rest', position: { x: 0, y: 0, z: 0 }, lastUpdate: new Date().toISOString(), routeId: null, deviceId: 'd005' },
        { id: 'u6', name: '赵刚', role: 'security', status: 'on_duty', position: { x: -15, y: 0, z: 30 }, lastUpdate: new Date().toISOString(), routeId: 'r2', deviceId: 'd006' }
      ];

      const mockCameras = [
        { id: 'cam1', name: '大门摄像头', patrolPointId: 'p1', position: { x: 0, y: 5, z: -48 }, status: 'online', angle: 0 },
        { id: 'cam2', name: '行政楼摄像头', patrolPointId: 'p2', position: { x: -30, y: 5, z: -28 }, status: 'online', angle: 45 },
        { id: 'cam3', name: '研发 A 栋摄像头', patrolPointId: 'p3', position: { x: 10, y: 5, z: -43 }, status: 'online', angle: 90 },
        { id: 'cam4', name: '研发 B 栋摄像头', patrolPointId: 'p4', position: { x: 40, y: 5, z: -33 }, status: 'online', angle: 135 },
        { id: 'cam5', name: '1 号车间摄像头', patrolPointId: 'p5', position: { x: -40, y: 5, z: 7 }, status: 'online', angle: 180 },
        { id: 'cam6', name: '2 号车间摄像头', patrolPointId: 'p6', position: { x: -10, y: 5, z: 22 }, status: 'online', angle: 225 },
        { id: 'cam7', name: '仓库摄像头', patrolPointId: 'p7', position: { x: 30, y: 5, z: 17 }, status: 'online', angle: 270 },
        { id: 'cam8', name: '宿舍楼摄像头', patrolPointId: 'p8', position: { x: 50, y: 5, z: -3 }, status: 'online', angle: 315 },
        { id: 'cam9', name: '食堂摄像头', patrolPointId: 'p9', position: { x: -50, y: 5, z: -8 }, status: 'online', angle: 0 },
        { id: 'cam10', name: '停车场摄像头', patrolPointId: 'p10', position: { x: 20, y: 5, z: -48 }, status: 'online', angle: 60 },
        { id: 'cam11', name: '监控中心摄像头', patrolPointId: 'p11', position: { x: 0, y: 5, z: 2 }, status: 'online', angle: 120 },
        { id: 'cam12', name: '配电室摄像头', patrolPointId: 'p12', position: { x: -20, y: 5, z: 42 }, status: 'online', angle: 240 }
      ];

      const mockTasks = [
        { id: 'task_mock_1', personnelId: 'u3', personnelName: '王芳', routeId: 'r1', routeName: '白班巡逻路线 A', routeColor: '#00ff88', type: 'supervisor', startTime: new Date().toISOString(), status: 'in_progress', priority: 'high' },
        { id: 'task_mock_2', personnelId: 'u1', personnelName: '张伟', routeId: 'r1', routeName: '白班巡逻路线 A', routeColor: '#00ff88', type: 'patrol', startTime: new Date().toISOString(), status: 'in_progress', priority: 'normal' },
        { id: 'task_mock_3', personnelId: 'u2', personnelName: '李明', routeId: 'r2', routeName: '白班巡逻路线 B', routeColor: '#00aaff', type: 'patrol', startTime: new Date().toISOString(), status: 'in_progress', priority: 'normal' },
        { id: 'task_mock_4', personnelId: 'u4', personnelName: '刘强', routeId: 'r3', routeName: '夜班巡逻路线', routeColor: '#ffaa00', type: 'patrol', startTime: new Date().toISOString(), status: 'in_progress', priority: 'normal' },
        { id: 'task_mock_5', personnelId: 'u6', personnelName: '赵刚', routeId: 'r2', routeName: '白班巡逻路线 B', routeColor: '#00aaff', type: 'patrol', startTime: new Date().toISOString(), status: 'in_progress', priority: 'normal' }
      ];

      this.handleInitialData({
        buildings: mockBuildings,
        patrolPoints: mockPatrolPoints,
        routes: mockRoutes,
        personnel: mockPersonnel,
        cameras: mockCameras,
        patrolTasks: mockTasks,
        checkinRecords: [],
        anomalyReports: []
      });

      this.startMockUpdates();
    }, 500);
  }

  startMockUpdates() {
    setInterval(() => {
      if (this.isPlaybackMode) return;
      
      this.personnelData = this.personnelData.map(person => {
        if (person.status !== 'on_duty') return person;
        
        const route = this.routesData.find(r => r.id === person.routeId);
        if (!route) return person;

        const currentPos = person.position;
        const routePoints = route.points;

        let nearestIndex = 0;
        let minDist = Infinity;
        routePoints.forEach((p, i) => {
          const dist = Math.sqrt(Math.pow(p.x - currentPos.x, 2) + Math.pow(p.z - currentPos.z, 2));
          if (dist < minDist) {
            minDist = dist;
            nearestIndex = i;
          }
        });

        const targetIndex = (nearestIndex + 1) % routePoints.length;
        const targetPoint = routePoints[targetIndex];

        const dx = targetPoint.x - currentPos.x;
        const dz = targetPoint.z - currentPos.z;
        const dist = Math.sqrt(dx * dx + dz * dz);

        if (dist < 2) {
          return { ...person, position: { ...targetPoint }, lastUpdate: new Date().toISOString() };
        }

        const speed = 0.08;
        const moveX = (dx / dist) * speed * (Math.random() * 0.5 + 0.75) * 5;
        const moveZ = (dz / dist) * speed * (Math.random() * 0.5 + 0.75) * 5;

        return {
          ...person,
          position: { x: currentPos.x + moveX, y: 0, z: currentPos.z + moveZ },
          lastUpdate: new Date().toISOString()
        };
      });

      this.handlePersonnelUpdate(this.personnelData);
    }, 2000);

    setInterval(() => {
      if (this.isPlaybackMode) return;
      
      if (Math.random() < 0.4) {
        const onDuty = this.personnelData.filter(p => p.status === 'on_duty');
        if (onDuty.length > 0) {
          const person = onDuty[Math.floor(Math.random() * onDuty.length)];
          this.handleCheckin({
            id: `mock_${Date.now()}`,
            personnelId: person.id,
            personnelName: person.name,
            pointName: '巡更点',
            timestamp: new Date().toISOString(),
            status: 'normal'
          });
        }
      }
    }, 5000);

    setInterval(() => {
      if (this.isPlaybackMode) return;
      
      if (Math.random() < 0.2) {
        const onDuty = this.personnelData.filter(p => p.status === 'on_duty');
        if (onDuty.length > 0) {
          const person = onDuty[Math.floor(Math.random() * onDuty.length)];
          const types = [
            { type: 'equipment_failure', name: '设备故障', level: 'medium', color: '#ffaa00' },
            { type: 'suspicious_activity', name: '可疑人员', level: 'medium', color: '#ffaa00' },
            { type: 'missed_checkin', name: '漏检', level: 'low', color: '#ffff00' }
          ];
          const anomalyType = types[Math.floor(Math.random() * types.length)];
          this.handleAnomaly({
            id: `anomaly_${Date.now()}`,
            personnelId: person.id,
            personnelName: person.name,
            type: anomalyType.type,
            typeName: anomalyType.name,
            level: anomalyType.level,
            color: anomalyType.color,
            position: { ...person.position },
            description: `${anomalyType.name} - 请立即处理`,
            timestamp: new Date().toISOString(),
            status: 'pending'
          });
        }
      }
    }, 15000);
  }

  handleInitialData(data) {
    this.personnelData = data.personnel || [];
    this.routesData = data.routes || [];
    this.camerasData = data.cameras || [];
    this.patrolTasks = data.patrolTasks || [];

    if (data.buildings) {
      this.scene.loadBuildings(data.buildings);
    }
    if (data.patrolPoints) {
      this.scene.loadPatrolPoints(data.patrolPoints);
    }
    if (data.routes) {
      this.scene.loadRoutes(data.routes);
      data.routes.forEach(route => {
        this.activeRoutes[route.id] = true;
      });
    }
    if (data.personnel) {
      this.scene.loadPersonnel(data.personnel);
    }
    if (data.cameras) {
      this.scene.loadCameras(data.cameras);
    }

    this.updateUI();
    this.ui.renderTaskList(this.patrolTasks);
    this.ui.populatePersonnelFilter(this.personnelData);

    if (data.checkinRecords) {
      data.checkinRecords.forEach(record => {
        this.ui.addCheckinRecord(record);
      });
    }

    if (data.anomalyReports) {
      data.anomalyReports.forEach(anomaly => {
        this.ui.addAnomalyReport(anomaly);
        this.scene.addAnomaly(anomaly);
      });
    }
  }

  handlePersonnelUpdate(data) {
    this.personnelData = data;
    
    data.forEach(person => {
      this.scene.updatePersonnelPosition(person.id, person.position);
      this.scene.updatePersonnelStatus(person.id, person.status);
      
      if (Math.random() < 0.3 && person.status === 'on_duty') {
        this.scene.addTrackPoint(person.id, person.position);
      }
    });

    this.updateUI();
  }

  handleCheckin(data) {
    this.ui.addCheckinRecord(data);
    this.checkinCount++;
    this.ui.updateStatistics({
      todayCheckins: this.checkinCount,
      totalPersonnel: this.personnelData.length,
      activePersonnel: this.personnelData.filter(p => p.status === 'on_duty').length,
      pendingAnomalies: this.anomalyCount
    });
    this.ui.showNotification('巡更打卡', `${data.personnelName} 在 ${data.pointName} 打卡成功`, 'success');
  }

  handleTrackUpdate(data) {
    this.scene.addTrackPoint(data.personnelId, data.trackPoint.position);
  }

  handleAnomaly(data) {
    this.ui.addAnomalyReport(data);
    this.scene.addAnomaly(data);
    this.anomalyCount++;
    this.ui.updateStatistics({
      todayCheckins: this.checkinCount,
      totalPersonnel: this.personnelData.length,
      activePersonnel: this.personnelData.filter(p => p.status === 'on_duty').length,
      pendingAnomalies: this.anomalyCount
    });
    
    const notifyType = data.level === 'high' ? 'danger' : 'warning';
    this.ui.showNotification('异常上报', `${data.typeName} - ${data.personnelName}`, notifyType);
  }

  handlePersonnelClick(person) {
    this.selectedPersonnelId = person.id;
    this.scene.selectPersonnel(person.id);
    
    const route = this.routesData.find(r => r.id === person.routeId);
    this.ui.showPersonDetail(person, route ? route.name : '');
    this.scene.focusOnPersonnel(person.id);
    this.updateUI();
  }

  handleCameraClick(camera) {
    this.ui.showCameraModal(camera);
  }

  handleTasksUpdate(data) {
    this.patrolTasks = data;
    this.ui.renderTaskList(this.patrolTasks);
    this.ui.showNotification('任务更新', '巡更任务分配已更新', 'success');
  }

  handleTabChange(tabId) {
    if (tabId === 'playback') {
      this.queryHistoricalTracks();
    } else if (tabId === 'tasks') {
      this.refreshTasks();
    }
  }

  handlePlaybackUpdate(data) {
    this.ui.updatePlaybackTime(data.time, data.currentTime, data.totalDuration);
  }

  async refreshTasks() {
    try {
      const response = await fetch(`${CONFIG.API_BASE_URL}/api/patrol-tasks/assign`, {
        method: 'POST'
      });
      const data = await response.json();
      if (data.success) {
        this.handleTasksUpdate(data.data);
      }
    } catch (error) {
      console.error('Failed to refresh tasks:', error);
      const now = new Date().toISOString();
      this.patrolTasks = this.patrolTasks.map(task => ({
        ...task,
        startTime: now
      }));
      this.ui.renderTaskList(this.patrolTasks);
      this.ui.showNotification('任务更新', '巡更任务分配已更新', 'success');
    }
  }

  async queryHistoricalTracks() {
    const personnelId = this.ui.elements.filterPersonnel.value;
    const date = this.ui.elements.filterDate.value;
    
    let url = `${CONFIG.API_BASE_URL}/api/historical-tracks?limit=20`;
    if (personnelId) url += `&personnelId=${personnelId}`;
    if (date) url += `&date=${date}`;
    
    try {
      const response = await fetch(url);
      const data = await response.json();
      if (data.success) {
        this.historicalTracks = data.data;
        this.ui.renderTrackList(this.historicalTracks, this.selectedTrackId, {
          onTrackSelect: (track) => this.selectTrackForPlayback(track)
        });
      }
    } catch (error) {
      console.error('Failed to query tracks:', error);
      this.generateMockHistoricalTracks(personnelId, date);
    }
  }

  generateMockHistoricalTracks(personnelId, date) {
    const tracks = [];
    const today = new Date();
    
    for (let i = 1; i <= 7; i++) {
      const trackDate = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStr = trackDate.toISOString().split('T')[0];
      
      if (date && dateStr !== date) continue;
      
      this.personnelData.forEach(person => {
        if (personnelId && person.id !== personnelId) return;
        if (!person.routeId) return;
        
        const route = this.routesData.find(r => r.id === person.routeId);
        if (!route) return;
        
        const points = route.points.map((p, idx) => {
          const time = new Date(trackDate.getTime() + idx * 15 * 60 * 1000);
          return {
            id: `mock_track_${person.id}_${i}_${idx}`,
            personnelId: person.id,
            position: { x: p.x, y: 0, z: p.z },
            timestamp: time.toISOString(),
            type: idx === 0 ? 'start' : (idx === route.points.length - 1 ? 'end' : 'waypoint')
          };
        });
        
        tracks.push({
          id: `mock_hist_${person.id}_${dateStr}`,
          personnelId: person.id,
          personnelName: person.name,
          date: dateStr,
          routeId: route.id,
          routeName: route.name,
          points: points,
          checkinCount: points.length,
          startTime: points[0].timestamp,
          endTime: points[points.length - 1].timestamp,
          distance: Math.round(route.points.length * 50)
        });
      });
    }
    
    this.historicalTracks = tracks.slice(0, 20);
    this.ui.renderTrackList(this.historicalTracks, this.selectedTrackId, {
      onTrackSelect: (track) => this.selectTrackForPlayback(track)
    });
  }

  selectTrackForPlayback(track) {
    this.selectedTrackId = track.id;
    this.currentPlaybackTrack = track;
    this.isPlaybackMode = true;
    this.isPlaying = true;
    
    this.ui.renderTrackList(this.historicalTracks, this.selectedTrackId, {
      onTrackSelect: (t) => this.selectTrackForPlayback(t)
    });
    
    this.scene.startPlayback(track);
    this.ui.showPlaybackControls(true);
    this.ui.setPlaybackTitle(`${track.personnelName} - ${track.date}`);
    this.ui.setPlaybackPlaying(true);
    
    this.ui.showNotification('轨迹回放', `开始回放 ${track.personnelName} 的巡逻轨迹`, 'success');
  }

  togglePlayback() {
    this.isPlaying = !this.isPlaying;
    this.scene.playbackActive = this.isPlaying;
    this.ui.setPlaybackPlaying(this.isPlaying);
  }

  skipPlayback(offset) {
    const newTime = Math.max(0, Math.min(1, this.scene.playbackTime + offset));
    this.scene.setPlaybackTime(newTime);
  }

  seekPlayback(time) {
    this.scene.setPlaybackTime(time);
  }

  stopPlayback() {
    this.isPlaybackMode = false;
    this.isPlaying = false;
    this.currentPlaybackTrack = null;
    this.selectedTrackId = null;
    
    this.scene.stopPlayback();
    this.ui.showPlaybackControls(false);
    this.ui.renderTrackList(this.historicalTracks, null, {
      onTrackSelect: (track) => this.selectTrackForPlayback(track)
    });
    
    this.ui.showNotification('回放结束', '已退出轨迹回放模式', 'success');
  }

  updateUI() {
    this.ui.renderPersonnelList(
      this.personnelData,
      this.selectedPersonnelId,
      (person) => this.handlePersonnelClick(person)
    );

    this.ui.renderRouteList(
      this.routesData,
      this.activeRoutes,
      (routeId, active) => {
        this.activeRoutes[routeId] = active;
        const routeObj = this.scene.routes.get(routeId);
        if (routeObj) {
          routeObj.group.visible = active;
        }
        this.ui.renderRouteList(this.routesData, this.activeRoutes, null);
      }
    );

    this.ui.updateStatistics({
      totalPersonnel: this.personnelData.length,
      activePersonnel: this.personnelData.filter(p => p.status === 'on_duty').length,
      todayCheckins: this.checkinCount,
      pendingAnomalies: this.anomalyCount
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.patrolApp = new PatrolApp();
});
