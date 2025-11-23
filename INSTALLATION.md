# Home Assistant MCP Bundle Installation (.mcpb)

## Available File

**homeassistant-mcp-1.0.0.mcpb** - Official validated MCP bundle (8.8 MB)

- Validated manifest with `mcpb validate`
- MCPB spec 0.2 compliant format
- Integrated user configuration
- Ready for drag & drop installation

---

## Quick Installation (3 minutes)

### Method 1: Drag & Drop (easiest)

1. **Open Claude Desktop**

2. **Drag the file** `homeassistant-mcp-1.0.0.mcpb` into the Claude window

3. **Follow the guided procedure**:
   - Claude will ask you to confirm the installation
   - You'll be asked to enter:
     - **HA_URL**: `http://homeassistant.local:8123` (or your URL)
     - **HA_TOKEN**: Your Long-Lived Access Token

4. **Done!** Claude will automatically restart the MCP server

---

### Method 2: Manual Installation

If drag & drop doesn't work, you can install manually:

#### 1. Extract the bundle

```bash
unzip homeassistant-mcp-1.0.0.mcpb -d homeassistant-mcp-extracted
cd homeassistant-mcp-extracted
```

#### 2. Install dependencies

```bash
npm install
```

#### 3. Configure Claude Desktop

**macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
**Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

Add:

```json
{
  "mcpServers": {
    "homeassistant": {
      "command": "node",
      "args": [
        "/full/path/to/homeassistant-mcp-extracted/dist/index.js"
      ],
      "env": {
        "HA_URL": "http://homeassistant.local:8123",
        "HA_TOKEN": "your_token"
      }
    }
  }
}
```

#### 4. Restart Claude Desktop

---

## How to Get Home Assistant Token

1. Open **Home Assistant**
2. Click on your **profile** (icon at bottom left)
3. Scroll to **"Long-Lived Access Tokens"**
4. Click **"Create Token"**
5. Name it: `Claude MCP`
6. **Copy and save** the generated token (you won't see it again!)

---

## Verify Installation

Once installed, ask Claude:

```
"List all Home Assistant sensors"
```

or

```
"Show me the state of sensor.temperature_bedroom"
```

If you see your sensors, **it works!**

---

## What You Can Do

### Basic Commands
- "Show me the state of sensor.xxx"
- "List all sensors"
- "Search entities with 'temperature' in the name"

### Historical Statistics
- "Statistics for the last 24 hours for sensor.weight_hive_1"
- "Temperature trend for the last week"
- "Mean, min, and max humidity from yesterday"

### Advanced Analysis
- "Give me a complete summary of sensor.xxx"
- "Compare temperatures of all rooms"
- "Analyze energy consumption for the last week"

---

## Available Tools

The bundle includes 6 tools:

| Tool | Description |
|------|-------------|
| `ha_get_state` | Current entity state |
| `ha_list_entities` | List entities (optional filter) |
| `ha_search_entities` | Search by pattern |
| `ha_get_statistics` | Aggregated statistics |
| `ha_get_history` | Complete history |
| `ha_get_sensor_summary` | Summary with trend |

---

## Tips & Tricks

### Time Syntax
- `24h ago` = last 24 hours
- `7d ago` = last week
- `30d ago` = last month

### Domain Filters
When using `ha_list_entities`, you can filter by:
- `sensor` - Sensors
- `switch` - Switches
- `light` - Lights
- `binary_sensor` - Binary sensors
- `climate` - Thermostats

Example:
```
"List all switches"
```

### Aggregation Periods
Statistics support:
- `hour` - Hourly
- `day` - Daily
- `week` - Weekly
- `month` - Monthly

---

## Troubleshooting

### Claude doesn't see the server

**Verify installation**:
1. Open Claude Desktop Settings
2. Go to "Developer" → "MCP Servers"
3. Verify that "homeassistant" is present and active

**If it doesn't work**:
1. Restart Claude Desktop COMPLETELY
2. Verify that HA_URL and HA_TOKEN are correct
3. Try manual installation (Method 2)

### Connection error

1. **Verify URL**: Make sure Home Assistant is reachable
   ```bash
   curl http://homeassistant.local:8123/api/
   ```

2. **Verify Token**: Test with curl
   ```bash
   curl -H "Authorization: Bearer YOUR_TOKEN" \
        http://homeassistant.local:8123/api/states
   ```

3. **Check firewall**: Make sure port 8123 is open

### Invalid token

1. Go to Home Assistant → Profile
2. Check that the token exists in "Long-Lived Access Tokens"
3. If necessary, create a new token
4. Update the configuration in Claude Desktop
5. Restart Claude Desktop

---

## Security

- **Read-Only**: The server can ONLY read data, never modify
- **Dedicated token**: Use a separate token for this MCP
- **Revocable**: You can revoke the token from your HA profile at any time
- **Don't share**: Never share your token!

---

## Bundle Contents

The `.mcpb` file includes:

```
homeassistant-mcp.mcpb
├── manifest.json          # Metadata and configuration
├── package.json           # Node.js dependencies
├── src/
│   ├── index.ts          # Main MCP server
│   └── ha-client.ts      # Home Assistant API client
├── dist/
│   ├── index.js          # Compiled code
│   └── ha-client.js
└── README_BUNDLE.md      # Documentation
```

---

## MCPB vs TAR.GZ

**Use `.mcpb` if**:
- You want quick installation (drag & drop)
- Claude Desktop manages everything automatically
- You don't want to configure manually

**Use `.tar.gz` if**:
- You prefer manual installation
- You want to see all source code
- You want to customize/modify the server

---

## Ready!

Now you can ask Claude to:
- Read your Home Assistant sensors
- Analyze historical statistics
- Monitor trends
- Compare data

Enjoy!

---

## Need Help?

1. Check the Troubleshooting section above
2. Verify that Home Assistant is configured correctly
3. Test the connection with curl (commands above)
4. Check Claude Desktop logs: Settings → Developer → View Logs

---

*Created for seamless Home Assistant integration with Claude*
