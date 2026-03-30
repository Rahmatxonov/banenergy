export {};

declare global {
  interface Window {
    api: {
      getBattery: () => Promise<any>;
      getSystemLoad: () => Promise<{ cpu: number; ram: number }>;
      getSystemInfo: () => Promise<any>;
    };
  }
}
