# Lightpanda Browser Integration Guide

**Last Updated**: December 25, 2024  
**Status**: Ready for Development  
**Version**: 1.0

## Overview

LinkSaver uses **Lightpanda** - a lightweight, headless browser written in Zig - for capturing screenshots of bookmarked URLs. Lightpanda is controlled via Chrome DevTools Protocol (CDP) and connected through Puppeteer.

**Key Benefits**:
- 🦎 Lightweight and resource-efficient
- ⚡ Fast startup and screenshot capture
- 🔌 CDP-compatible (works with Puppeteer)
- 🎯 Built specifically for automation tasks
- 📦 Single binary, no complex dependencies

## Architecture

```
┌─────────────────────────────────────┐
│  LinkSaver Main Application         │
│  (Elysia API + React Frontend)      │
│  Port: 3000                         │
└──────────────┬──────────────────────┘
               │
               │ Submits pending screenshots
               ▼
┌─────────────────────────────────────┐
│  Screenshot Worker (Bun process)    │
│  - Fetches pending screenshots      │
│  - Uses Puppeteer API               │
│  - Updates screenshot_status        │
└──────────────┬──────────────────────┘
               │
               │ Puppeteer CDP Client
               │ (WebSocket connection)
               ▼
┌─────────────────────────────────────┐
│  Lightpanda CDP Server              │
│  Port: 9222                         │
│  - Handles page navigation          │
│  - Captures screenshots             │
│  - Manages browser context          │
└─────────────────────────────────────┘
```

## Installation

### Step 1: Install Lightpanda Binary

Run the automated installation script:

```bash
bun run install:lightpanda
```

This script will:
- Detect your OS and architecture
- Download the appropriate Lightpanda binary
- Place it in `./bin/lightpanda`
- Make it executable

**Supported Platforms**:
- Linux x86_64
- Linux aarch64 (ARM64)
- macOS x86_64 (Intel)
- macOS aarch64 (Apple Silicon)

**Manual Installation** (if automated script fails):

For Linux (x86_64):
```bash
mkdir -p bin
curl -L -o bin/lightpanda https://github.com/lightpanda-io/browser/releases/download/nightly/lightpanda-x86_64-linux
chmod a+x bin/lightpanda
```

For macOS (aarch64):
```bash
mkdir -p bin
curl -L -o bin/lightpanda https://github.com/lightpanda-io/browser/releases/download/nightly/lightpanda-aarch64-macos
chmod a+x bin/lightpanda
```

### Step 2: Setup Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Update `.env` with your configuration (defaults should work for local development):

```env
# Lightpanda Configuration
LIGHTPANDA_BINARY_PATH=./bin/lightpanda
LIGHTPANDA_CDP_HOST=127.0.0.1
LIGHTPANDA_CDP_PORT=9222
```

**Configuration Options**:
- `LIGHTPANDA_BINARY_PATH`: Path to Lightpanda executable (absolute or relative)
- `LIGHTPANDA_CDP_HOST`: CDP server bind address (default: `127.0.0.1`)
- `LIGHTPANDA_CDP_PORT`: CDP server port (default: `9222`)

## Development Workflow

LinkSaver now requires **3 terminals** for full development:

### Terminal 1: Fullstack Dev Server

```bash
bun run dev
```

Starts:
- Elysia API server on port 3000
- React frontend with HMR
- Ready to receive API requests

### Terminal 2: Lightpanda CDP Server

```bash
bun run lightpanda
```

Starts:
- Lightpanda browser process
- CDP server listening on port 9222
- Ready to receive screenshot requests

**Expected output**:
```
🦎 Starting Lightpanda CDP Server...
   Binary: ./bin/lightpanda
   Host: 127.0.0.1:9222
✅ Lightpanda CDP Server started successfully

📍 CDP Endpoint: ws://127.0.0.1:9222
💡 Tip: Screenshot worker will connect to this endpoint
⏹️  Press Ctrl+C to shutdown the server
```

**Verify server is running**:
```bash
curl http://127.0.0.1:9222/json/version
```

Should return JSON with browser information.

### Terminal 3: Screenshot Worker

```bash
bun run worker
```

Starts:
- Background worker process
- Connects to Lightpanda CDP server
- Waits for pending screenshots
- Processes and stores screenshots

**Expected output**:
```
🦎 LinkSaver Screenshot Worker (Lightpanda Edition)
================================================

🔍 Checking Lightpanda CDP server (attempt 1/5)...
✅ Lightpanda CDP server is available
   WebSocket: ws://127.0.0.1:9222
   Version: Lightpanda/nightly

📋 Waiting for screenshots to process...
(Database integration coming in next phase)
```

## Usage

### Capturing a Screenshot

Once all three services are running:

