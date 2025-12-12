#!/usr/bin/env node
/**
 * Home Assistant MCP Server - Full Control Edition
 * Version 2.0.0 - 36 Tools for complete Home Assistant control
 *
 * Categories:
 * - Read (6 tools): State, list, search, statistics, history, summary
 * - Device Control (8 tools): Services, on/off, toggle, lights, climate, covers, locks
 * - Automations & Scenes (6 tools): List, trigger, enable/disable, scenes, scripts
 * - System Info (5 tools): Config, areas, devices, logbook, connectivity
 * - Analytics (5 tools): Compare, energy, anomalies, daily report, costs
 * - Notifications (2 tools): Send, list services
 * - Media Player (4 tools): Control, volume, status, play media
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { HomeAssistantClient } from './ha-client.js';

// Configuration from environment variables
const HA_URL = process.env.HA_URL || 'http://homeassistant.local:8123';
const HA_TOKEN = process.env.HA_TOKEN;

if (!HA_TOKEN) {
  console.error('Error: HA_TOKEN environment variable is required');
  process.exit(1);
}

// Initialize Home Assistant client
const haClient = new HomeAssistantClient({
  url: HA_URL,
  token: HA_TOKEN,
});

// ==================== TOOL DEFINITIONS ====================

const tools = [
  // ==================== READ TOOLS (6) ====================
  {
    name: 'ha_get_state',
    description: 'Get the current state and attributes of a specific Home Assistant entity',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: {
          type: 'string',
          description: 'Entity ID (e.g., sensor.temperature_bedroom, light.living_room)',
        },
      },
      required: ['entity_id'],
    },
  },
  {
    name: 'ha_list_entities',
    description: 'List all entities or filter by domain (sensor, switch, light, binary_sensor, climate, cover, lock, media_player, automation, scene, script, etc.)',
    inputSchema: {
      type: 'object',
      properties: {
        domain: {
          type: 'string',
          description: 'Optional: Filter by domain (e.g., sensor, switch, light, binary_sensor, climate)',
        },
      },
    },
  },
  {
    name: 'ha_search_entities',
    description: 'Search entities by name pattern or entity_id using regex',
    inputSchema: {
      type: 'object',
      properties: {
        pattern: {
          type: 'string',
          description: 'Search pattern (regex) to match entity_id or friendly_name',
        },
      },
      required: ['pattern'],
    },
  },
  {
    name: 'ha_get_statistics',
    description: 'Get historical statistics (mean, min, max, sum) for sensor entities over a time period',
    inputSchema: {
      type: 'object',
      properties: {
        entity_ids: {
          type: 'array',
          items: { type: 'string' },
          description: 'Array of entity IDs to get statistics for',
        },
        start_time: {
          type: 'string',
          description: 'Start time in ISO format or relative (e.g., "24h ago", "7d ago", "1m ago")',
        },
        end_time: {
          type: 'string',
          description: 'Optional: End time in ISO format. Defaults to now',
        },
        period: {
          type: 'string',
          enum: ['hour', 'day', 'week', 'month'],
          description: 'Aggregation period for statistics',
        },
      },
      required: ['entity_ids', 'start_time'],
    },
  },
  {
    name: 'ha_get_history',
    description: 'Get raw state history for entities (all state changes over a time period)',
    inputSchema: {
      type: 'object',
      properties: {
        entity_ids: {
          type: 'array',
          items: { type: 'string' },
          description: 'Array of entity IDs to get history for',
        },
        start_time: {
          type: 'string',
          description: 'Start time in ISO format or relative (e.g., "24h ago")',
        },
        end_time: {
          type: 'string',
          description: 'Optional: End time in ISO format. Defaults to now',
        },
      },
      required: ['entity_ids', 'start_time'],
    },
  },
  {
    name: 'ha_get_sensor_summary',
    description: 'Get a comprehensive summary of sensor data including current state, recent statistics, and trends',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: {
          type: 'string',
          description: 'Sensor entity ID',
        },
        hours: {
          type: 'number',
          description: 'Number of hours to look back for statistics (default: 24)',
        },
      },
      required: ['entity_id'],
    },
  },

  // ==================== DEVICE CONTROL TOOLS (8) ====================
  {
    name: 'ha_call_service',
    description: 'Call any Home Assistant service. Use this for advanced control not covered by other tools.',
    inputSchema: {
      type: 'object',
      properties: {
        domain: {
          type: 'string',
          description: 'Service domain (e.g., light, switch, climate, cover, media_player)',
        },
        service: {
          type: 'string',
          description: 'Service name (e.g., turn_on, turn_off, toggle, set_temperature)',
        },
        data: {
          type: 'object',
          description: 'Service data including entity_id and other parameters',
        },
      },
      required: ['domain', 'service'],
    },
  },
  {
    name: 'ha_turn_on',
    description: 'Turn on a device (light, switch, fan, etc.)',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: {
          type: 'string',
          description: 'Entity ID to turn on',
        },
      },
      required: ['entity_id'],
    },
  },
  {
    name: 'ha_turn_off',
    description: 'Turn off a device (light, switch, fan, etc.)',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: {
          type: 'string',
          description: 'Entity ID to turn off',
        },
      },
      required: ['entity_id'],
    },
  },
  {
    name: 'ha_toggle',
    description: 'Toggle a device state (on->off or off->on)',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: {
          type: 'string',
          description: 'Entity ID to toggle',
        },
      },
      required: ['entity_id'],
    },
  },
  {
    name: 'ha_set_light',
    description: 'Control light with advanced options: brightness, color, temperature, effects',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: {
          type: 'string',
          description: 'Light entity ID',
        },
        brightness_pct: {
          type: 'number',
          description: 'Brightness percentage (0-100)',
        },
        color_name: {
          type: 'string',
          description: 'Color name (red, blue, green, white, etc.)',
        },
        rgb_color: {
          type: 'array',
          items: { type: 'number' },
          description: 'RGB color as [R, G, B] (0-255 each)',
        },
        color_temp: {
          type: 'number',
          description: 'Color temperature in mireds',
        },
        kelvin: {
          type: 'number',
          description: 'Color temperature in Kelvin (2000-6500)',
        },
        transition: {
          type: 'number',
          description: 'Transition time in seconds',
        },
        effect: {
          type: 'string',
          description: 'Light effect name',
        },
      },
      required: ['entity_id'],
    },
  },
  {
    name: 'ha_set_climate',
    description: 'Control thermostat/HVAC: temperature, mode, preset, fan',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: {
          type: 'string',
          description: 'Climate entity ID',
        },
        temperature: {
          type: 'number',
          description: 'Target temperature',
        },
        target_temp_high: {
          type: 'number',
          description: 'Target high temperature (for range mode)',
        },
        target_temp_low: {
          type: 'number',
          description: 'Target low temperature (for range mode)',
        },
        hvac_mode: {
          type: 'string',
          enum: ['off', 'heat', 'cool', 'heat_cool', 'auto', 'dry', 'fan_only'],
          description: 'HVAC operation mode',
        },
        preset_mode: {
          type: 'string',
          description: 'Preset mode (away, eco, boost, comfort, home, sleep, activity)',
        },
        fan_mode: {
          type: 'string',
          description: 'Fan mode (auto, low, medium, high, off)',
        },
      },
      required: ['entity_id'],
    },
  },
  {
    name: 'ha_set_cover',
    description: 'Control covers/blinds/shutters: open, close, stop, set position',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: {
          type: 'string',
          description: 'Cover entity ID',
        },
        action: {
          type: 'string',
          enum: ['open', 'close', 'stop', 'set_position'],
          description: 'Action to perform',
        },
        position: {
          type: 'number',
          description: 'Position percentage (0=closed, 100=open) - only for set_position action',
        },
      },
      required: ['entity_id', 'action'],
    },
  },
  {
    name: 'ha_lock_unlock',
    description: 'Control door locks',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: {
          type: 'string',
          description: 'Lock entity ID',
        },
        action: {
          type: 'string',
          enum: ['lock', 'unlock'],
          description: 'Action to perform',
        },
      },
      required: ['entity_id', 'action'],
    },
  },

  // ==================== AUTOMATION & SCENE TOOLS (6) ====================
  {
    name: 'ha_list_automations',
    description: 'List all automations with their status (on/off) and last triggered time',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'ha_trigger_automation',
    description: 'Manually trigger an automation',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: {
          type: 'string',
          description: 'Automation entity ID (e.g., automation.motion_lights)',
        },
      },
      required: ['entity_id'],
    },
  },
  {
    name: 'ha_toggle_automation',
    description: 'Enable or disable an automation',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: {
          type: 'string',
          description: 'Automation entity ID',
        },
        enable: {
          type: 'boolean',
          description: 'true to enable, false to disable',
        },
      },
      required: ['entity_id', 'enable'],
    },
  },
  {
    name: 'ha_list_scenes',
    description: 'List all available scenes',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'ha_activate_scene',
    description: 'Activate a scene',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: {
          type: 'string',
          description: 'Scene entity ID (e.g., scene.movie_night)',
        },
      },
      required: ['entity_id'],
    },
  },
  {
    name: 'ha_run_script',
    description: 'Run a Home Assistant script with optional variables',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: {
          type: 'string',
          description: 'Script entity ID (e.g., script.welcome_home)',
        },
        variables: {
          type: 'object',
          description: 'Optional variables to pass to the script',
        },
      },
      required: ['entity_id'],
    },
  },

  // ==================== SYSTEM INFO TOOLS (5) ====================
  {
    name: 'ha_get_system_info',
    description: 'Get Home Assistant system information: version, location, units, components',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'ha_list_areas',
    description: 'List all areas/rooms configured in Home Assistant',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'ha_list_devices',
    description: 'List all registered devices with manufacturer and model info',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'ha_get_logbook',
    description: 'Get logbook entries showing what happened in Home Assistant',
    inputSchema: {
      type: 'object',
      properties: {
        start_time: {
          type: 'string',
          description: 'Start time in ISO format or relative (e.g., "24h ago")',
        },
        end_time: {
          type: 'string',
          description: 'Optional: End time',
        },
        entity_id: {
          type: 'string',
          description: 'Optional: Filter by entity ID',
        },
      },
      required: ['start_time'],
    },
  },
  {
    name: 'ha_check_connectivity',
    description: 'Check Home Assistant API connectivity and get basic info',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },

  // ==================== ANALYTICS TOOLS (5) ====================
  {
    name: 'ha_compare_entities',
    description: 'Compare statistics between multiple entities over a time period',
    inputSchema: {
      type: 'object',
      properties: {
        entity_ids: {
          type: 'array',
          items: { type: 'string' },
          description: 'Array of entity IDs to compare',
        },
        start_time: {
          type: 'string',
          description: 'Start time in ISO format or relative',
        },
        end_time: {
          type: 'string',
          description: 'Optional: End time',
        },
      },
      required: ['entity_ids', 'start_time'],
    },
  },
  {
    name: 'ha_get_energy_summary',
    description: 'Get energy consumption summary for energy monitoring entities',
    inputSchema: {
      type: 'object',
      properties: {
        start_time: {
          type: 'string',
          description: 'Start time (e.g., "24h ago", "7d ago", "30d ago")',
        },
        end_time: {
          type: 'string',
          description: 'Optional: End time',
        },
      },
      required: ['start_time'],
    },
  },
  {
    name: 'ha_detect_anomalies',
    description: 'Detect anomalies in sensor data (values outside normal range)',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: {
          type: 'string',
          description: 'Sensor entity ID to analyze',
        },
        hours: {
          type: 'number',
          description: 'Hours to analyze (default: 24)',
        },
        threshold: {
          type: 'number',
          description: 'Standard deviation threshold for anomaly detection (default: 2)',
        },
      },
      required: ['entity_id'],
    },
  },
  {
    name: 'ha_get_daily_report',
    description: 'Generate a daily report with key metrics from all domains',
    inputSchema: {
      type: 'object',
      properties: {
        date: {
          type: 'string',
          description: 'Date for report in YYYY-MM-DD format (default: today)',
        },
      },
    },
  },
  {
    name: 'ha_calculate_costs',
    description: 'Calculate estimated energy costs based on consumption and rate',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: {
          type: 'string',
          description: 'Energy sensor entity ID (kWh)',
        },
        start_time: {
          type: 'string',
          description: 'Start time',
        },
        end_time: {
          type: 'string',
          description: 'Optional: End time',
        },
        rate: {
          type: 'number',
          description: 'Energy rate per kWh (e.g., 0.25 for $0.25/kWh)',
        },
        currency: {
          type: 'string',
          description: 'Currency symbol (default: EUR)',
        },
      },
      required: ['entity_id', 'start_time', 'rate'],
    },
  },

  // ==================== NOTIFICATION TOOLS (2) ====================
  {
    name: 'ha_send_notification',
    description: 'Send a notification via Home Assistant notification services',
    inputSchema: {
      type: 'object',
      properties: {
        service: {
          type: 'string',
          description: 'Notification service name (e.g., mobile_app_phone, persistent_notification)',
        },
        message: {
          type: 'string',
          description: 'Notification message',
        },
        title: {
          type: 'string',
          description: 'Optional: Notification title',
        },
        data: {
          type: 'object',
          description: 'Optional: Additional data (e.g., {image: "url", priority: "high"})',
        },
      },
      required: ['service', 'message'],
    },
  },
  {
    name: 'ha_list_notification_services',
    description: 'List all available notification services',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },

  // ==================== MEDIA PLAYER TOOLS (4) ====================
  {
    name: 'ha_media_control',
    description: 'Control media player: play, pause, stop, next track, previous track',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: {
          type: 'string',
          description: 'Media player entity ID',
        },
        action: {
          type: 'string',
          enum: ['play', 'pause', 'stop', 'next', 'previous'],
          description: 'Action to perform',
        },
      },
      required: ['entity_id', 'action'],
    },
  },
  {
    name: 'ha_set_volume',
    description: 'Set media player volume',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: {
          type: 'string',
          description: 'Media player entity ID',
        },
        volume: {
          type: 'number',
          description: 'Volume level (0-100)',
        },
      },
      required: ['entity_id', 'volume'],
    },
  },
  {
    name: 'ha_media_status',
    description: 'Get detailed status of a media player (now playing, volume, source, etc.)',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: {
          type: 'string',
          description: 'Media player entity ID',
        },
      },
      required: ['entity_id'],
    },
  },
  {
    name: 'ha_play_media',
    description: 'Play specific media on a media player',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: {
          type: 'string',
          description: 'Media player entity ID',
        },
        media_type: {
          type: 'string',
          description: 'Media type (music, video, image, url, playlist, channel)',
        },
        media_id: {
          type: 'string',
          description: 'Media ID or URL to play',
        },
      },
      required: ['entity_id', 'media_type', 'media_id'],
    },
  },
];

// ==================== HELPER FUNCTIONS ====================

function parseRelativeTime(timeString: string): string {
  const now = new Date();
  const match = timeString.match(/^(\d+)([hdwm])\s*ago$/i);

  if (!match) {
    return timeString; // Assume ISO format
  }

  const value = parseInt(match[1]);
  const unit = match[2].toLowerCase();

  switch (unit) {
    case 'h':
      now.setHours(now.getHours() - value);
      break;
    case 'd':
      now.setDate(now.getDate() - value);
      break;
    case 'w':
      now.setDate(now.getDate() - value * 7);
      break;
    case 'm':
      now.setMonth(now.getMonth() - value);
      break;
  }

  return now.toISOString();
}

function formatEntityState(state: any): string {
  const lines = [
    `Entity: ${state.entity_id}`,
    `State: ${state.state}`,
    `Last Updated: ${state.last_updated}`,
  ];

  if (state.attributes.friendly_name) {
    lines.splice(1, 0, `Name: ${state.attributes.friendly_name}`);
  }

  if (state.attributes.unit_of_measurement) {
    lines[lines.length - 2] += ` ${state.attributes.unit_of_measurement}`;
  }

  const importantAttrs = ['device_class', 'area_id', 'battery_level', 'temperature', 'humidity'];
  importantAttrs.forEach(attr => {
    if (state.attributes[attr] !== undefined) {
      lines.push(`${attr}: ${state.attributes[attr]}`);
    }
  });

  return lines.join('\n');
}

function calculateStats(values: number[]): { mean: number; min: number; max: number; std: number } {
  if (values.length === 0) return { mean: 0, min: 0, max: 0, std: 0 };

  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
  const std = Math.sqrt(variance);

  return { mean, min, max, std };
}

// ==================== INITIALIZE SERVER ====================

const server = new Server(
  {
    name: 'homeassistant-mcp',
    version: '2.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Handle list tools request
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools };
});

// Handle tool execution
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      // ==================== READ TOOLS ====================
      case 'ha_get_state': {
        const { entity_id } = args as { entity_id: string };
        const state = await haClient.getState(entity_id);
        return {
          content: [
            { type: 'text', text: formatEntityState(state) },
            { type: 'text', text: `\nFull Attributes:\n${JSON.stringify(state.attributes, null, 2)}` },
          ],
        };
      }

      case 'ha_list_entities': {
        const { domain } = args as { domain?: string };
        const states = domain
          ? await haClient.getStatesByDomain(domain)
          : await haClient.getAllStates();

        const summary = states.map(s => ({
          entity_id: s.entity_id,
          name: s.attributes.friendly_name || s.entity_id,
          state: s.state,
          unit: s.attributes.unit_of_measurement,
        }));

        return {
          content: [{
            type: 'text',
            text: `Found ${states.length} entities${domain ? ` in domain '${domain}'` : ''}:\n\n${summary
              .map(e => `- ${e.entity_id} (${e.name}): ${e.state}${e.unit ? ' ' + e.unit : ''}`)
              .join('\n')}`,
          }],
        };
      }

      case 'ha_search_entities': {
        const { pattern } = args as { pattern: string };
        const results = await haClient.searchEntities(pattern);
        return {
          content: [{
            type: 'text',
            text: `Found ${results.length} matching entities:\n\n${results
              .map(e => formatEntityState(e))
              .join('\n\n---\n\n')}`,
          }],
        };
      }

      case 'ha_get_statistics': {
        const { entity_ids, start_time, end_time, period = 'hour' } = args as {
          entity_ids: string[];
          start_time: string;
          end_time?: string;
          period?: string;
        };

        const startISO = parseRelativeTime(start_time);
        const endISO = end_time ? parseRelativeTime(end_time) : undefined;
        const statistics = await haClient.getStatistics(entity_ids, startISO, endISO, period);

        let output = `Statistics from ${startISO} to ${endISO || 'now'}\nPeriod: ${period}\n\n`;

        for (const [entityId, stats] of Object.entries(statistics)) {
          output += `\n=== ${entityId} ===\n`;
          (stats as any[]).forEach(stat => {
            output += `\nPeriod: ${stat.start} to ${stat.end}\n`;
            if (stat.mean !== undefined) output += `  Mean: ${stat.mean.toFixed(2)}\n`;
            if (stat.min !== undefined) output += `  Min: ${stat.min.toFixed(2)}\n`;
            if (stat.max !== undefined) output += `  Max: ${stat.max.toFixed(2)}\n`;
            if (stat.sum !== undefined) output += `  Sum: ${stat.sum.toFixed(2)}\n`;
          });
        }

        return {
          content: [
            { type: 'text', text: output },
            { type: 'text', text: `\nRaw Data:\n${JSON.stringify(statistics, null, 2)}` },
          ],
        };
      }

      case 'ha_get_history': {
        const { entity_ids, start_time, end_time } = args as {
          entity_ids: string[];
          start_time: string;
          end_time?: string;
        };

        const startISO = parseRelativeTime(start_time);
        const endISO = end_time ? parseRelativeTime(end_time) : undefined;
        const history = await haClient.getHistory(entity_ids, startISO, endISO);

        let output = `History from ${startISO} to ${endISO || 'now'}\n\n`;

        history.forEach((entityHistory, idx) => {
          if (entityHistory.length > 0) {
            output += `\n=== ${entity_ids[idx] || 'Entity ' + idx} ===\n`;
            output += `Total state changes: ${entityHistory.length}\n\n`;
            entityHistory.slice(0, 50).forEach(state => {
              output += `${state.last_changed}: ${state.state}\n`;
            });
            if (entityHistory.length > 50) {
              output += `\n... and ${entityHistory.length - 50} more state changes\n`;
            }
          }
        });

        return { content: [{ type: 'text', text: output }] };
      }

      case 'ha_get_sensor_summary': {
        const { entity_id, hours = 24 } = args as { entity_id: string; hours?: number };

        const currentState = await haClient.getState(entity_id);
        const startTime = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
        const statistics = await haClient.getStatistics([entity_id], startTime, undefined, 'hour');

        let output = `Sensor Summary: ${entity_id}\n`;
        output += `Name: ${currentState.attributes.friendly_name || entity_id}\n\n`;
        output += `Current State: ${currentState.state}`;
        if (currentState.attributes.unit_of_measurement) {
          output += ` ${currentState.attributes.unit_of_measurement}`;
        }
        output += `\nLast Updated: ${currentState.last_updated}\n\n`;

        const stats = statistics[entity_id];
        if (stats && stats.length > 0) {
          const allMeans = stats.filter((s: any) => s.mean !== undefined).map((s: any) => s.mean);
          const allMins = stats.filter((s: any) => s.min !== undefined).map((s: any) => s.min);
          const allMaxs = stats.filter((s: any) => s.max !== undefined).map((s: any) => s.max);

          output += `Statistics (last ${hours} hours):\n`;
          if (allMeans.length > 0) {
            const overallMean = allMeans.reduce((a: number, b: number) => a + b, 0) / allMeans.length;
            output += `  Average: ${overallMean.toFixed(2)}\n`;
          }
          if (allMins.length > 0) {
            output += `  Minimum: ${Math.min(...allMins).toFixed(2)}\n`;
          }
          if (allMaxs.length > 0) {
            output += `  Maximum: ${Math.max(...allMaxs).toFixed(2)}\n`;
          }

          if (allMeans.length >= 2) {
            const firstHalf = allMeans.slice(0, Math.floor(allMeans.length / 2));
            const secondHalf = allMeans.slice(Math.floor(allMeans.length / 2));
            const firstAvg = firstHalf.reduce((a: number, b: number) => a + b, 0) / firstHalf.length;
            const secondAvg = secondHalf.reduce((a: number, b: number) => a + b, 0) / secondHalf.length;
            const trend = secondAvg > firstAvg ? 'Increasing' : 'Decreasing';
            const change = ((secondAvg - firstAvg) / firstAvg * 100).toFixed(1);
            output += `  Trend: ${trend} (${change}%)\n`;
          }
        }

        return {
          content: [
            { type: 'text', text: output },
            { type: 'text', text: `\nDetailed Attributes:\n${JSON.stringify(currentState.attributes, null, 2)}` },
          ],
        };
      }

      // ==================== DEVICE CONTROL TOOLS ====================
      case 'ha_call_service': {
        const { domain, service, data = {} } = args as {
          domain: string;
          service: string;
          data?: Record<string, any>;
        };

        const result = await haClient.callService(domain, service, data);
        return {
          content: [{
            type: 'text',
            text: `Service ${domain}.${service} called successfully.\n\nAffected entities:\n${result.map(s => `- ${s.entity_id}: ${s.state}`).join('\n')}`,
          }],
        };
      }

      case 'ha_turn_on': {
        const { entity_id } = args as { entity_id: string };
        const result = await haClient.turnOn(entity_id);
        return {
          content: [{
            type: 'text',
            text: `Turned ON: ${entity_id}\nNew state: ${result[0]?.state || 'on'}`,
          }],
        };
      }

      case 'ha_turn_off': {
        const { entity_id } = args as { entity_id: string };
        const result = await haClient.turnOff(entity_id);
        return {
          content: [{
            type: 'text',
            text: `Turned OFF: ${entity_id}\nNew state: ${result[0]?.state || 'off'}`,
          }],
        };
      }

      case 'ha_toggle': {
        const { entity_id } = args as { entity_id: string };
        const result = await haClient.toggle(entity_id);
        return {
          content: [{
            type: 'text',
            text: `Toggled: ${entity_id}\nNew state: ${result[0]?.state || 'toggled'}`,
          }],
        };
      }

      case 'ha_set_light': {
        const { entity_id, ...options } = args as {
          entity_id: string;
          brightness_pct?: number;
          color_name?: string;
          rgb_color?: [number, number, number];
          color_temp?: number;
          kelvin?: number;
          transition?: number;
          effect?: string;
        };

        const result = await haClient.setLight(entity_id, options);
        const state = result[0];

        let output = `Light ${entity_id} updated:\n`;
        output += `- State: ${state?.state || 'on'}\n`;
        if (state?.attributes.brightness) {
          output += `- Brightness: ${Math.round(state.attributes.brightness / 255 * 100)}%\n`;
        }
        if (state?.attributes.color_temp) {
          output += `- Color Temp: ${state.attributes.color_temp} mireds\n`;
        }
        if (state?.attributes.rgb_color) {
          output += `- RGB: ${state.attributes.rgb_color.join(', ')}\n`;
        }

        return { content: [{ type: 'text', text: output }] };
      }

      case 'ha_set_climate': {
        const { entity_id, ...options } = args as {
          entity_id: string;
          temperature?: number;
          target_temp_high?: number;
          target_temp_low?: number;
          hvac_mode?: string;
          preset_mode?: string;
          fan_mode?: string;
        };

        const result = await haClient.setClimate(entity_id, options);
        const state = result[0];

        let output = `Climate ${entity_id} updated:\n`;
        output += `- HVAC Mode: ${state?.state || 'unknown'}\n`;
        if (state?.attributes.temperature) {
          output += `- Temperature: ${state.attributes.temperature}${state.attributes.unit_of_measurement || ''}\n`;
        }
        if (state?.attributes.current_temperature) {
          output += `- Current: ${state.attributes.current_temperature}${state.attributes.unit_of_measurement || ''}\n`;
        }
        if (state?.attributes.preset_mode) {
          output += `- Preset: ${state.attributes.preset_mode}\n`;
        }

        return { content: [{ type: 'text', text: output }] };
      }

      case 'ha_set_cover': {
        const { entity_id, action, position } = args as {
          entity_id: string;
          action: 'open' | 'close' | 'stop' | 'set_position';
          position?: number;
        };

        const result = await haClient.setCover(entity_id, action, position);
        const state = result[0];

        return {
          content: [{
            type: 'text',
            text: `Cover ${entity_id} ${action}ed.\nState: ${state?.state || action}\nPosition: ${state?.attributes.current_position ?? 'N/A'}%`,
          }],
        };
      }

      case 'ha_lock_unlock': {
        const { entity_id, action } = args as {
          entity_id: string;
          action: 'lock' | 'unlock';
        };

        const result = await haClient.setLock(entity_id, action);
        return {
          content: [{
            type: 'text',
            text: `Lock ${entity_id} ${action}ed.\nState: ${result[0]?.state || action}ed`,
          }],
        };
      }

      // ==================== AUTOMATION & SCENE TOOLS ====================
      case 'ha_list_automations': {
        const automations = await haClient.getAutomations();

        let output = `Found ${automations.length} automations:\n\n`;
        automations.forEach(a => {
          const icon = a.state === 'on' ? '[ON]' : '[OFF]';
          const lastTriggered = a.attributes.last_triggered
            ? `Last: ${new Date(a.attributes.last_triggered).toLocaleString()}`
            : 'Never triggered';
          output += `${icon} ${a.attributes.friendly_name || a.entity_id}\n`;
          output += `    ID: ${a.entity_id}\n`;
          output += `    ${lastTriggered}\n\n`;
        });

        return { content: [{ type: 'text', text: output }] };
      }

      case 'ha_trigger_automation': {
        const { entity_id } = args as { entity_id: string };
        await haClient.triggerAutomation(entity_id);
        return {
          content: [{
            type: 'text',
            text: `Automation triggered: ${entity_id}`,
          }],
        };
      }

      case 'ha_toggle_automation': {
        const { entity_id, enable } = args as { entity_id: string; enable: boolean };
        await haClient.toggleAutomation(entity_id, enable);
        return {
          content: [{
            type: 'text',
            text: `Automation ${entity_id} ${enable ? 'enabled' : 'disabled'}`,
          }],
        };
      }

      case 'ha_list_scenes': {
        const scenes = await haClient.getScenes();

        let output = `Found ${scenes.length} scenes:\n\n`;
        scenes.forEach(s => {
          output += `- ${s.attributes.friendly_name || s.entity_id}\n`;
          output += `  ID: ${s.entity_id}\n`;
        });

        return { content: [{ type: 'text', text: output }] };
      }

      case 'ha_activate_scene': {
        const { entity_id } = args as { entity_id: string };
        await haClient.activateScene(entity_id);
        return {
          content: [{
            type: 'text',
            text: `Scene activated: ${entity_id}`,
          }],
        };
      }

      case 'ha_run_script': {
        const { entity_id, variables } = args as { entity_id: string; variables?: Record<string, any> };
        await haClient.runScript(entity_id, variables);
        return {
          content: [{
            type: 'text',
            text: `Script executed: ${entity_id}${variables ? `\nVariables: ${JSON.stringify(variables)}` : ''}`,
          }],
        };
      }

      // ==================== SYSTEM INFO TOOLS ====================
      case 'ha_get_system_info': {
        const config = await haClient.getConfig();

        let output = `Home Assistant System Info\n`;
        output += `==========================\n\n`;
        output += `Version: ${config.version}\n`;
        output += `Location: ${config.location_name}\n`;
        output += `Timezone: ${config.time_zone}\n`;
        output += `Latitude: ${config.latitude}\n`;
        output += `Longitude: ${config.longitude}\n`;
        output += `Elevation: ${config.elevation}m\n`;
        output += `Unit System: ${config.unit_system?.temperature || 'metric'}\n`;
        output += `Currency: ${config.currency}\n`;
        output += `\nComponents: ${config.components?.length || 0} loaded\n`;

        return {
          content: [
            { type: 'text', text: output },
            { type: 'text', text: `\nFull Config:\n${JSON.stringify(config, null, 2)}` },
          ],
        };
      }

      case 'ha_list_areas': {
        const areas = await haClient.getAreas();

        let output = `Found ${areas.length} areas:\n\n`;
        areas.forEach(a => {
          output += `- ${a.name}\n`;
          output += `  ID: ${a.area_id}\n`;
        });

        return { content: [{ type: 'text', text: output }] };
      }

      case 'ha_list_devices': {
        const devices = await haClient.getDevices();

        let output = `Found ${devices.length} devices:\n\n`;
        devices.forEach(d => {
          output += `- ${d.name}\n`;
          if (d.manufacturer) output += `  Manufacturer: ${d.manufacturer}\n`;
          if (d.model) output += `  Model: ${d.model}\n`;
          if (d.area_id) output += `  Area: ${d.area_id}\n`;
          output += `\n`;
        });

        return { content: [{ type: 'text', text: output }] };
      }

      case 'ha_get_logbook': {
        const { start_time, end_time, entity_id } = args as {
          start_time: string;
          end_time?: string;
          entity_id?: string;
        };

        const startISO = parseRelativeTime(start_time);
        const endISO = end_time ? parseRelativeTime(end_time) : undefined;
        const entries = await haClient.getLogbook(startISO, endISO, entity_id);

        let output = `Logbook entries from ${startISO}${entity_id ? ` for ${entity_id}` : ''}:\n\n`;

        entries.slice(0, 100).forEach(e => {
          output += `[${new Date(e.when).toLocaleString()}] ${e.name}: ${e.message || e.state}\n`;
        });

        if (entries.length > 100) {
          output += `\n... and ${entries.length - 100} more entries\n`;
        }

        return { content: [{ type: 'text', text: output }] };
      }

      case 'ha_check_connectivity': {
        const startTime = Date.now();
        const apiCheck = await haClient.checkApi();
        const latency = Date.now() - startTime;
        const config = await haClient.getConfig();

        let output = `Home Assistant Connectivity Check\n`;
        output += `=================================\n\n`;
        output += `Status: Connected\n`;
        output += `API Response: ${apiCheck.message}\n`;
        output += `Latency: ${latency}ms\n`;
        output += `URL: ${HA_URL}\n`;
        output += `Version: ${config.version}\n`;

        return { content: [{ type: 'text', text: output }] };
      }

      // ==================== ANALYTICS TOOLS ====================
      case 'ha_compare_entities': {
        const { entity_ids, start_time, end_time } = args as {
          entity_ids: string[];
          start_time: string;
          end_time?: string;
        };

        const startISO = parseRelativeTime(start_time);
        const endISO = end_time ? parseRelativeTime(end_time) : undefined;
        const statistics = await haClient.getStatistics(entity_ids, startISO, endISO, 'hour');

        let output = `Entity Comparison: ${startISO} to ${endISO || 'now'}\n`;
        output += `${'='.repeat(50)}\n\n`;

        const summaries: any[] = [];

        for (const [entityId, stats] of Object.entries(statistics)) {
          const allMeans = (stats as any[]).filter(s => s.mean !== undefined).map(s => s.mean);
          if (allMeans.length > 0) {
            const calculated = calculateStats(allMeans);
            summaries.push({
              entity: entityId,
              ...calculated,
            });
          }
        }

        summaries.forEach(s => {
          output += `${s.entity}:\n`;
          output += `  Mean: ${s.mean.toFixed(2)}\n`;
          output += `  Min: ${s.min.toFixed(2)}\n`;
          output += `  Max: ${s.max.toFixed(2)}\n`;
          output += `  Std Dev: ${s.std.toFixed(2)}\n\n`;
        });

        return { content: [{ type: 'text', text: output }] };
      }

      case 'ha_get_energy_summary': {
        const { start_time, end_time } = args as { start_time: string; end_time?: string };

        const startISO = parseRelativeTime(start_time);
        const endISO = end_time ? parseRelativeTime(end_time) : undefined;

        // Find energy sensors
        const allStates = await haClient.getAllStates();
        const energySensors = allStates.filter(s =>
          s.attributes.device_class === 'energy' ||
          s.attributes.unit_of_measurement === 'kWh' ||
          s.entity_id.includes('energy')
        );

        let output = `Energy Summary: ${startISO} to ${endISO || 'now'}\n`;
        output += `${'='.repeat(50)}\n\n`;

        if (energySensors.length === 0) {
          output += `No energy sensors found.\n`;
        } else {
          output += `Found ${energySensors.length} energy sensors:\n\n`;

          for (const sensor of energySensors.slice(0, 10)) {
            output += `${sensor.attributes.friendly_name || sensor.entity_id}:\n`;
            output += `  Current: ${sensor.state} ${sensor.attributes.unit_of_measurement || 'kWh'}\n`;
            output += `  Entity: ${sensor.entity_id}\n\n`;
          }
        }

        return { content: [{ type: 'text', text: output }] };
      }

      case 'ha_detect_anomalies': {
        const { entity_id, hours = 24, threshold = 2 } = args as {
          entity_id: string;
          hours?: number;
          threshold?: number;
        };

        const startTime = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
        const history = await haClient.getHistory([entity_id], startTime);

        let output = `Anomaly Detection: ${entity_id}\n`;
        output += `Period: Last ${hours} hours\n`;
        output += `Threshold: ${threshold} standard deviations\n`;
        output += `${'='.repeat(50)}\n\n`;

        if (!history[0] || history[0].length === 0) {
          output += `No data available for analysis.\n`;
        } else {
          const values = history[0]
            .map(s => parseFloat(s.state))
            .filter(v => !isNaN(v));

          if (values.length < 3) {
            output += `Insufficient numeric data for analysis.\n`;
          } else {
            const stats = calculateStats(values);
            const anomalies: { time: string; value: number; deviation: number }[] = [];

            history[0].forEach(s => {
              const val = parseFloat(s.state);
              if (!isNaN(val)) {
                const deviation = Math.abs(val - stats.mean) / stats.std;
                if (deviation > threshold) {
                  anomalies.push({
                    time: s.last_changed,
                    value: val,
                    deviation,
                  });
                }
              }
            });

            output += `Statistics:\n`;
            output += `  Mean: ${stats.mean.toFixed(2)}\n`;
            output += `  Std Dev: ${stats.std.toFixed(2)}\n`;
            output += `  Range: ${stats.min.toFixed(2)} - ${stats.max.toFixed(2)}\n\n`;

            output += `Anomalies found: ${anomalies.length}\n\n`;

            anomalies.slice(0, 20).forEach(a => {
              output += `[${new Date(a.time).toLocaleString()}] ${a.value.toFixed(2)} (${a.deviation.toFixed(1)} std)\n`;
            });
          }
        }

        return { content: [{ type: 'text', text: output }] };
      }

      case 'ha_get_daily_report': {
        const { date } = args as { date?: string };

        const reportDate = date || new Date().toISOString().split('T')[0];
        const startTime = `${reportDate}T00:00:00`;
        const endTime = `${reportDate}T23:59:59`;

        const allStates = await haClient.getAllStates();

        let output = `Daily Report: ${reportDate}\n`;
        output += `${'='.repeat(50)}\n\n`;

        // Count by domain
        const domains: Record<string, number> = {};
        allStates.forEach(s => {
          const domain = s.entity_id.split('.')[0];
          domains[domain] = (domains[domain] || 0) + 1;
        });

        output += `Entity Summary:\n`;
        output += `  Total entities: ${allStates.length}\n`;
        output += `  Domains: ${Object.keys(domains).length}\n\n`;

        // Key metrics
        output += `Key Domains:\n`;
        const sortedDomains = Object.entries(domains).sort((a, b) => b[1] - a[1]);
        sortedDomains.slice(0, 10).forEach(([domain, count]) => {
          output += `  - ${domain}: ${count} entities\n`;
        });

        // Unavailable entities
        const unavailable = allStates.filter(s => s.state === 'unavailable' || s.state === 'unknown');
        if (unavailable.length > 0) {
          output += `\nUnavailable entities: ${unavailable.length}\n`;
          unavailable.slice(0, 5).forEach(s => {
            output += `  - ${s.entity_id}\n`;
          });
        }

        // Low battery
        const lowBattery = allStates.filter(s => {
          const battery = s.attributes.battery_level || s.attributes.battery;
          return battery !== undefined && battery < 20;
        });
        if (lowBattery.length > 0) {
          output += `\nLow Battery (< 20%):\n`;
          lowBattery.forEach(s => {
            const battery = s.attributes.battery_level || s.attributes.battery;
            output += `  - ${s.attributes.friendly_name || s.entity_id}: ${battery}%\n`;
          });
        }

        return { content: [{ type: 'text', text: output }] };
      }

      case 'ha_calculate_costs': {
        const { entity_id, start_time, end_time, rate, currency = 'EUR' } = args as {
          entity_id: string;
          start_time: string;
          end_time?: string;
          rate: number;
          currency?: string;
        };

        const startISO = parseRelativeTime(start_time);
        const endISO = end_time ? parseRelativeTime(end_time) : undefined;

        const statistics = await haClient.getStatistics([entity_id], startISO, endISO, 'day');

        let output = `Energy Cost Calculation\n`;
        output += `${'='.repeat(50)}\n\n`;
        output += `Entity: ${entity_id}\n`;
        output += `Period: ${startISO} to ${endISO || 'now'}\n`;
        output += `Rate: ${rate} ${currency}/kWh\n\n`;

        const stats = statistics[entity_id];
        if (!stats || stats.length === 0) {
          output += `No consumption data available.\n`;
        } else {
          let totalConsumption = 0;

          output += `Daily Consumption:\n`;
          (stats as any[]).forEach(s => {
            const consumption = s.sum || s.change || 0;
            totalConsumption += consumption;
            const dayCost = consumption * rate;
            output += `  ${s.start?.split('T')[0]}: ${consumption.toFixed(2)} kWh = ${dayCost.toFixed(2)} ${currency}\n`;
          });

          const totalCost = totalConsumption * rate;
          output += `\nTotal Consumption: ${totalConsumption.toFixed(2)} kWh\n`;
          output += `Total Cost: ${totalCost.toFixed(2)} ${currency}\n`;
        }

        return { content: [{ type: 'text', text: output }] };
      }

      // ==================== NOTIFICATION TOOLS ====================
      case 'ha_send_notification': {
        const { service, message, title, data } = args as {
          service: string;
          message: string;
          title?: string;
          data?: Record<string, any>;
        };

        await haClient.sendNotification(service, message, title, data);
        return {
          content: [{
            type: 'text',
            text: `Notification sent via ${service}:\nTitle: ${title || '(none)'}\nMessage: ${message}`,
          }],
        };
      }

      case 'ha_list_notification_services': {
        const services = await haClient.getNotificationServices();

        let output = `Available Notification Services:\n\n`;
        services.forEach(s => {
          output += `- notify.${s}\n`;
        });

        return { content: [{ type: 'text', text: output }] };
      }

      // ==================== MEDIA PLAYER TOOLS ====================
      case 'ha_media_control': {
        const { entity_id, action } = args as {
          entity_id: string;
          action: 'play' | 'pause' | 'stop' | 'next' | 'previous';
        };

        await haClient.mediaControl(entity_id, action);
        return {
          content: [{
            type: 'text',
            text: `Media player ${entity_id}: ${action}`,
          }],
        };
      }

      case 'ha_set_volume': {
        const { entity_id, volume } = args as { entity_id: string; volume: number };

        await haClient.setVolume(entity_id, volume);
        return {
          content: [{
            type: 'text',
            text: `Volume set to ${volume}% on ${entity_id}`,
          }],
        };
      }

      case 'ha_media_status': {
        const { entity_id } = args as { entity_id: string };

        const state = await haClient.getState(entity_id);

        let output = `Media Player: ${state.attributes.friendly_name || entity_id}\n`;
        output += `${'='.repeat(40)}\n\n`;
        output += `State: ${state.state}\n`;

        if (state.attributes.media_title) {
          output += `Now Playing: ${state.attributes.media_title}\n`;
        }
        if (state.attributes.media_artist) {
          output += `Artist: ${state.attributes.media_artist}\n`;
        }
        if (state.attributes.media_album_name) {
          output += `Album: ${state.attributes.media_album_name}\n`;
        }
        if (state.attributes.volume_level !== undefined) {
          output += `Volume: ${Math.round(state.attributes.volume_level * 100)}%\n`;
        }
        if (state.attributes.is_volume_muted !== undefined) {
          output += `Muted: ${state.attributes.is_volume_muted ? 'Yes' : 'No'}\n`;
        }
        if (state.attributes.source) {
          output += `Source: ${state.attributes.source}\n`;
        }
        if (state.attributes.source_list) {
          output += `Available Sources: ${state.attributes.source_list.join(', ')}\n`;
        }

        return { content: [{ type: 'text', text: output }] };
      }

      case 'ha_play_media': {
        const { entity_id, media_type, media_id } = args as {
          entity_id: string;
          media_type: string;
          media_id: string;
        };

        await haClient.playMedia(entity_id, media_type, media_id);
        return {
          content: [{
            type: 'text',
            text: `Playing ${media_type} on ${entity_id}:\n${media_id}`,
          }],
        };
      }

      default:
        return {
          content: [{ type: 'text', text: `Unknown tool: ${name}` }],
          isError: true,
        };
    }
  } catch (error) {
    return {
      content: [{
        type: 'text',
        text: `Error executing ${name}: ${error instanceof Error ? error.message : String(error)}`,
      }],
      isError: true,
    };
  }
});

// Start server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Home Assistant MCP Server v2.0.0 running on stdio');
  console.error(`Connected to: ${HA_URL}`);
  console.error(`Tools available: ${tools.length}`);
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
