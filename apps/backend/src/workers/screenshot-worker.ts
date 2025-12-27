/**
 * Screenshot Worker - Lightpanda Edition
 * Captures screenshots of bookmarked URLs using Lightpanda browser via Puppeteer
 * Runs as a separate process and connects to Lightpanda CDP server
 */

import puppeteer from 'puppeteer-core';
import path from 'path';
import fs from 'fs';

// Configuration
const ARCHIVES_PATH = process.env.ARCHIVES_PATH || './data/archives';
const CDP_HOST = process.env.LIGHTPANDA_CDP_HOST || '127.0.0.1';
const CDP_PORT = process.env.LIGHTPANDA_CDP_PORT || '9222';
const CDP_ENDPOINT = `ws://${CDP_HOST}:${CDP_PORT}`;

// Screenshot configuration
const SCREENSHOT_CONFIG = {
  waitUntil: 'networkidle0' as const,
  timeout: 30000, // 30 seconds
  fullPage: true,
};

// Connection retry configuration
const RETRY_CONFIG = {
  maxAttempts: 5,
  initialDelayMs: 1000,
  maxDelayMs: 10000,
};

/**
 * Wait for Lightpanda CDP server to be available
 */
async function waitForLightpandaServer(
  endpoint: string,
  maxAttempts: number = RETRY_CONFIG.maxAttempts
): Promise<void> {
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      console.log(`🔍 Checking Lightpanda CDP server (attempt ${attempt}/${maxAttempts})...`);

      const response = await fetch(`http://${CDP_HOST}:${CDP_PORT}/json/version`);
      if (response.ok) {
        const data = await response.json();
        console.log(`✅ Lightpanda CDP server is available`);
        console.log(`   WebSocket: ${endpoint}`);
        console.log(`   Version: ${data.Browser || 'unknown'}`);
        return;
      }
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      const delay = Math.min(
        RETRY_CONFIG.initialDelayMs * Math.pow(2, attempt - 1),
        RETRY_CONFIG.maxDelayMs
      );

      if (attempt < maxAttempts) {
        console.log(`⏳ Lightpanda not ready, retrying in ${delay}ms...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  throw new Error(
    `Failed to connect to Lightpanda CDP server at ${endpoint} after ${maxAttempts} attempts.\n` +
      `Make sure Lightpanda server is running: bun run lightpanda\n` +
      `Last error: ${lastError?.message}`
  );
}

/**
 * Capture screenshot of a URL using Lightpanda
 */
async function captureScreenshot(url: string, linkId: number): Promise<string> {
  let browser = null;

  try {
    console.log(`📸 Capturing screenshot for link ${linkId}: ${url}`);

    // Connect to Lightpanda CDP server
    browser = await puppeteer.connect({
      browserWSEndpoint: CDP_ENDPOINT,
    });

    // Create browser context and page
    const context = await browser.createBrowserContext();
    const page = await context.newPage();

    // Set viewport for consistent screenshots
    await page.setViewport({ width: 1920, height: 1080 });

    // Navigate to URL
    try {
      await page.goto(url, {
        waitUntil: 'networkidle0',
        timeout: 30000,
      });
    } catch (error) {
      console.warn(`⚠️  Page load timeout or error for ${url}, capturing anyway...`);
      // Continue with screenshot even if page didn't fully load
    }

    // Create output directory
    const screenshotDir = path.join(ARCHIVES_PATH, String(linkId));
    if (!fs.existsSync(screenshotDir)) {
      fs.mkdirSync(screenshotDir, { recursive: true });
    }

    // Capture screenshot
    const screenshotPath = path.join(screenshotDir, 'screenshot.png');
    await page.screenshot({
      path: screenshotPath,
      fullPage: true,
    });

    // Clean up
    await context.close();

    console.log(`✅ Screenshot saved: ${screenshotPath}`);
    return screenshotPath;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error(`❌ Failed to capture screenshot for link ${linkId}: ${errorMessage}`);
    throw error;
  } finally {
    // Don't close the browser - keep connection open for next screenshot
    // This is more efficient than reconnecting each time
    if (browser) {
      try {
        // Actually, we'll keep browser connected for now
        // Just return, next call will reuse the connection
      } catch (err) {
        console.error('Error in cleanup:', err);
      }
    }
  }
}

/**
 * Process pending screenshots from database
 * TODO: Implement database integration to fetch pending screenshots
 */
async function processPendingScreenshots(): Promise<void> {
  console.log('📋 Waiting for screenshots to process...');

  // TODO: Query database for links with screenshot_status = 'pending'
  // TODO: Update screenshot_status to 'processing'
  // TODO: Call captureScreenshot for each pending link
  // TODO: Update screenshot_status to 'completed' or 'failed'
  // TODO: Implement polling interval (e.g., every 30 seconds)

  // For now, just log placeholder message
  console.log('(Database integration coming in next phase)');
}

/**
 * Graceful shutdown
 */
async function shutdown(): Promise<void> {
  console.log('\n⏹️  Shutting down screenshot worker...');
  process.exit(0);
}

// Handle shutdown signals
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

/**
 * Main entry point
 */
async function main(): Promise<void> {
  console.log('🦎 LinkSaver Screenshot Worker (Lightpanda Edition)');
  console.log('================================================\n');

  try {
    // Wait for Lightpanda server to be available
    await waitForLightpandaServer(CDP_ENDPOINT);

    // Start processing pending screenshots
    await processPendingScreenshots();
  } catch (error) {
    console.error('Fatal error in worker:', error);
    process.exit(1);
  }
}

// Export functions for testing
export { captureScreenshot, waitForLightpandaServer };

// Run main function
main().catch((error) => {
  console.error('Unhandled error:', error);
  process.exit(1);
});
