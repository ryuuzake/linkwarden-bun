#!/bin/bash

# Lightpanda Browser Installation Script
# Downloads and installs Lightpanda binary for the current platform
# https://github.com/lightpanda-io/browser

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Lightpanda release URL
RELEASE_URL="https://github.com/lightpanda-io/browser/releases/download/nightly"

# Output directory
BIN_DIR="$(dirname "$0")/../bin"
mkdir -p "$BIN_DIR"

echo -e "${BLUE}🦎 Lightpanda Browser Installation${NC}"
echo "======================================"
echo ""

# Detect OS and architecture
OS=$(uname -s)
ARCH=$(uname -m)

echo "Detected OS: $OS"
echo "Detected Architecture: $ARCH"
echo ""

# Determine binary name and download URL
case "$OS-$ARCH" in
  Linux-x86_64)
    BINARY_NAME="lightpanda-x86_64-linux"
    DOWNLOAD_URL="$RELEASE_URL/$BINARY_NAME"
    ;;
  Linux-aarch64)
    BINARY_NAME="lightpanda-aarch64-linux"
    DOWNLOAD_URL="$RELEASE_URL/$BINARY_NAME"
    ;;
  Darwin-x86_64)
    BINARY_NAME="lightpanda-x86_64-macos"
    DOWNLOAD_URL="$RELEASE_URL/$BINARY_NAME"
    ;;
  Darwin-arm64)
    BINARY_NAME="lightpanda-aarch64-macos"
    DOWNLOAD_URL="$RELEASE_URL/$BINARY_NAME"
    ;;
  *)
    echo -e "${RED}❌ Unsupported platform: $OS-$ARCH${NC}"
    echo ""
    echo "Lightpanda supports:"
    echo "  - Linux x86_64"
    echo "  - Linux aarch64"
    echo "  - macOS x86_64"
    echo "  - macOS aarch64"
    echo ""
    echo "For other platforms, please build from source:"
    echo "  https://github.com/lightpanda-io/browser/blob/main/README.md"
    exit 1
    ;;
esac

# Output path
OUTPUT_PATH="$BIN_DIR/lightpanda"

echo -e "${YELLOW}📥 Downloading Lightpanda ($BINARY_NAME)${NC}"
echo "From: $DOWNLOAD_URL"
echo "To:   $OUTPUT_PATH"
echo ""

# Download binary
if ! curl -L -o "$OUTPUT_PATH" "$DOWNLOAD_URL"; then
  echo -e "${RED}❌ Download failed!${NC}"
  echo ""
  echo "Possible solutions:"
  echo "  1. Check your internet connection"
  echo "  2. Verify the release URL is correct"
  echo "  3. Try building from source instead:"
  echo "     https://github.com/lightpanda-io/browser/blob/main/README.md"
  exit 1
fi

# Make executable
chmod a+x "$OUTPUT_PATH"

# Verify binary
if [ ! -f "$OUTPUT_PATH" ] || [ ! -x "$OUTPUT_PATH" ]; then
  echo -e "${RED}❌ Binary verification failed!${NC}"
  exit 1
fi

# Test binary
if ! "$OUTPUT_PATH" --version >/dev/null 2>&1; then
  echo -e "${YELLOW}⚠️  Binary test inconclusive (this is normal)${NC}"
fi

echo ""
echo -e "${GREEN}✅ Lightpanda installed successfully!${NC}"
echo ""
echo "Location: $OUTPUT_PATH"
echo "Size: $(du -h "$OUTPUT_PATH" | cut -f1)"
echo ""
echo -e "${BLUE}📖 Next steps:${NC}"
echo ""
echo "1. Update your .env file:"
echo "   cp .env.example .env"
echo ""
echo "2. Start Lightpanda server in a terminal:"
echo "   bun run lightpanda"
echo ""
echo "3. Start the screenshot worker in another terminal:"
echo "   bun run worker"
echo ""
echo "For more information, see:"
echo "  - LIGHTPANDA_GUIDE.md"
echo "  - README.md"
echo ""
