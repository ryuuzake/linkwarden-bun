/**
 * Lightpanda CDP Server Manager
 * Starts and manages the Lightpanda Chrome DevTools Protocol (CDP) server
 * Allows Puppeteer to connect and control Lightpanda for screenshot capture
 */

import { spawn } from 'bun';
import path from 'path';

// Configuration from environment variables
const LIGHTPANDA_BINARY = process.env.LIGHTPANDA_BINARY_PATH || './bin/lightpanda';
const CDP_HOST = process.env.LIGHTPANDA_CDP_HOST || '127.0.0.1';
const CDP_PORT = parseInt(process.env.LIGHTPANDA_CDP_PORT || '9222');
const DISABLE_TELEMETRY = true;

// Server state
let serverProcess: ReturnType<typeof spawn> | null = null;
let isShuttingDown = false;

/**
 * Start the Lightpanda CDP server
 */
async function startLightpandaServer(): Promise<void> {
  console.log('🦎 Starting Lightpanda CDP Server...');
  console.log(`   Binary: ${LIGHTPANDA_BINARY}`);
  console.log(`   Host: ${CDP_HOST}:${CDP_PORT}`);

  try {
    // Verify binary exists
    const binaryPath = path.resolve(LIGHTPANDA_BINARY);
    const file = Bun.file(binaryPath);
    const exists = await file.exists();

    if (!exists) {
      console.error(`❌ Lightpanda binary not found at: ${binaryPath}`);
      console.error(`\nTo install Lightpanda, run:`);
      console.error(`  bun run install:lightpanda`);
      console.error(`\nOr manually install:`);
      console.error(`  curl -L -o ./bin/lightpanda https://github.com/lightpanda-io/browser/releases/download/nightly/lightpanda-x86_64-linux`);
      console.error(`  chmod a+x ./bin/lightpanda`);
      process.exit(1);
    }

    // Set up environment variables
    const env: Record<string, string> = {
      ...process.env,
      LIGHTPANDA_DISABLE_TELEMETRY: DISABLE_TELEMETRY ? 'true' : 'false',
    };

    // Spawn Lightpanda process
    serverProcess = spawn({
      cmd: [binaryPath, 'serve', '--host', CDP_HOST, '--port', String(CDP_PORT)],
      env,
      stdout: 'pipe',
      stderr: 'pipe',
      onExit: (exitCode) => {
        if (!isShuttingDown) {
          console.error(`\n⚠️  Lightpanda server exited unexpectedly (code: ${exitCode})`);
          console.error('This may happen if:');
          console.error('  - Port 9222 is already in use');
          console.error('  - Binary permissions are incorrect');
          console.error('  - System resources are exhausted');
          process.exit(1);
        }
      },
    });

    // Stream server output
    if (serverProcess.stdout) {
      const reader = serverProcess.stdout.getReader();
      const decoder = new TextDecoder();

      (async () => {
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            const text = decoder.decode(value);
            // Only log if it contains important info
            if (text.includes('accepting') || text.includes('error') || text.includes('websocket')) {
              process.stdout.write(`[Lightpanda] ${text}`);
            }
          }
        } catch (err) {
          // Stream closed, this is normal on shutdown
        }
      })();
    }

    if (serverProcess.stderr) {
      const reader = serverProcess.stderr.getReader();
      const decoder = new TextDecoder();

      (async () => {
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            const text = decoder.decode(value);
            process.stderr.write(`[Lightpanda ERROR] ${text}`);
          }
        } catch (err) {
          // Stream closed, this is normal on shutdown
        }
      })();
    }

    console.log('✅ Lightpanda CDP Server started successfully');
    console.log(`\n📍 CDP Endpoint: ws://${CDP_HOST}:${CDP_PORT}`);
    console.log(`\n💡 Tip: Screenshot worker will connect to this endpoint`);
    console.log(`\n⏹️  Press Ctrl+C to shutdown the server\n`);

    // Wait for server process to complete
    await serverProcess.exited;
  } catch (error) {
    console.error('❌ Failed to start Lightpanda server:', error);
    process.exit(1);
  }
}

/**
 * Gracefully shutdown the server
 */
async function shutdown(): Promise<void> {
  if (isShuttingDown || !serverProcess) {
    return;
  }

  isShuttingDown = true;
  console.log('\n\n⏹️  Shutting down Lightpanda server...');

  try {
    // Send SIGTERM to the process
    process.kill(-serverProcess.pid, 'SIGTERM');

    // Wait for process to exit with timeout
    const exitPromise = serverProcess.exited;
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Shutdown timeout')), 5000)
    );

    await Promise.race([exitPromise, timeoutPromise]);
    console.log('✅ Lightpanda server shut down gracefully');
  } catch (error) {
    console.error('⚠️  Forced shutdown (graceful shutdown timed out)');
    try {
      process.kill(-serverProcess.pid, 'SIGKILL');
    } catch (err) {
      // Process may already be dead
    }
  }

  process.exit(0);
}

// Handle shutdown signals
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

// Start the server
startLightpandaServer().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
