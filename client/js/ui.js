class UIManager {
  constructor() {
    this.elements = {};
    this.cacheElements();
    this.startTimeUpdate();
  }

  cacheElements() {
    this.elements = {
      currentTime: document.getElementById('currentTime'),
      statusDot: document.getElementById('statusDot'),
      statusText: document.getElementById('statusText'),
      totalPersonnel: document.getElementById('totalPersonnel'),
      activePersonnel: document.getElementById('activePersonnel'),
      todayCheckins: document.getElementById('todayCheckins'),
      pendingAnomalies: document.getElementById('pendingAnomalies'),
      personnelList: document.getElementById('personnelList'),
      routeList: document.getElementById('routeList'),
      checkinList: document.getElementById('checkinList'),
      anomalyList: document.getElementById('anomalyList'),
      personDetail: document.getElementById('personDetail'),
      notificationContainer: document.getElementById('notificationContainer'),
      btnResetView: document.getElementById('btnResetView'),
      btnToggleLabels: document.getElementById('btnToggleLabels'),
      btnToggleRoutes: document.getElementById('btnToggleRoutes'),
      btnToggleTracks: document.getElementById('btnToggleTracks'),
      btnToggleCameras: document.getElementById('btnToggleCameras'),
      navTabs: document.querySelectorAll('.nav-tab'),
      tabContents: document.querySelectorAll('.tab-content'),
      taskList: document.getElementById('taskList'),
      btnRefreshTasks: document.getElementById('btnRefreshTasks'),
      filterPersonnel: document.getElementById('filterPersonnel'),
      filterDate: document.getElementById('filterDate'),
      btnQueryTracks: document.getElementById('btnQueryTracks'),
      trackList: document.getElementById('trackList'),
      cameraModal: document.getElementById('cameraModal'),
      cameraModalTitle: document.getElementById('cameraModalTitle'),
      cameraFeed: document.getElementById('cameraFeed'),
      cameraInfo: document.getElementById('cameraInfo'),
      closeCameraModal: document.getElementById('closeCameraModal'),
      playbackControls: document.getElementById('playbackControls'),
      playbackTitle: document.getElementById('playbackTitle'),
      playbackTime: document.getElementById('playbackTime'),
      playbackSlider: document.getElementById('playbackSlider'),
      timelineProgress: document.getElementById('timelineProgress'),
      timelinePoints: document.getElementById('timelinePoints'),
      btnPlaybackToggle: document.getElementById('btnPlaybackToggle'),
      btnPlaybackPrev: document.getElementById('btnPlaybackPrev'),
      btnPlaybackNext: document.getElementById('btnPlaybackNext'),
      btnPlaybackStop: document.getElementById('btnPlaybackStop'),
      playbackSpeed: document.getElementById('playbackSpeed')
    };
  }

  startTimeUpdate() {
    const updateTime = () => {
      const now = new Date();
      const timeStr = now.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
      this.elements.currentTime.textContent = timeStr;
    };
    updateTime();
    setInterval(updateTime, 1000);
  }

  setConnectionStatus(connected) {
    if (connected) {
      this.elements.statusDot.classList.add('connected');
      this.elements.statusText.textContent = '已连接';
    } else {
      this.elements.statusDot.classList.remove('connected');
      this.elements.statusText.textContent = '连接中...';
    }
  }

  updateStatistics(stats) {
    this.animateValue(this.elements.totalPersonnel, stats.totalPersonnel || 0);
    this.animateValue(this.elements.activePersonnel, stats.activePersonnel || 0);
    this.animateValue(this.elements.todayCheckins, stats.todayCheckins || 0);
    this.animateValue(this.elements.pendingAnomalies, stats.pendingAnomalies || 0);
  }

  animateValue(element, target) {
    const current = parseInt(element.textContent) || 0;
    const diff = target - current;
    const duration = 500;
    const steps = 20;
    const increment = diff / steps;
    let step = 0;

    const animate = () => {
      step++;
      element.textContent = Math.round(current + increment * step);
      if (step < steps) {
        requestAnimationFrame(animate);
      } else {
        element.textContent = target;
      }
    };
    animate();
  }

  renderPersonnelList(personnelList, selectedId = null, onSelect) {
    this.elements.personnelList.innerHTML = '';
    
    personnelList.forEach(person => {
      const item = document.createElement('div');
      item.className = `personnel-item${selectedId === person.id ? ' selected' : ''}`;
      
      const statusText = person.status === 'on_duty' ? '在岗巡逻' : '休息中';
      const statusClass = person.status;
      
      item.innerHTML = `
        <div class="personnel-avatar">${person.name.charAt(0)}</div>
        <div class="personnel-info">
          <div class="personnel-name">${person.name}</div>
          <div class="personnel-status ${statusClass}">${statusText}</div>
        </div>
        <div class="status-indicator ${statusClass}"></div>
      `;
      
      item.onclick = () => {
        this.renderPersonnelList(personnelList, person.id, onSelect);
        if (onSelect) onSelect(person);
      };
      
      this.elements.personnelList.appendChild(item);
    });
  }

  renderRouteList(routes, activeRoutes = {}, onToggle) {
    this.elements.routeList.innerHTML = '';
    
    routes.forEach(route => {
      const item = document.createElement('div');
      item.className = 'route-item';
      const isActive = activeRoutes[route.id] !== false;
      
      item.innerHTML = `
        <div class="route-color" style="background: ${route.color}"></div>
        <div class="route-name">${route.name}</div>
        <div class="route-toggle ${isActive ? 'active' : ''}">${isActive ? '✓' : ''}</div>
      `;
      
      item.onclick = () => {
        if (onToggle) onToggle(route.id, !isActive);
      };
      
      this.elements.routeList.appendChild(item);
    });
  }

  addCheckinRecord(record) {
    const item = document.createElement('div');
    item.className = 'checkin-item';
    
    const time = new Date(record.timestamp).toLocaleTimeString('zh-CN');
    
    item.innerHTML = `
      <div class="checkin-person">${record.personnelName}</div>
      <div class="checkin-point">打卡: ${record.pointName}</div>
      <div class="checkin-time">${time}</div>
    `;
    
    this.elements.checkinList.insertBefore(item, this.elements.checkinList.firstChild);
    
    while (this.elements.checkinList.children.length > 20) {
      this.elements.checkinList.removeChild(this.elements.checkinList.lastChild);
    }
  }

  addAnomalyReport(anomaly) {
    const item = document.createElement('div');
    item.className = `anomaly-item level-${anomaly.level}`;
    
    const time = new Date(anomaly.timestamp).toLocaleTimeString('zh-CN');
    
    item.innerHTML = `
      <div class="anomaly-type">${anomaly.typeName}</div>
      <div class="anomaly-desc">${anomaly.personnelName} - ${anomaly.description}</div>
      <div class="anomaly-time">${time}</div>
    `;
    
    this.elements.anomalyList.insertBefore(item, this.elements.anomalyList.firstChild);
    
    while (this.elements.anomalyList.children.length > 10) {
      this.elements.anomalyList.removeChild(this.elements.anomalyList.lastChild);
    }
  }

  showPersonDetail(person, routeName = '') {
    const statusText = person.status === 'on_duty' ? '在岗巡逻' : '休息中';
    const roleText = person.role === 'supervisor' ? '巡逻主管' : '安保人员';
    
    this.elements.personDetail.innerHTML = `
      <div class="detail-header">
        <div class="detail-avatar">${person.name.charAt(0)}</div>
        <div>
          <div class="detail-name">${person.name}</div>
          <div class="detail-role">${roleText}</div>
        </div>
      </div>
      <div class="detail-info">
        <div class="detail-info-row">
          <span class="label">状态</span>
          <span class="value">${statusText}</span>
        </div>
        <div class="detail-info-row">
          <span class="label">设备编号</span>
          <span class="value">${person.deviceId}</span>
        </div>
        <div class="detail-info-row">
          <span class="label">巡逻路线</span>
          <span class="value">${routeName || '未分配'}</span>
        </div>
        <div class="detail-info-row">
          <span class="label">位置</span>
          <span class="value">(${person.position.x.toFixed(1)}, ${person.position.z.toFixed(1)})</span>
        </div>
        <div class="detail-info-row">
          <span class="label">最后更新</span>
          <span class="value">${new Date(person.lastUpdate).toLocaleTimeString('zh-CN')}</span>
        </div>
      </div>
    `;
  }

  showNotification(title, message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    
    notification.innerHTML = `
      <div class="notification-title">${title}</div>
      <div class="notification-message">${message}</div>
    `;
    
    this.elements.notificationContainer.appendChild(notification);
    
    setTimeout(() => {
      notification.remove();
    }, 5000);
  }

  setupNavTabs(callbacks) {
    this.elements.navTabs.forEach(tab => {
      tab.onclick = () => {
        this.elements.navTabs.forEach(t => t.classList.remove('active'));
        this.elements.tabContents.forEach(c => c.classList.add('hidden'));
        
        tab.classList.add('active');
        const tabId = tab.dataset.tab;
        document.getElementById('tab-' + tabId).classList.remove('hidden');
        
        if (callbacks.onTabChange) {
          callbacks.onTabChange(tabId);
        }
      };
    });
  }

  renderTaskList(tasks, callbacks) {
    this.elements.taskList.innerHTML = '';
    
    if (tasks.length === 0) {
      this.elements.taskList.innerHTML = '<p class="empty" style="text-align: center; color: #667788; padding: 20px;">暂无任务分配</p>';
      return;
    }
    
    tasks.forEach(task => {
      const item = document.createElement('div');
      item.className = `task-item${task.type === 'supervisor' ? ' supervisor' : ''}`;
      
      const startTime = new Date(task.startTime).toLocaleTimeString('zh-CN');
      
      item.innerHTML = `
        <div class="task-header">
          <span class="task-person">${task.personnelName}</span>
          <span class="task-type">${task.type === 'supervisor' ? '主管巡查' : '普通巡逻'}</span>
        </div>
        <div class="task-route">
          <span class="task-route-color" style="background: ${task.routeColor}"></span>
          ${task.routeName}
        </div>
        <div class="task-status">开始时间: ${startTime}</div>
      `;
      
      this.elements.taskList.appendChild(item);
    });
  }

  populatePersonnelFilter(personnelList) {
    const select = this.elements.filterPersonnel;
    select.innerHTML = '<option value="">全部人员</option>';
    
    personnelList.forEach(person => {
      const option = document.createElement('option');
      option.value = person.id;
      option.textContent = person.name;
      select.appendChild(option);
    });
  }

  renderTrackList(tracks, selectedId, callbacks) {
    this.elements.trackList.innerHTML = '';
    
    if (tracks.length === 0) {
      this.elements.trackList.innerHTML = '<p class="empty" style="text-align: center; color: #667788; padding: 20px;">暂无历史轨迹</p>';
      return;
    }
    
    tracks.forEach(track => {
      const item = document.createElement('div');
      item.className = `track-item${selectedId === track.id ? ' selected' : ''}`;
      
      const duration = (new Date(track.endTime) - new Date(track.startTime)) / 1000 / 60;
      
      item.innerHTML = `
        <div class="track-person">${track.personnelName}</div>
        <div class="track-route">${track.routeName} - ${track.date}</div>
        <div class="track-stats">
          <span>📍 ${track.checkinCount}个点位</span>
          <span>📏 ${track.distance}米</span>
          <span>⏱ ${Math.round(duration)}分钟</span>
        </div>
      `;
      
      item.onclick = () => {
        if (callbacks.onTrackSelect) {
          callbacks.onTrackSelect(track);
        }
      };
      
      this.elements.trackList.appendChild(item);
    });
  }

  showCameraModal(camera, streamUrl) {
    this.elements.cameraModalTitle.textContent = camera.name;
    this.elements.cameraInfo.textContent = `ID: ${camera.id} | 状态: ${camera.status === 'online' ? '在线' : '离线'}`;
    
    if (streamUrl) {
      this.elements.cameraFeed.src = streamUrl;
    } else {
      this.elements.cameraFeed.src = `https://picsum.photos/640/360?random=${camera.id}&t=${Date.now()}`;
    }
    
    this.elements.cameraModal.classList.remove('hidden');
  }

  hideCameraModal() {
    this.elements.cameraModal.classList.add('hidden');
  }

  showPlaybackControls(show) {
    if (show) {
      this.elements.playbackControls.classList.remove('hidden');
    } else {
      this.elements.playbackControls.classList.add('hidden');
    }
  }

  updatePlaybackTime(time, currentTime, totalDuration) {
    const progress = time * 100;
    this.elements.timelineProgress.style.width = progress + '%';
    this.elements.playbackSlider.value = Math.round(time * 100);
    
    const hours = Math.floor(currentTime / 3600);
    const minutes = Math.floor((currentTime % 3600) / 60);
    const seconds = Math.floor(currentTime % 60);
    this.elements.playbackTime.textContent = 
      String(hours).padStart(2, '0') + ':' +
      String(minutes).padStart(2, '0') + ':' +
      String(seconds).padStart(2, '0');
  }

  setPlaybackTitle(title) {
    this.elements.playbackTitle.textContent = title;
  }

  setPlaybackPlaying(playing) {
    this.elements.btnPlaybackToggle.textContent = playing ? '⏸' : '▶';
  }

  setupPlaybackControls(callbacks) {
    this.elements.btnPlaybackToggle.onclick = () => {
      callbacks.onToggle && callbacks.onToggle();
    };
    
    this.elements.btnPlaybackPrev.onclick = () => {
      callbacks.onPrev && callbacks.onPrev();
    };
    
    this.elements.btnPlaybackNext.onclick = () => {
      callbacks.onNext && callbacks.onNext();
    };
    
    this.elements.btnPlaybackStop.onclick = () => {
      callbacks.onStop && callbacks.onStop();
    };
    
    this.elements.playbackSlider.oninput = (e) => {
      const time = parseInt(e.target.value) / 100;
      callbacks.onSeek && callbacks.onSeek(time);
    };
    
    this.elements.playbackSpeed.onchange = (e) => {
      const speed = parseFloat(e.target.value);
      callbacks.onSpeedChange && callbacks.onSpeedChange(speed);
    };
  }

  setupCameraModal(callbacks) {
    this.elements.closeCameraModal.onclick = () => {
      this.hideCameraModal();
      callbacks.onClose && callbacks.onClose();
    };
    
    this.elements.cameraModal.onclick = (e) => {
      if (e.target === this.elements.cameraModal) {
        this.hideCameraModal();
        callbacks.onClose && callbacks.onClose();
      }
    };
  }

  setupControlButtons(callbacks) {
    this.elements.btnResetView.onclick = () => callbacks.onResetView && callbacks.onResetView();
    this.elements.btnToggleLabels.onclick = () => {
      const btn = this.elements.btnToggleLabels;
      btn.classList.toggle('active');
      callbacks.onToggleLabels && callbacks.onToggleLabels(btn.classList.contains('active'));
    };
    this.elements.btnToggleRoutes.onclick = () => {
      const btn = this.elements.btnToggleRoutes;
      btn.classList.toggle('active');
      callbacks.onToggleRoutes && callbacks.onToggleRoutes(btn.classList.contains('active'));
    };
    this.elements.btnToggleTracks.onclick = () => {
      const btn = this.elements.btnToggleTracks;
      btn.classList.toggle('active');
      callbacks.onToggleTracks && callbacks.onToggleTracks(btn.classList.contains('active'));
    };
    
    this.elements.btnToggleLabels.classList.add('active');
    this.elements.btnToggleRoutes.classList.add('active');
    this.elements.btnToggleTracks.classList.add('active');
  }
}
