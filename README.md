# Home Assistant MCP Server for Claude Desktop

MCP (Model Context Protocol) server to integrate Home Assistant with Claude Desktop. Monitor sensors, statistics, and **control your entire smart home** directly from Claude.

## Features

- **107 Tools** - Complete Home Assistant management
- **Drag & drop installation** - Drag the `.mcpb` file into Claude Desktop
- **Full device control** - Lights, climate, covers, locks, media players
- **Create automations** - Build automations directly from Claude
- **Calendar & Todo** - Manage calendars, todo lists, shopping lists
- **Backup management** - Create, list, restore backups
- **Add-on control** - Start, stop, restart add-ons (HAOS)
- **Advanced analytics** - Trends, anomaly detection, energy costs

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
2. Drag `homeassistant-mcp-3.0.0.mcpb` into the window
3. Enter your Home Assistant URL: `http://homeassistant.local:8123`
4. Paste the token
5. Done!

### 3. Verify

Ask Claude:
```
"Show me all my Home Assistant sensors"
"Turn on the living room lights"
"Create an automation that turns off lights at midnight"
```

## Available Versions

### v3.0.0 - Ultimate (Current)

**File**: `homeassistant-mcp-3.0.0.mcpb`

- **107 tools** (complete HA management)
- Create/edit/delete automations
- Calendar and todo management
- Backup and restore
- Add-on control
- Voice assistant integration
- Full configuration access

### v2.0.0 - Full Control

**File**: `homeassistant-mcp-2.0.0.mcpb`

- 36 tools (read + write)
- Device control
- Automation triggering
- Analytics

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

### Automations (9 tools)

| Tool | Description |
|------|-------------|
| `ha_list_automations` | List all automations with status |
| `ha_trigger_automation` | Manually trigger automation |
| `ha_toggle_automation` | Enable/disable automation |
| `ha_create_automation` | Create new automation |
| `ha_update_automation` | Update existing automation |
| `ha_delete_automation` | Delete automation |
| `ha_get_automation_config` | Get automation YAML config |
| `ha_get_automation_trace` | Get execution trace for debugging |
| `ha_reload_automations` | Reload automations from config |

### Scenes & Scripts (6 tools)

| Tool | Description |
|------|-------------|
| `ha_list_scenes` | List available scenes |
| `ha_activate_scene` | Activate a scene |
| `ha_create_scene` | Create scene from current states |
| `ha_list_scripts` | List all scripts |
| `ha_run_script` | Run scripts with variables |
| `ha_reload_scripts` | Reload scripts |

### Configuration (8 tools)

| Tool | Description |
|------|-------------|
| `ha_get_system_info` | System info and version |
| `ha_check_config` | Validate configuration |
| `ha_restart_ha` | Restart Home Assistant |
| `ha_reload_config` | Reload specific domain config |
| `ha_list_integrations` | List configured integrations |
| `ha_reload_integration` | Reload specific integration |
| `ha_get_error_log` | Get error log |
| `ha_check_connectivity` | Test connection |

### Input Helpers (8 tools)

| Tool | Description |
|------|-------------|
| `ha_set_input_boolean` | Set input_boolean value |
| `ha_set_input_number` | Set input_number value |
| `ha_set_input_text` | Set input_text value |
| `ha_set_input_select` | Set input_select option |
| `ha_set_input_datetime` | Set input_datetime |
| `ha_press_input_button` | Press input_button |
| `ha_counter_control` | Control counter (increment, decrement, reset) |
| `ha_timer_control` | Control timer (start, pause, cancel) |

### Entity Management (4 tools)

| Tool | Description |
|------|-------------|
| `ha_rename_entity` | Rename an entity |
| `ha_set_entity_icon` | Set entity icon |
| `ha_disable_entity` | Enable/disable entity |
| `ha_assign_entity_area` | Assign entity to area |

### Template & Events (3 tools)

| Tool | Description |
|------|-------------|
| `ha_render_template` | Evaluate Jinja2 template |
| `ha_fire_event` | Fire custom event |
| `ha_list_events` | List available events |

### Backup & Restore (4 tools)

| Tool | Description |
|------|-------------|
| `ha_list_backups` | List available backups |
| `ha_create_backup` | Create new backup |
| `ha_delete_backup` | Delete a backup |
| `ha_restore_backup` | Restore backup (caution!) |

### Camera & TTS (4 tools)

| Tool | Description |
|------|-------------|
| `ha_camera_snapshot` | Get camera snapshot URL |
| `ha_camera_stream` | Get camera stream URL |
| `ha_save_camera_snapshot` | Save snapshot to file |
| `ha_tts_speak` | Text-to-speech |

### Calendar & Todo (8 tools)

| Tool | Description |
|------|-------------|
| `ha_list_calendars` | List all calendars |
| `ha_get_calendar_events` | Get calendar events |
| `ha_create_calendar_event` | Create calendar event |
| `ha_list_todo_lists` | List todo lists |
| `ha_get_todo_items` | Get todo items |
| `ha_add_todo_item` | Add todo item |
| `ha_complete_todo_item` | Complete todo item |
| `ha_remove_todo_item` | Remove todo item |

