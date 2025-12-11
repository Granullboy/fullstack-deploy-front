import { Buffer } from 'node:buffer';

// если atob не определён — добавим
// Vitest этот файл подключает через config.setupFiles
if (typeof (globalThis as any).atob === 'undefined') {
  (globalThis as any).atob = (data: string) =>
    Buffer.from(data, 'base64').toString('binary');
}