1. **Add a bookmark** via the web UI (http://localhost:3000)
2. **Set screenshot_status to 'pending'** in the database
3. **Screenshot worker** automatically processes pending screenshots
4. **Screenshot appears** in the UI after capture completes

### Example Database Query (SQLite)

```sql
-- Mark a link for screenshot capture
UPDATE links
SET screenshot_status = 'pending'
WHERE id = 1 AND screenshot_status IS NULL;

-- Check screenshot status
SELECT id, url, screenshot_status, screenshot_path
FROM links
WHERE user_id = 'your-user-id'
ORDER BY created_at DESC;
```

## Troubleshooting

### Issue: "Lightpanda binary not found"

**Error**:
```
❌ Lightpanda binary not found at: ./bin/lightpanda
```

**Solution**:
```bash
bun run install:lightpanda
```

Or manually place the binary at `./bin/lightpanda` and ensure it's executable:
```bash
chmod a+x ./bin/lightpanda
```

### Issue: "Port 9222 already in use"

**Error**:
```
[Lightpanda ERROR] Failed to bind to 127.0.0.1:9222
```

**Possible causes**:
- Another Lightpanda instance is running
- Another service uses port 9222

**Solutions**:
```bash
# Check what's using port 9222
lsof -i :9222

# Kill existing Lightpanda process
pkill -f lightpanda

# Or use a different port
LIGHTPANDA_CDP_PORT=9223 bun run lightpanda
```

### Issue: "Failed to connect to Lightpanda CDP server"

**Error**:
```
Failed to connect to Lightpanda CDP server at ws://127.0.0.1:9222 after 5 attempts
```

**Solutions**:
1. Verify Lightpanda server is running in Terminal 2
2. Check that port 9222 is accessible
3. Verify CDP_HOST and CDP_PORT in .env are correct
4. Check firewall settings

### Issue: Screenshots not being captured

**Possible causes**:
- Lightpanda server not running
- Worker not connected to CDP server
- Database not properly initialized

**Debug steps**:
```bash
# 1. Verify Lightpanda is running and accessible
curl http://127.0.0.1:9222/json/version

# 2. Check worker logs for connection errors
# (Look for "✅ Lightpanda CDP server is available")

# 3. Verify database has pending screenshots
sqlite3 data/database.sqlite "SELECT * FROM links WHERE screenshot_status = 'pending';"
```

### Issue: Memory usage growing in long-running server

Lightpanda is designed to be lightweight, but like any browser, it uses memory.

**Mitigation strategies**:
1. Monitor memory usage periodically
2. Restart Lightpanda server every 12 hours in production
3. Use container resource limits if running in Docker

## Puppeteer API Reference

The screenshot worker uses Puppeteer-core to control Lightpanda via CDP. Common APIs:

```typescript
import puppeteer from 'puppeteer-core';

// Connect to Lightpanda
const browser = await puppeteer.connect({
  browserWSEndpoint: 'ws://127.0.0.1:9222',
});

// Create context and page
const context = await browser.createBrowserContext();
const page = await context.newPage();

// Navigate to URL
await page.goto('https://example.com', { waitUntil: 'networkidle0' });

// Set viewport
await page.setViewport({ width: 1920, height: 1080 });

// Capture screenshot
await page.screenshot({ path: 'screenshot.png', fullPage: true });

// Extract content
const links = await page.evaluate(() => {
  return Array.from(document.querySelectorAll('a')).map(a => ({
    href: a.href,
    text: a.textContent,
  }));
});

// Clean up
await context.close();
// Don't close browser - reuse for next request
```

## Configuration Examples

### Custom Screenshot Dimensions

Edit `src/workers/screenshot-worker.ts`:

```typescript
await page.setViewport({
  width: 1280,    // Viewport width
  height: 800,    // Viewport height
});
```

### Longer Page Load Timeout

Edit `src/workers/screenshot-worker.ts`:

```typescript
await page.goto(url, {
  waitUntil: 'networkidle0',
  timeout: 60000,  // 60 seconds instead of 30
});
```

### Custom Screenshot Format

```typescript
await page.screenshot({
  path: screenshotPath,
  fullPage: true,
  type: 'jpeg',    // 'png' or 'jpeg'
  quality: 80,     // 0-100 (jpeg only)
});
```

## Performance Characteristics

### Lightpanda vs Playwright/Chromium

| Metric | Lightpanda | Playwright | Winner |
|--------|-----------|-----------|--------|
| **Binary Size** | ~50MB | ~150-200MB | Lightpanda ✅ |
| **Memory (idle)** | ~30-50MB | ~100-150MB | Lightpanda ✅ |
| **Startup Time** | ~500ms | ~1-2s | Lightpanda ✅ |
| **Screenshot Time** | ~1-2s | ~1-2s | Tie |
| **Feature Support** | ~80% | ~95% | Playwright ✅ |
| **Maturity** | Young | Mature | Playwright ✅ |

**Best for**: Lightweight, fast screenshot capture for typical websites
**Not ideal for**: Complex rendering, advanced JavaScript features

## Future Enhancements

### Docker Support

Once you're ready for production:

```bash
docker-compose up
```

Will automatically manage Lightpanda server.

### Database Integration

The screenshot worker will eventually:
1. Query database for pending screenshots
2. Update status: pending → processing → completed
3. Store screenshot path
4. Handle errors gracefully

### Advanced Features

Future enhancements:
- Custom user agents
- Cookie/session support
- Network throttling
- JavaScript execution control
- PDF export support

## Resources

- **Lightpanda Repository**: https://github.com/lightpanda-io/browser
- **Puppeteer Documentation**: https://pptr.dev/
- **Chrome DevTools Protocol**: https://chromedevtools.github.io/devtools-protocol/

## Support

For issues or questions:

1. Check this guide's troubleshooting section
2. Review [Lightpanda GitHub Issues](https://github.com/lightpanda-io/browser/issues)
3. Check [Puppeteer API docs](https://pptr.dev/api)
4. See main project guides: AGENTS.md, PLANS.md, README.md

---

**Version**: 1.0  
**Last Updated**: December 25, 2024  
**Status**: Ready for Development
