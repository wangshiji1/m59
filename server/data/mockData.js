const buildings = [
  { id: 'b1', name: '行政办公楼', type: 'office', position: { x: -30, y: 0, z: -20 }, size: { width: 20, height: 30, depth: 15 } },
  { id: 'b2', name: '研发中心 A', type: 'office', position: { x: 10, y: 0, z: -35 }, size: { width: 18, height: 25, depth: 18 } },
  { id: 'b3', name: '研发中心 B', type: 'office', position: { x: 40, y: 0, z: -25 }, size: { width: 18, height: 28, depth: 16 } },
  { id: 'b4', name: '生产车间 1 号', type: 'factory', position: { x: -40, y: 0, z: 20 }, size: { width: 25, height: 15, depth: 30 } },
  { id: 'b5', name: '生产车间 2 号', type: 'factory', position: { x: -10, y: 0, z: 35 }, size: { width: 28, height: 18, depth: 25 } },
  { id: 'b6', name: '仓库', type: 'warehouse', position: { x: 30, y: 0, z: 30 }, size: { width: 22, height: 12, depth: 28 } },
  { id: 'b7', name: '员工宿舍', type: 'residential', position: { x: 50, y: 0, z: 10 }, size: { width: 16, height: 35, depth: 14 } },
  { id: 'b8', name: '食堂', type: 'commercial', position: { x: -50, y: 0, z: 0 }, size: { width: 18, height: 10, depth: 20 } }
];

