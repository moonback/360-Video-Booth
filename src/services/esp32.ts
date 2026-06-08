export class ESP32Service {
  private static instance: ESP32Service;
  private port: any = null; // SerialPort
  private writer: any = null;
  private device: any = null; // BluetoothDevice
  private characteristic: any = null;

  static getInstance(): ESP32Service {
    if (!ESP32Service.instance) {
      ESP32Service.instance = new ESP32Service();
    }
    return ESP32Service.instance;
  }

  async connectSerial() {
    if (!("serial" in navigator)) {
      throw new Error("Web Serial API not supported in this browser.");
    }
    try {
      const port = await (navigator as any).serial.requestPort();
      await port.open({ baudRate: 115200 });
      this.port = port;
      const textEncoder = new TextEncoderStream();
      const writableStreamClosed = textEncoder.readable.pipeTo(port.writable);
      this.writer = textEncoder.writable.getWriter();
      return true;
    } catch (err) {
      console.error("Serial connection failed", err);
      return false;
    }
  }

  async connectBluetooth() {
    if (!("bluetooth" in navigator)) {
      throw new Error("Web Bluetooth API not supported.");
    }
    try {
      const device = await (navigator as any).bluetooth.requestDevice({
        filters: [{ namePrefix: 'ESP360' }],
        optionalServices: ['0000ffe0-0000-1000-8000-00805f9b34fb'] // generic RX/TX service
      });
      const server = await device.gatt.connect();
      const service = await server.getPrimaryService('0000ffe0-0000-1000-8000-00805f9b34fb');
      this.characteristic = await service.getCharacteristic('0000ffe1-0000-1000-8000-00805f9b34fb');
      this.device = device;
      return true;
    } catch (err) {
      console.error("Bluetooth connection failed", err);
      return false;
    }
  }

  async sendCommand(command: string) {
    console.log(`[ESP32 OUT] ${command}`);
    if (this.writer) {
      try {
        await this.writer.write(command + '\\n');
      } catch (e) {
        console.error("Serial write failed", e);
      }
    } else if (this.characteristic) {
      try {
        const encoder = new TextEncoder();
        await this.characteristic.writeValue(encoder.encode(command + '\\n'));
      } catch (e) {
        console.error("Bluetooth write failed", e);
      }
    } else {
      console.warn("No ESP32 connected. Simulated command sent:", command);
    }
  }

  disconnect() {
    if (this.writer) {
      this.writer.releaseLock();
      this.writer = null;
    }
    if (this.port) {
      this.port.close();
      this.port = null;
    }
    if (this.device && this.device.gatt.connected) {
      this.device.gatt.disconnect();
    }
    this.device = null;
    this.characteristic = null;
  }
}

export const esp32 = ESP32Service.getInstance();
