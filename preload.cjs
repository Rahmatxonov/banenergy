const { contextBridge } = require('electron');
const si = require('systeminformation');

contextBridge.exposeInMainWorld('api', {
  getBattery: async () => {
    try {
      return await si.battery();
    } catch {
      return { percent: 0, isCharging: false };
    }
  },

  getSystemLoad: async () => {
    const cpu = await si.currentLoad();
    const mem = await si.mem();

    return {
      cpu: cpu.currentLoad,
      ram: (mem.used / mem.total) * 100,
    };
  },

  getSystemInfo: () => si.cpu(),
});
