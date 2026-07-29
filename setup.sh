#!/usr/bin/env bash
# Harsh Project One-Click Setup Script

echo "⚡ Initializing HARSH Cybernetic Audio Studio..."

cd "$(dirname "$0")"

if command -v npm &> /dev/null; then
    echo "📦 Installing project dependencies via npm..."
    npm install
    
    echo "🚀 Building production bundle for validation..."
    npm run build
    
    echo "✅ Setup complete! You can start the dev server anytime with: npm run dev"
else
    echo "❌ Node.js and npm are required to run this project."
    exit 1
fi
