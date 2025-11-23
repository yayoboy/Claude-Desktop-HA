# Home Assistant MCP - Complete Documentation

## Overview

Home Assistant MCP is an MCP (Model Context Protocol) server that allows Claude Desktop to interact with your Home Assistant installation. It provides tools for reading sensor states, retrieving statistics, and analyzing historical data.

---

## Available Tools

### 1. ha_get_state

**Description**: Get the current state and attributes of a specific Home Assistant entity.

**Parameters**:
- `entity_id` (required): The entity ID (e.g., `sensor.temperature_bedroom`)

**Example**:
```
"What's the current state of sensor.temperature_bedroom?"
"Show me the attributes of light.living_room"
```

---

### 2. ha_list_entities

**Description**: List all entities or filter by domain.

**Parameters**:
- `domain` (optional): Filter by domain (sensor, switch, light, binary_sensor, climate, etc.)

**Example**:
```
"List all my sensors"
"Show me all the lights"
"What switches do I have?"
```

---

### 3. ha_search_entities

**Description**: Search entities by name pattern or entity_id.

**Parameters**:
- `pattern` (required): Search pattern (e.g., "temperature", "hive")

**Example**:
```
"Search for entities with 'temperature' in the name"
"Find all hive-related sensors"
"Search for 'humidity'"
```

---

### 4. ha_get_statistics

**Description**: Get historical statistics (mean, min, max, sum) for sensor entities over a time period.

**Parameters**:
- `entity_id` (required): The sensor entity ID
- `start_time` (optional): Start time (default: 24h ago)
- `end_time` (optional): End time (default: now)
- `period` (optional): Aggregation period (hour, day, week, month)

**Example**:
```
"Show me temperature statistics for the last week"
"Get energy consumption statistics for the last month"
"What are the min and max values for sensor.humidity in the last 24 hours?"
```

---

### 5. ha_get_history

**Description**: Get raw state history for entities (all state changes over a time period).

**Parameters**:
- `entity_id` (required): The entity ID
- `start_time` (optional): Start time (default: 24h ago)
- `end_time` (optional): End time (default: now)

**Example**:
```
"Show me the history of sensor.power for the last 24 hours"
"Get all state changes for light.bedroom in the last week"
"What was the temperature history yesterday?"
```

---

### 6. ha_get_sensor_summary

**Description**: Get a comprehensive summary of sensor data including current state, recent statistics, and trends.

**Parameters**:
- `entity_id` (required): The sensor entity ID
- `hours` (optional): Number of hours to analyze (default: 24)

**Example**:
```
"Give me a complete summary of sensor.temperature_bedroom"
"Analyze the trend for sensor.weight_hive_1"
"Summary of sensor.power_consumption"
```

---

## Time Syntax

The server supports flexible time expressions:

- **Relative time**: `24h ago`, `7d ago`, `30d ago`, `1h ago`
- **ISO format**: `2024-01-15T10:00:00`
- **Natural language**: "yesterday", "last week"

---

## Domain Types

Common Home Assistant domains:

| Domain | Description |
|--------|-------------|
| `sensor` | Numeric and text sensors |
| `binary_sensor` | On/off sensors (motion, door, etc.) |
| `switch` | Controllable switches |
| `light` | Lights |
| `climate` | Thermostats and HVAC |
| `cover` | Blinds and covers |
| `fan` | Fans |
| `vacuum` | Robot vacuums |
| `media_player` | Media devices |
| `camera` | Cameras |

---

## Statistics Aggregation

Available aggregation periods:

| Period | Description |
|--------|-------------|
| `hour` | Hourly aggregation |
| `day` | Daily aggregation |
| `week` | Weekly aggregation |
| `month` | Monthly aggregation |

Statistics include:
- **mean**: Average value
- **min**: Minimum value
- **max**: Maximum value
- **sum**: Total sum (for cumulative sensors)
- **state**: Last known state

---

## Best Practices

### 1. Use Specific Entity IDs
Instead of searching, use exact entity IDs when you know them:
```
"State of sensor.temperature_bedroom"
```
vs
```
"Search for bedroom temperature"
```

### 2. Appropriate Time Ranges
Use reasonable time ranges based on what you need:
- Last 24 hours for recent activity
- Last 7 days for weekly trends
- Last 30 days for monthly analysis

### 3. Correct Aggregation Periods
Match the aggregation period to your time range:
- 24 hours → hourly aggregation
- 7 days → daily aggregation
- 30 days → weekly aggregation

---

## Common Use Cases

### Home Monitoring
```
"What's the current temperature in all rooms?"
"Show me the status of all doors and windows"
"List all sensors that are offline"
```

### Energy Analysis
```
"Energy consumption statistics for the last month"
"Compare energy usage between this week and last week"
"What's the peak power consumption time?"
```

### Beehive Monitoring
```
"Show me all hive sensors"
"Weight statistics for hive 1 in the last week"
"Temperature and humidity trends for the beehives"
```

### Climate Control
```
"Current thermostat settings"
"Temperature history in the living room"
"Compare indoor and outdoor temperatures"
```

---

## Error Handling

### Common Errors

1. **Entity not found**: Verify the entity_id is correct
2. **No data available**: The entity may not have historical data
3. **Connection error**: Check HA_URL and HA_TOKEN
4. **Permission denied**: Token may lack required permissions

### Debugging

1. Check Claude Desktop logs: Settings → Developer → View Logs
2. Verify Home Assistant is accessible
3. Test the token with curl
4. Check entity availability in Home Assistant

---

## Security Considerations

- The Base version is **read-only** - it cannot modify Home Assistant
- Use a **dedicated token** for this integration
- **Never share** your token publicly
- Revoke the token if you suspect it's compromised

---

## Version Comparison

| Feature | Base v1.0 | Pro v2.0 | Ultimate v3.0 |
|---------|-----------|----------|---------------|
| Read state | ✓ | ✓ | ✓ |
| Statistics | ✓ | ✓ | ✓ |
| History | ✓ | ✓ | ✓ |
| Write control | ✗ | ✓ | ✓ |
| Analytics | Basic | Advanced | ML-powered |
| Charts | ✗ | ✓ | ✓ |
| Automations | ✗ | ✓ | ✓ |
| Scenes | ✗ | ✗ | ✓ |
| Alerts | ✗ | ✗ | ✓ |

---

## Future Development

The project roadmap includes:

- **WebSocket support**: Real-time updates
- **Voice commands**: Natural language control
- **ML predictions**: Predictive analytics
- **Dashboard**: Embedded HTML dashboard
- **MQTT/Zigbee**: Direct device communication

---

## Support

For issues and feature requests:
1. Check existing documentation
2. Review troubleshooting guides
3. Open an issue on GitHub

---

*Created for seamless Home Assistant integration with Claude Desktop*