### Shopping List (4 tools)

| Tool | Description |
|------|-------------|
| `ha_get_shopping_list` | Get shopping list |
| `ha_add_shopping_item` | Add shopping item |
| `ha_complete_shopping_item` | Mark item complete |
| `ha_clear_shopping_list` | Clear completed items |

### Person & Zone (4 tools)

| Tool | Description |
|------|-------------|
| `ha_list_persons` | List all persons |
| `ha_list_zones` | List all zones |
| `ha_list_device_trackers` | List device trackers |
| `ha_is_person_in_zone` | Check if in zone |

### Supervisor & Add-ons (7 tools)

| Tool | Description |
|------|-------------|
| `ha_get_supervisor_info` | Get Supervisor info (HAOS) |
| `ha_list_addons` | List installed add-ons |
| `ha_get_addon_info` | Get add-on details |
| `ha_start_addon` | Start an add-on |
| `ha_stop_addon` | Stop an add-on |
| `ha_restart_addon` | Restart an add-on |
| `ha_get_addon_logs` | Get add-on logs |

### Updates (3 tools)

| Tool | Description |
|------|-------------|
| `ha_list_updates` | List available updates |
| `ha_install_update` | Install an update |
| `ha_skip_update` | Skip update version |

### Notifications (4 tools)

| Tool | Description |
|------|-------------|
| `ha_send_notification` | Send notification |
| `ha_list_notification_services` | List notification services |
| `ha_create_persistent_notification` | Create persistent notification |
| `ha_dismiss_persistent_notification` | Dismiss notification |

### Media Player (4 tools)

| Tool | Description |
|------|-------------|
| `ha_media_control` | Play/pause/stop/next/previous |
| `ha_set_volume` | Set volume |
| `ha_media_status` | Get player status |
| `ha_play_media` | Play specific media |

### Voice Assistant (1 tool)

| Tool | Description |
|------|-------------|
| `ha_conversation` | Send text to voice assistant |

### Dashboard (2 tools)

| Tool | Description |
|------|-------------|
| `ha_list_dashboards` | List Lovelace dashboards |
| `ha_get_dashboard_config` | Get dashboard config |

### Areas & Devices (3 tools)

| Tool | Description |
|------|-------------|
| `ha_list_areas` | List areas/rooms |
| `ha_list_devices` | List registered devices |
| `ha_get_logbook` | Get logbook entries |

### Analytics (5 tools)

| Tool | Description |
|------|-------------|
| `ha_compare_entities` | Compare multiple entities |
| `ha_get_energy_summary` | Energy consumption summary |
| `ha_detect_anomalies` | Detect anomalies in data |
| `ha_get_daily_report` | Daily metrics report |
| `ha_calculate_costs` | Calculate energy costs |

### Groups (2 tools)

| Tool | Description |
|------|-------------|
| `ha_create_group` | Create or update a group |
| `ha_remove_group` | Remove a group |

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

### Creating Automations
```
"Create an automation that turns off all lights at midnight"
"Create an automation that sends a notification when the door opens"
"Create an automation that sets the thermostat to 20 degrees when I leave home"
```

### Managing Automations
```
"List all automations"
"Trigger the welcome home automation"
"Disable the motion lights automation"
"Show the configuration of the morning routine automation"
```

### Calendar & Todo
```
"What events do I have this week?"
"Add a dentist appointment tomorrow at 3pm"
"Add milk to my shopping list"
"What's on my todo list?"
```

### Backup & System
```
"Create a backup called 'before-update'"
"List available backups"
"What updates are available?"
"Restart the Zigbee2MQTT add-on"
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
unzip homeassistant-mcp-3.0.0.mcpb -d homeassistant-mcp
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
│   ├── index.ts              # Main MCP server (107 tools)
│   ├── ha-client.ts          # Home Assistant API client
│   └── manifest.json         # MCP bundle manifest
├── dist/                     # Compiled JavaScript
├── homeassistant-mcp-3.0.0.mcpb  # Production bundle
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

### Supervisor features not working

The backup and add-on management features require Home Assistant OS (HAOS) or a Supervisor installation. They won't work on Home Assistant Core or Container installations.

## Security

- **v3.0 has full access**: Can control devices, create automations, manage backups - use with caution
- **Dedicated token**: Use a separate token for this MCP
- **Revocable**: You can revoke the token at any time
- **Local**: No data sent to external servers

## Compatibility

- **Home Assistant**: 2024.x+
- **Claude Desktop**: Latest
- **Node.js**: 18+
- **MCP SDK**: 1.0.4+

## Changelog

### v3.0.0 (Ultimate)
- 107 tools (up from 36)
- Create/edit/delete automations
- Calendar and todo management
- Shopping list support
- Backup and restore
- Add-on management
- Updates management
- Voice assistant integration
- Dashboard access
- Entity registry management
- Groups support
- Template rendering
- Event firing

### v2.0.0 (Full Control)
- 36 tools
- Device control
- Automation triggering
- Analytics

### v1.0.0 (Base)
- 6 reading tools
- Read-only

## License

MIT License - See LICENSE for details.

---

Created for Home Assistant integration with Claude Desktop.
