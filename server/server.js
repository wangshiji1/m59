const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const { 
  patrolPoints, 
  routes, 
  personnel, 
  buildings,
  cameras,
  generateCheckinRecord,
  generateTrackPoint,
  generateAnomalyReport,
  updatePersonnelPositions,
  assignPatrolTasks,
  getHistoricalTracks
} = require('./data/mockData');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

app.use(cors());
app.use(express.json());

const checkinRecords = [];
const trackPoints = new Map();
const anomalyReports = [];
let personnelData = [...personnel];
let patrolTasks = [];
const historicalTracks = getHistoricalTracks(personnel, routes);

personnel.forEach(p => {
  trackPoints.set(p.id, []);
});

function refreshPatrolTasks() {
  const onDuty = personnelData.filter(p => p.status === 'on_duty');
  patrolTasks = assignPatrolTasks(onDuty, routes);
  return patrolTasks;
}

refreshPatrolTasks();

app.get('/api/patrol-points', (req, res) => {
  res.json({ success: true, data: patrolPoints });
});

app.get('/api/routes', (req, res) => {
  res.json({ success: true, data: routes });
});

app.get('/api/personnel', (req, res) => {
  res.json({ success: true, data: personnelData });
});

app.get('/api/buildings', (req, res) => {
  res.json({ success: true, data: buildings });
});

app.get('/api/checkin-records', (req, res) => {
  const { limit = 50 } = req.query;
  res.json({ 
    success: true, 
    data: checkinRecords.slice(-parseInt(limit)) 
  });
});

app.get('/api/track-points/:personnelId', (req, res) => {
  const { personnelId } = req.params;
  const points = trackPoints.get(personnelId) || [];
  res.json({ success: true, data: points });
});

app.get('/api/anomaly-reports', (req, res) => {
  const { limit = 20 } = req.query;
  res.json({ 
    success: true, 
    data: anomalyReports.slice(-parseInt(limit)) 
  });
});

app.get('/api/statistics', (req, res) => {
  const totalCheckins = checkinRecords.length;
  const todayCheckins = checkinRecords.filter(r => {
    const today = new Date();
    const recordDate = new Date(r.timestamp);
    return recordDate.toDateString() === today.toDateString();
  }).length;
  const activePersonnel = personnelData.filter(p => p.status === 'on_duty').length;
  const pendingAnomalies = anomalyReports.filter(a => a.status === 'pending').length;

  res.json({
    success: true,
    data: {
      totalPersonnel: personnelData.length,
      activePersonnel,
      totalCheckins,
      todayCheckins,
      pendingAnomalies,
      totalAnomalies: anomalyReports.length
    }
  });
});

app.get('/api/cameras', (req, res) => {
  res.json({ success: true, data: cameras });
});

app.get('/api/cameras/:id', (req, res) => {
  const { id } = req.params;
  const camera = cameras.find(c => c.id === id);
  if (!camera) {
    return res.status(404).json({ success: false, message: '摄像头不存在' });
  }
  const streamUrl = `http://localhost:3000/api/stream/${id}?t=${Date.now()}`;
  res.json({ 
    success: true, 
    data: {
      ...camera,
      streamUrl: streamUrl,
      snapshot: `https://picsum.photos/640/360?random=${id}`
    }
  });
});

app.get('/api/stream/:id', (req, res) => {
  const { id } = req.params;
  const camera = cameras.find(c => c.id === id);
  if (!camera) {
    return res.status(404).json({ success: false, message: '摄像头不存在' });
  }
  
  res.writeHead(200, {
    'Content-Type': 'multipart/x-mixed-replace; boundary=frame',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive'
  });
  
  const sendFrame = () => {
    const timestamp = Date.now();
    const frameData = Buffer.from(
      `--frame\r\nContent-Type: image/jpeg\r\nContent-Length: 0\r\n\r\n`,
      'binary'
    );
    res.write(frameData);
  };
  
  const interval = setInterval(sendFrame, 1000);
  
  req.on('close', () => {
    clearInterval(interval);
  });
});

app.get('/api/patrol-tasks', (req, res) => {
  res.json({ success: true, data: patrolTasks });
});

app.post('/api/patrol-tasks/assign', (req, res) => {
  const tasks = refreshPatrolTasks();
  io.emit('tasksUpdate', tasks);
  res.json({ success: true, data: tasks, message: '任务分配已更新' });
});

app.get('/api/historical-tracks', (req, res) => {
  const { personnelId, date, limit = 20 } = req.query;
  let filtered = historicalTracks;
  
  if (personnelId) {
    filtered = filtered.filter(t => t.personnelId === personnelId);
  }
  if (date) {
    filtered = filtered.filter(t => t.date === date);
  }
  
  res.json({ 
    success: true, 
    data: filtered.slice(0, parseInt(limit))
  });
});

app.get('/api/historical-tracks/:id', (req, res) => {
  const { id } = req.params;
  const track = historicalTracks.find(t => t.id === id);
  if (!track) {
    return res.status(404).json({ success: false, message: '轨迹不存在' });
  }
  res.json({ success: true, data: track });
});

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.emit('initialData', {
    patrolPoints,
    routes,
    personnel: personnelData,
    buildings,
    cameras,
    patrolTasks,
    checkinRecords: checkinRecords.slice(-20),
    anomalyReports: anomalyReports.slice(-10)
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

setInterval(() => {
  personnelData = updatePersonnelPositions(personnelData);
  io.emit('personnelUpdate', personnelData);

  personnelData.forEach(person => {
    if (person.status === 'on_duty' && Math.random() < 0.3) {
      const trackPoint = generateTrackPoint(person);
      const points = trackPoints.get(person.id) || [];
      points.push(trackPoint);
      if (points.length > 100) points.shift();
      trackPoints.set(person.id, points);
      io.emit('trackUpdate', { personnelId: person.id, trackPoint });
    }
  });
}, 2000);

setInterval(() => {
  if (Math.random() < 0.4) {
    const onDutyPersonnel = personnelData.filter(p => p.status === 'on_duty');
    if (onDutyPersonnel.length > 0) {
      const randomPerson = onDutyPersonnel[Math.floor(Math.random() * onDutyPersonnel.length)];
      const randomPoint = patrolPoints[Math.floor(Math.random() * patrolPoints.length)];
      const checkinRecord = generateCheckinRecord(randomPerson, randomPoint);
      checkinRecords.push(checkinRecord);
      io.emit('checkin', checkinRecord);
    }
  }
}, 5000);

setInterval(() => {
  if (Math.random() < 0.15) {
    const onDutyPersonnel = personnelData.filter(p => p.status === 'on_duty');
    if (onDutyPersonnel.length > 0) {
      const randomPerson = onDutyPersonnel[Math.floor(Math.random() * onDutyPersonnel.length)];
      const anomaly = generateAnomalyReport(randomPerson);
      anomalyReports.push(anomaly);
      io.emit('anomaly', anomaly);
    }
  }
}, 15000);

setInterval(() => {
  const tasks = refreshPatrolTasks();
  io.emit('tasksUpdate', tasks);
}, 3600000);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`WebSocket server ready`);
});
