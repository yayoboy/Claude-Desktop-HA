# Home Assistant MCP Server for Claude Desktop

MCP (Model Context Protocol) server to integrate Home Assistant with Claude Desktop. Monitor sensors, statistics, and **control your smart home** directly from Claude.

## Features

- **36 Tools** - Read data, control devices, manage automations
- **Drag & drop installation** - Drag the `.mcpb` file into Claude Desktop
- **Full device control** - Lights, climate, covers, locks, media players
- **Advanced analytics** - Trends, anomaly detection, energy costs
- **Automation management** - Trigger, enable/disable automations and scenes

## Requirements

- Claude Desktop installed
- Home Assistant running and accessible
- Home Assistant Long-Lived Access Token
- Node.js 18+ (only for manual installation)

## Quick Installation

### 1. Get Home Assistant Token

1. Open Home Assistant
2. Go to **Profile** (icon at bottom left)
3. Scroll to **Long-Lived Access Tokens**
4. Click **Create Token** and name it "Claude MCP"
5. Copy the token (you won't see it again!)

### 2. Install the Bundle

1. Open Claude Desktop
2. Drag `homeassistant-mcp-2.0.0.mcpb` into the window
3. Enter your Home Assistant URL: `http://homeassistant.local:8123`
4. Paste the token
5. Done!

### 3. Verify

Ask Claude:
```
"Show me all my Home Assistant sensors"
"Turn on the living room lights"
```

## Available Versions

### v2.0.0 - Full Control (Current)

**File**: `homeassistant-mcp-2.0.0.mcpb`

- **36 tools** (read + write)
- Full device control
- Automation management
- Advanced analytics
- Production ready

### v1.0.0 - Base (Read Only)

**File**: `homeassistant-mcp-1.0.0.mcpb`

- 6 reading tools
- Read-only (safe)
- For monitoring only

## Tool Categories

### Read & Monitor (6 tools)

| Tool | Description |
|------|-------------|
| `ha_get_state` | Get current entity state and attributes |
| `ha_list_entities` | List entities, filter by domain |
| `ha_search_entities` | Search by pattern (regex) |
| `ha_get_statistics` | Historical statistics (mean, min, max) |
| `ha_get_history` | Complete state history |
| `ha_get_sensor_summary` | Summary with trends analysis |

### Device Control (8 tools)

| Tool | Description |
|------|-------------|
| `ha_call_service` | Call any Home Assistant service |
| `ha_turn_on` | Turn on devices |
| `ha_turn_off` | Turn off devices |
| `ha_toggle` | Toggle device state |
| `ha_set_light` | Control lights (brightness, color, temp) |
| `ha_set_climate` | Control thermostats/HVAC |
| `ha_set_cover` | Control blinds/covers |
| `ha_lock_unlock` | Control door locks |

### Automations & Scenes (6 tools)

| Tool | Description |
|------|-------------|
| `ha_list_automations` | List all automations with status |
| `ha_trigger_automation` | Manually trigger automation |
| `ha_toggle_automation` | Enable/disable automation |
| `ha_list_scenes` | List available scenes |
| `ha_activate_scene` | Activate a scene |
| `ha_run_script` | Run scripts with variables |

### System Information (5 tools)

| Tool | Description |
|------|-------------|
| `ha_get_system_info` | System info and version |
| `ha_list_areas` | List areas/rooms |
| `ha_list_devices` | List registered devices |
| `ha_get_logbook` | Logbook entries |
| `ha_check_connectivity` | Test connection |

### Analytics (5 tools)

| Tool | Description |
|------|-------------|
| `ha_compare_entities` | Compare multiple entities |
| `ha_get_energy_summary` | Energy consumption summary |
| `ha_detect_anomalies` | Detect anomalies in data |
| `ha_get_daily_report` | Daily metrics report |
| `ha_calculate_costs` | Calculate energy costs |

### Notifications (2 tools)

| Tool | Description |
|------|-------------|
| `ha_send_notification` | Send notifications |
| `ha_list_notification_services` | List notification services |

### Media Player (4 tools)

| Tool | Description |
|------|-------------|
| `ha_media_control` | Play/pause/stop/next/previous |
| `ha_set_volume` | Set volume |
| `ha_media_status` | Get player status |
| `ha_play_media` | Play specific media |

## Usage Examples

### Reading Data
```
"What's the temperature in the bedroom?"
"List all sensors"
"Show statistics for sensor.power last 7 days"
```

### Controlling Devices
```
"Turn on the living room light"
"Set bedroom light to 50% brightness, warm white"
"Set thermostat to 22 degrees"
"Open the bedroom blinds to 50%"
```

### Automations
```
"List all automations"
"Trigger the welcome home automation"
"Disable the motion lights automation"
"Activate the movie night scene"
```

### Analytics
```
"Compare bedroom and living room temperatures"
"Detect anomalies in power consumption"
"Calculate energy costs at 0.25 EUR/kWh for this month"
"Generate daily report"
```

### Time Syntax

- `24h ago` - last 24 hours
- `7d ago` - last week
- `30d ago` - last month
- `1m ago` - last month

## Manual Installation

If drag & drop doesn't work:

```bash
# Extract the bundle
unzip homeassistant-mcp-2.0.0.mcpb -d homeassistant-mcp
cd homeassistant-mcp
npm install
```

Configure `~/Library/Application Support/Claude/claude_desktop_config.json` (macOS):

```json
{
  "mcpServers": {
    "homeassistant": {
      "command": "node",
      "args": ["/path/to/homeassistant-mcp/dist/index.js"],
      "env": {
        "HA_URL": "http://homeassistant.local:8123",
        "HA_TOKEN": "your_token"
      }
    }
  }
}
```

Restart Claude Desktop.

## Development

### Build from source

```bash
git clone https://github.com/your-username/Claude-Desktop-HA.git
cd Claude-Desktop-HA
npm install
npm run build
```

### Project Structure

```
Claude-Desktop-HA/
├── src/
│   ├── index.ts              # Main MCP server (36 tools)
│   ├── ha-client.ts          # Home Assistant API client
│   └── manifest.json         # MCP bundle manifest
├── dist/                     # Compiled JavaScript
├── homeassistant-mcp-2.0.0.mcpb  # Production bundle
├── package.json
├── tsconfig.json
└── README.md
```

## Troubleshooting

### Claude doesn't see the server

1. Restart Claude Desktop completely
2. Check in Settings > Developer > MCP Servers
3. Verify URL and Token

### Connection error

Verify that Home Assistant is reachable:

```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
     http://homeassistant.local:8123/api/states
```

### Invalid token

1. Go to Home Assistant > Profile
2. Create a new token
3. Update the configuration
4. Restart Claude Desktop

## Security

- **v2.0 has write access**: Can control devices, use with caution
- **Dedicated token**: Use a separate token for this MCP
- **Revocable**: You can revoke the token at any time
- **Local**: No data sent to external servers

## Compatibility

- **Home Assistant**: 2024.x+
- **Claude Desktop**: Latest
- **Node.js**: 18+
- **MCP SDK**: 1.0.4+

## License

MIT License - See LICENSE for details.

---

Created for Home Assistant integration with Claude Desktop.