const patrolPoints = [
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

const routes = [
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

const personnel = [
  { id: 'u1', name: '张伟', role: 'security', status: 'on_duty', position: { x: 0, y: 0, z: -45 }, lastUpdate: new Date().toISOString(), routeId: 'r1', deviceId: 'd001' },
  { id: 'u2', name: '李明', role: 'security', status: 'on_duty', position: { x: -35, y: 0, z: -25 }, lastUpdate: new Date().toISOString(), routeId: 'r2', deviceId: 'd002' },
  { id: 'u3', name: '王芳', role: 'supervisor', status: 'on_duty', position: { x: 15, y: 0, z: -40 }, lastUpdate: new Date().toISOString(), routeId: 'r1', deviceId: 'd003' },
  { id: 'u4', name: '刘强', role: 'security', status: 'on_duty', position: { x: 35, y: 0, z: 10 }, lastUpdate: new Date().toISOString(), routeId: 'r3', deviceId: 'd004' },
  { id: 'u5', name: '陈静', role: 'security', status: 'rest', position: { x: 0, y: 0, z: 0 }, lastUpdate: new Date().toISOString(), routeId: null, deviceId: 'd005' },
  { id: 'u6', name: '赵刚', role: 'security', status: 'on_duty', position: { x: -15, y: 0, z: 30 }, lastUpdate: new Date().toISOString(), routeId: 'r2', deviceId: 'd006' }
];

const anomalyTypes = [
  { type: 'intrusion', name: '异常入侵', level: 'high', color: '#ff4444' },
  { type: 'equipment_failure', name: '设备故障', level: 'medium', color: '#ffaa00' },
  { type: 'fire_hazard', name: '消防隐患', level: 'high', color: '#ff4444' },
  { type: 'suspicious_activity', name: '可疑人员', level: 'medium', color: '#ffaa00' },
  { type: 'missed_checkin', name: '漏检', level: 'low', color: '#ffff00' },
  { type: 'unauthorized_access', name: '越权访问', level: 'high', color: '#ff4444' }
];

const cameras = [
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

function generateCheckinRecord(person, point) {
  return {
    id: 'checkin_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
    personnelId: person.id,
    personnelName: person.name,
    pointId: point.id,
    pointName: point.name,
    timestamp: new Date().toISOString(),
    status: Math.random() > 0.9 ? 'normal' : 'abnormal',
    deviceId: person.deviceId
  };
}

function generateTrackPoint(person) {
  return {
    id: 'track_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
    personnelId: person.id,
    position: { x: person.position.x, y: person.position.y, z: person.position.z },
    timestamp: new Date().toISOString()
  };
}

function generateAnomalyReport(person) {
  const anomaly = anomalyTypes[Math.floor(Math.random() * anomalyTypes.length)];
  return {
    id: 'anomaly_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
    personnelId: person.id,
    personnelName: person.name,
    type: anomaly.type,
    typeName: anomaly.name,
    level: anomaly.level,
    color: anomaly.color,
    position: { x: person.position.x, y: person.position.y, z: person.position.z },
    description: anomaly.name + ' - 请立即处理',
    timestamp: new Date().toISOString(),
    status: 'pending'
  };
}

function updatePersonnelPositions(personnelList) {
  return personnelList.map(function(person) {
    if (person.status !== 'on_duty') return person;

    var route = routes.find(function(r) { return r.id === person.routeId; });
    if (!route) return person;

    var currentPos = person.position;
    var routePoints = route.points;

    var nearestIndex = 0;
    var minDist = Infinity;
    routePoints.forEach(function(p, i) {
      var dist = Math.sqrt(
        Math.pow(p.x - currentPos.x, 2) +
        Math.pow(p.z - currentPos.z, 2)
      );
      if (dist < minDist) {
        minDist = dist;
        nearestIndex = i;
      }
    });

    var targetIndex = (nearestIndex + 1) % routePoints.length;
    var targetPoint = routePoints[targetIndex];

    var dx = targetPoint.x - currentPos.x;
    var dz = targetPoint.z - currentPos.z;
    var dist = Math.sqrt(dx * dx + dz * dz);

    if (dist < 2) {
      return {
        id: person.id,
        name: person.name,
        role: person.role,
        status: person.status,
        position: { x: targetPoint.x, y: targetPoint.y, z: targetPoint.z },
        lastUpdate: new Date().toISOString(),
        routeId: person.routeId,
        deviceId: person.deviceId
      };
    }

    var speed = 0.08;
    var moveX = (dx / dist) * speed * (Math.random() * 0.5 + 0.75);
    var moveZ = (dz / dist) * speed * (Math.random() * 0.5 + 0.75);

    return {
      id: person.id,
      name: person.name,
      role: person.role,
      status: person.status,
      position: {
        x: currentPos.x + moveX * 5,
        y: 0,
        z: currentPos.z + moveZ * 5
      },
      lastUpdate: new Date().toISOString(),
      routeId: person.routeId,
      deviceId: person.deviceId
    };
  });
}

function assignPatrolTasks(onDutyPersonnel, allRoutes) {
  const dayRoutes = allRoutes.filter(r => r.shift === 'day');
  const nightRoutes = allRoutes.filter(r => r.shift === 'night');
  
  const now = new Date();
  const hour = now.getHours();
  const isNight = hour >= 22 || hour < 6;
  
  const availableRoutes = isNight ? nightRoutes : dayRoutes;
  if (availableRoutes.length === 0) return [];
  
  const assignments = [];
  const supervisors = onDutyPersonnel.filter(p => p.role === 'supervisor');
  const security = onDutyPersonnel.filter(p => p.role === 'security');
  
  let routeIndex = 0;
  
  supervisors.forEach(supervisor => {
    const route = availableRoutes[routeIndex % availableRoutes.length];
    assignments.push({
      id: 'task_' + Date.now() + '_' + supervisor.id,
      personnelId: supervisor.id,
      personnelName: supervisor.name,
      routeId: route.id,
      routeName: route.name,
      routeColor: route.color,
      type: 'supervisor',
      startTime: new Date().toISOString(),
      status: 'in_progress',
      priority: 'high'
    });
    routeIndex++;
  });
  
  security.forEach(sec => {
    const route = availableRoutes[routeIndex % availableRoutes.length];
    assignments.push({
      id: 'task_' + Date.now() + '_' + sec.id,
      personnelId: sec.id,
      personnelName: sec.name,
      routeId: route.id,
      routeName: route.name,
      routeColor: route.color,
      type: 'patrol',
      startTime: new Date().toISOString(),
      status: 'in_progress',
      priority: 'normal'
    });
    routeIndex++;
  });
  
  return assignments;
}

function generateHistoricalTrack(person, route, dateStr) {
  const trackPoints = [];
  const startTime = new Date(dateStr + 'T08:00:00');
  
  route.points.forEach((point, index) => {
    const time = new Date(startTime.getTime() + index * 15 * 60 * 1000);
    trackPoints.push({
      id: 'hist_track_' + person.id + '_' + index,
      personnelId: person.id,
      position: { x: point.x, y: 0, z: point.z },
      timestamp: time.toISOString(),
      type: index === 0 ? 'start' : (index === route.points.length - 1 ? 'end' : 'waypoint')
    });
  });
  
  return {
    id: 'hist_' + person.id + '_' + dateStr,
    personnelId: person.id,
    personnelName: person.name,
    date: dateStr,
    routeId: route.id,
    routeName: route.name,
    points: trackPoints,
    checkinCount: trackPoints.length,
    startTime: trackPoints[0].timestamp,
    endTime: trackPoints[trackPoints.length - 1].timestamp,
    distance: Math.round(route.points.length * 50)
  };
}

function getHistoricalTracks(personnelList, routesList) {
  const tracks = [];
  const today = new Date();
  
  for (let i = 1; i <= 7; i++) {
    const date = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
    const dateStr = date.toISOString().split('T')[0];
    
    personnelList.forEach(person => {
      if (person.routeId) {
        const route = routesList.find(r => r.id === person.routeId);
        if (route) {
          tracks.push(generateHistoricalTrack(person, route, dateStr));
        }
      }
    });
  }
  
  return tracks;
}

module.exports = {
  buildings: buildings,
  patrolPoints: patrolPoints,
  routes: routes,
  personnel: personnel,
  anomalyTypes: anomalyTypes,
  cameras: cameras,
  generateCheckinRecord: generateCheckinRecord,
  generateTrackPoint: generateTrackPoint,
  generateAnomalyReport: generateAnomalyReport,
  updatePersonnelPositions: updatePersonnelPositions,
  assignPatrolTasks: assignPatrolTasks,
  generateHistoricalTrack: generateHistoricalTrack,
  getHistoricalTracks: getHistoricalTracks
};
