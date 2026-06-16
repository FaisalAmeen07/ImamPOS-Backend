import { execSync } from 'child_process';
import dotenv from 'dotenv';

dotenv.config();

const ports = process.argv.slice(2).map(Number).filter(Boolean);
const toKill = ports.length ? ports : [parseInt(process.env.PORT, 10) || 5003, 5000];

console.log(`Freeing ports: ${toKill.join(', ')}`);

for (const port of toKill) {
  try {
    if (process.platform === 'win32') {
      const out = execSync('netstat -ano', { encoding: 'utf8' });
      const pids = new Set();
      for (const line of out.split('\n')) {
        if (!line.includes('LISTENING')) continue;
        if (!line.includes(`:${port} `) && !line.includes(`:${port}\t`)) continue;
        const parts = line.trim().split(/\s+/);
        const pid = parts[parts.length - 1];
        if (pid && pid !== '0' && !isNaN(Number(pid))) pids.add(pid);
      }
      if (!pids.size) {
        console.log(`  · Port ${port} is free`);
        continue;
      }
      for (const pid of pids) {
        try {
          execSync(`taskkill /PID ${pid} /F`, { stdio: 'ignore' });
          console.log(`  ✓ Killed PID ${pid} on port ${port}`);
        } catch {
          console.log(`  ✗ Could not kill PID ${pid} on port ${port}`);
        }
      }
    } else {
      execSync(`lsof -ti:${port} | xargs kill -9 2>/dev/null`, { stdio: 'ignore', shell: true });
      console.log(`  ✓ Freed port ${port}`);
    }
  } catch {
    console.log(`  · Port ${port} is free`);
  }
}

console.log('Done.');
