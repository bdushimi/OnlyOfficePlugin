#!/bin/bash

echo "🔄 Reloading OnlyOffice plugin..."

# Restart the OnlyOffice container to reload plugins
docker restart onlyoffice-docs-plugins > /dev/null 2>&1

echo "⏳ Waiting for OnlyOffice to start..."
sleep 15

# Check if it's running
if curl -s "http://localhost:8080/web-apps/apps/api/documents/api.js" | head -1 | grep -q "/\*!"; then
    echo "✅ OnlyOffice reloaded successfully!"
    echo "🔄 Refresh your browser to see the changes"
else
    echo "❌ OnlyOffice failed to start properly"
fi