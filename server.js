const express = require('express');
const path = require('path');
const app = express();
const PORT = 3000;

app.use(express.static(path.join(__dirname, 'public')));

const racks = [
  { id: 'rack-1', name: '机柜A-01', col: 0, row: 0 },
  { id: 'rack-2', name: '机柜A-02', col: 1, row: 0 },
  { id: 'rack-3', name: '机柜A-03', col: 2, row: 0 },
  { id: 'rack-4', name: '机柜B-01', col: 0, row: 1 },
  { id: 'rack-5', name: '机柜B-02', col: 1, row: 1 },
  { id: 'rack-6', name: '机柜B-03', col: 2, row: 1 },
];

const serversPerRack = 8;
const servers = [];

racks.forEach(rack => {
  for (let i = 1; i <= serversPerRack; i++) {
    servers.push({
      id: `${rack.id}-server-${i}`,
      name: `${rack.name}-S${i}`,
      rackId: rack.id,
      slot: i,
      ip: `192.168.${10 + racks.indexOf(rack)}.${i}`,
      temperature: 25 + Math.random() * 15,
      status: 'normal'
    });
  }
});

function updateTemperatures() {
  servers.forEach(server => {
    const change = (Math.random() - 0.48) * 2;
    server.temperature = Math.max(18, Math.min(85, server.temperature + change));
    server.status = server.temperature > 60 ? 'warning' : 'normal';
  });
}

app.get('/api/datacenter', (req, res) => {
  res.json({
    name: '主数据中心',
    racks: racks,
    servers: servers.map(s => ({
      ...s,
      temperature: parseFloat(s.temperature.toFixed(1))
    }))
  });
});

app.get('/api/servers', (req, res) => {
  res.json(servers.map(s => ({
    ...s,
    temperature: parseFloat(s.temperature.toFixed(1))
  })));
});

app.get('/api/servers/:id', (req, res) => {
  const server = servers.find(s => s.id === req.params.id);
  if (server) {
    res.json({ ...server, temperature: parseFloat(server.temperature.toFixed(1)) });
  } else {
    res.status(404).json({ error: '服务器未找到' });
  }
});

setInterval(updateTemperatures, 2000);

app.listen(PORT, () => {
  console.log(`机房监控服务运行在 http://localhost:${PORT}`);
});
