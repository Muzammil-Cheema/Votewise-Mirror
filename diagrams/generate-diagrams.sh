#!/bin/bash

# PlantUML diagram generator script
# This script downloads PlantUML if needed and generates diagrams from .puml files

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PLANTUML_JAR="${SCRIPT_DIR}/plantuml.jar"
PLANTUML_VERSION="1.2025.10"
PLANTUML_URL="https://github.com/plantuml/plantuml/releases/download/v${PLANTUML_VERSION}/plantuml-${PLANTUML_VERSION}.jar"
SRC_DIR="${SCRIPT_DIR}/src"
OUT_DIR="${SCRIPT_DIR}/out"

echo -e "PlantUML Diagram Generator\n"

# Check if PlantUML jar exists, if not download it
if [ ! -f "$PLANTUML_JAR" ]; then
    echo "PlantUML not found. Downloading..."
    if command -v curl &> /dev/null; then
        curl -L -o "$PLANTUML_JAR" "$PLANTUML_URL"
    elif command -v wget &> /dev/null; then
        wget -O "$PLANTUML_JAR" "$PLANTUML_URL"
    else
        echo "Error: Neither curl nor wget found. Please install one of them."
        exit 1
    fi
    echo "PlantUML downloaded successfully!"
else
    echo "PlantUML jar found at: $PLANTUML_JAR"
fi

# Check if Java is installed
if ! command -v java &> /dev/null; then
    echo "Error: Java is not installed. Please install Java to run PlantUML."
    exit 1
fi

# Create src directory if it doesn't exist
if [ ! -d "$SRC_DIR" ]; then
    echo "Creating src directory: $SRC_DIR"
    mkdir -p "$SRC_DIR"
fi

# Create out directory if it doesn't exist
if [ ! -d "$OUT_DIR" ]; then
    echo "Creating out directory: $OUT_DIR"
    mkdir -p "$OUT_DIR"
fi

# Check if there are any .puml files in src directory
PUML_FILES=$(find "$SRC_DIR" -name "*.puml" -o -name "*.plantuml" -o -name "*.pu" 2>/dev/null | wc -l)

if [ "$PUML_FILES" -eq 0 ]; then
    echo ""
    echo "Warning: No .puml, .plantuml, or .pu files found in $SRC_DIR"
    echo "Please add your PlantUML source files to the src directory."
    exit 0
fi

# Generate diagrams
echo ""
echo "Generating diagrams..."
echo "Source directory: $SRC_DIR"
echo "Output directory: $OUT_DIR"

# Enable nullglob so non-matching patterns expand to nothing
shopt -s nullglob
java -jar "$PLANTUML_JAR" -o "$(cd "$OUT_DIR" && pwd)" $SRC_DIR/*.puml $SRC_DIR/*.plantuml $SRC_DIR/*.pu 2>/dev/null || true
shopt -u nullglob

# Count generated files
GENERATED=$(find "$OUT_DIR" -type f \( -name "*.png" -o -name "*.svg" \) 2>/dev/null | wc -l)

echo "Done! Generated $GENERATED diagram(s) in $OUT_DIR"
