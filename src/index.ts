#!/usr/bin/env node
/**
 * Home Assistant MCP Server - Ultimate Edition
 * Version 3.0.0 - ~100 Tools for complete Home Assistant management
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { HomeAssistantClient } from './ha-client.js';

const HA_URL = process.env.HA_URL || 'http://homeassistant.local:8123';
const HA_TOKEN = process.env.HA_TOKEN;

if (!HA_TOKEN) {
  console.error('Error: HA_TOKEN environment variable is required');
  process.exit(1);
}

const haClient = new HomeAssistantClient({ url: HA_URL, token: HA_TOKEN });

// ==================== TOOL DEFINITIONS ====================

const tools = [
  // ==================== READ TOOLS (6) ====================
  {
    name: 'ha_get_state',
    description: 'Get the current state and attributes of a specific Home Assistant entity',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: { type: 'string', description: 'Entity ID (e.g., sensor.temperature, light.living_room)' },
      },
      required: ['entity_id'],
    },
  },
  {
    name: 'ha_list_entities',
    description: 'List all entities or filter by domain (sensor, switch, light, climate, cover, lock, media_player, automation, scene, script, input_boolean, input_number, etc.)',
    inputSchema: {
      type: 'object',
      properties: {
        domain: { type: 'string', description: 'Optional: Filter by domain' },
      },
    },
  },
  {
    name: 'ha_search_entities',
    description: 'Search entities by name pattern or entity_id using regex',
    inputSchema: {
      type: 'object',
      properties: {
        pattern: { type: 'string', description: 'Search pattern (regex)' },
      },
      required: ['pattern'],
    },
  },
  {
    name: 'ha_get_statistics',
    description: 'Get historical statistics (mean, min, max, sum) for sensor entities',
    inputSchema: {
      type: 'object',
      properties: {
        entity_ids: { type: 'array', items: { type: 'string' }, description: 'Array of entity IDs' },
        start_time: { type: 'string', description: 'Start time (ISO or "24h ago", "7d ago")' },
        end_time: { type: 'string', description: 'Optional: End time' },
        period: { type: 'string', enum: ['hour', 'day', 'week', 'month'], description: 'Aggregation period' },
      },
      required: ['entity_ids', 'start_time'],
    },
  },
  {
    name: 'ha_get_history',
    description: 'Get raw state history for entities',
    inputSchema: {
      type: 'object',
      properties: {
        entity_ids: { type: 'array', items: { type: 'string' }, description: 'Array of entity IDs' },
        start_time: { type: 'string', description: 'Start time' },
        end_time: { type: 'string', description: 'Optional: End time' },
      },
      required: ['entity_ids', 'start_time'],
    },
  },
  {
    name: 'ha_get_sensor_summary',
    description: 'Get comprehensive sensor summary with current state, statistics, and trends',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: { type: 'string', description: 'Sensor entity ID' },
        hours: { type: 'number', description: 'Hours to look back (default: 24)' },
      },
      required: ['entity_id'],
    },
  },

  // ==================== DEVICE CONTROL (8) ====================
  {
    name: 'ha_call_service',
    description: 'Call any Home Assistant service',
    inputSchema: {
      type: 'object',
      properties: {
        domain: { type: 'string', description: 'Service domain' },
        service: { type: 'string', description: 'Service name' },
        data: { type: 'object', description: 'Service data' },
      },
      required: ['domain', 'service'],
    },
  },
  {
    name: 'ha_turn_on',
    description: 'Turn on a device',
    inputSchema: {
      type: 'object',
      properties: { entity_id: { type: 'string', description: 'Entity ID' } },
      required: ['entity_id'],
    },
  },
  {
    name: 'ha_turn_off',
    description: 'Turn off a device',
    inputSchema: {
      type: 'object',
      properties: { entity_id: { type: 'string', description: 'Entity ID' } },
      required: ['entity_id'],
    },
  },
  {
    name: 'ha_toggle',
    description: 'Toggle device state',
    inputSchema: {
      type: 'object',
      properties: { entity_id: { type: 'string', description: 'Entity ID' } },
      required: ['entity_id'],
    },
  },
  {
    name: 'ha_set_light',
    description: 'Control light: brightness, color, temperature, effects',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: { type: 'string', description: 'Light entity ID' },
        brightness_pct: { type: 'number', description: 'Brightness 0-100%' },
        color_name: { type: 'string', description: 'Color name' },
        rgb_color: { type: 'array', items: { type: 'number' }, description: 'RGB [R,G,B]' },
        color_temp: { type: 'number', description: 'Color temp in mireds' },
        kelvin: { type: 'number', description: 'Color temp in Kelvin' },
        transition: { type: 'number', description: 'Transition seconds' },
        effect: { type: 'string', description: 'Effect name' },
      },
      required: ['entity_id'],
    },
  },
  {
    name: 'ha_set_climate',
    description: 'Control thermostat/HVAC',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: { type: 'string', description: 'Climate entity ID' },
        temperature: { type: 'number', description: 'Target temperature' },
        hvac_mode: { type: 'string', enum: ['off', 'heat', 'cool', 'heat_cool', 'auto', 'dry', 'fan_only'] },
        preset_mode: { type: 'string', description: 'Preset mode' },
        fan_mode: { type: 'string', description: 'Fan mode' },
      },
      required: ['entity_id'],
    },
  },
  {
    name: 'ha_set_cover',
    description: 'Control covers/blinds',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: { type: 'string', description: 'Cover entity ID' },
        action: { type: 'string', enum: ['open', 'close', 'stop', 'set_position'] },
        position: { type: 'number', description: 'Position 0-100%' },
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
        entity_id: { type: 'string', description: 'Lock entity ID' },
        action: { type: 'string', enum: ['lock', 'unlock'] },
      },
      required: ['entity_id', 'action'],
    },
  },

  // ==================== AUTOMATIONS (10) ====================
  {
    name: 'ha_list_automations',
    description: 'List all automations with status',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'ha_trigger_automation',
    description: 'Trigger an automation',
    inputSchema: {
      type: 'object',
      properties: { entity_id: { type: 'string', description: 'Automation entity ID' } },
      required: ['entity_id'],
    },
  },
  {
    name: 'ha_toggle_automation',
    description: 'Enable or disable automation',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: { type: 'string', description: 'Automation entity ID' },
        enable: { type: 'boolean', description: 'true=enable, false=disable' },
      },
      required: ['entity_id', 'enable'],
    },
  },
  {
    name: 'ha_create_automation',
    description: 'Create a new automation',
    inputSchema: {
      type: 'object',
      properties: {
        alias: { type: 'string', description: 'Automation name' },
        description: { type: 'string', description: 'Description' },
        trigger: { type: 'array', description: 'Trigger configuration' },
        condition: { type: 'array', description: 'Optional conditions' },
        action: { type: 'array', description: 'Actions to perform' },
        mode: { type: 'string', enum: ['single', 'restart', 'queued', 'parallel'], description: 'Execution mode' },
      },
      required: ['alias', 'trigger', 'action'],
    },
  },
  {
    name: 'ha_update_automation',
    description: 'Update existing automation',
    inputSchema: {
      type: 'object',
      properties: {
        automation_id: { type: 'string', description: 'Automation ID (without automation. prefix)' },
        alias: { type: 'string', description: 'New name' },
        description: { type: 'string', description: 'New description' },
        trigger: { type: 'array', description: 'New triggers' },
        condition: { type: 'array', description: 'New conditions' },
        action: { type: 'array', description: 'New actions' },
      },
      required: ['automation_id'],
    },
  },
  {
    name: 'ha_delete_automation',
    description: 'Delete an automation',
    inputSchema: {
      type: 'object',
      properties: { automation_id: { type: 'string', description: 'Automation ID' } },
      required: ['automation_id'],
    },
  },
  {
    name: 'ha_get_automation_config',
    description: 'Get automation YAML configuration',
    inputSchema: {
      type: 'object',
      properties: { automation_id: { type: 'string', description: 'Automation ID' } },
      required: ['automation_id'],
    },
  },
  {
    name: 'ha_get_automation_trace',
    description: 'Get automation execution trace for debugging',
    inputSchema: {
      type: 'object',
      properties: { automation_id: { type: 'string', description: 'Automation ID' } },
      required: ['automation_id'],
    },
  },
  {
    name: 'ha_reload_automations',
    description: 'Reload all automations from configuration',
    inputSchema: { type: 'object', properties: {} },
  },

  // ==================== SCENES & SCRIPTS (6) ====================
  {
    name: 'ha_list_scenes',
    description: 'List all scenes',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'ha_activate_scene',
    description: 'Activate a scene',
    inputSchema: {
      type: 'object',
      properties: { entity_id: { type: 'string', description: 'Scene entity ID' } },
      required: ['entity_id'],
    },
  },
  {
    name: 'ha_create_scene',
    description: 'Create a scene from current entity states',
    inputSchema: {
      type: 'object',
      properties: {
        scene_id: { type: 'string', description: 'Scene ID (without scene. prefix)' },
        name: { type: 'string', description: 'Scene name' },
        entity_ids: { type: 'array', items: { type: 'string' }, description: 'Entities to snapshot' },
      },
      required: ['scene_id', 'name', 'entity_ids'],
    },
  },
  {
    name: 'ha_list_scripts',
    description: 'List all scripts',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'ha_run_script',
    description: 'Run a script with variables',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: { type: 'string', description: 'Script entity ID' },
        variables: { type: 'object', description: 'Variables to pass' },
      },
      required: ['entity_id'],
    },
  },
  {
    name: 'ha_reload_scripts',
    description: 'Reload all scripts',
    inputSchema: { type: 'object', properties: {} },
  },

  // ==================== CONFIGURATION (8) ====================
  {
    name: 'ha_get_system_info',
    description: 'Get Home Assistant system info',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'ha_check_config',
    description: 'Validate configuration',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'ha_restart_ha',
    description: 'Restart Home Assistant (use with caution)',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'ha_reload_config',
    description: 'Reload specific configuration domain',
    inputSchema: {
      type: 'object',
      properties: {
        domain: { type: 'string', enum: ['all', 'core', 'automations', 'scripts', 'scenes', 'groups', 'input_boolean', 'input_number', 'input_text', 'input_select', 'input_datetime', 'timer', 'counter'], description: 'Domain to reload' },
      },
      required: ['domain'],
    },
  },
  {
    name: 'ha_list_integrations',
    description: 'List configured integrations',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'ha_reload_integration',
    description: 'Reload a specific integration',
    inputSchema: {
      type: 'object',
      properties: { entry_id: { type: 'string', description: 'Config entry ID' } },
      required: ['entry_id'],
    },
  },
  {
    name: 'ha_get_error_log',
    description: 'Get Home Assistant error log',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'ha_check_connectivity',
    description: 'Check Home Assistant connectivity',
    inputSchema: { type: 'object', properties: {} },
  },

  // ==================== INPUT HELPERS (12) ====================
  {
    name: 'ha_set_input_boolean',
    description: 'Set input_boolean value',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: { type: 'string', description: 'Input boolean entity ID' },
        value: { type: 'boolean', description: 'true or false' },
      },
      required: ['entity_id', 'value'],
    },
  },
  {
    name: 'ha_set_input_number',
    description: 'Set input_number value',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: { type: 'string', description: 'Input number entity ID' },
        value: { type: 'number', description: 'Numeric value' },
      },
      required: ['entity_id', 'value'],
    },
  },
  {
    name: 'ha_set_input_text',
    description: 'Set input_text value',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: { type: 'string', description: 'Input text entity ID' },
        value: { type: 'string', description: 'Text value' },
      },
      required: ['entity_id', 'value'],
    },
  },
  {
    name: 'ha_set_input_select',
    description: 'Set input_select option',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: { type: 'string', description: 'Input select entity ID' },
        option: { type: 'string', description: 'Option to select' },
      },
      required: ['entity_id', 'option'],
    },
  },
  {
    name: 'ha_set_input_datetime',
    description: 'Set input_datetime value',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: { type: 'string', description: 'Input datetime entity ID' },
        datetime: { type: 'string', description: 'Full datetime (YYYY-MM-DD HH:MM:SS)' },
        date: { type: 'string', description: 'Date only (YYYY-MM-DD)' },
        time: { type: 'string', description: 'Time only (HH:MM:SS)' },
      },
      required: ['entity_id'],
    },
  },
  {
    name: 'ha_press_input_button',
    description: 'Press an input_button',
    inputSchema: {
      type: 'object',
      properties: { entity_id: { type: 'string', description: 'Input button entity ID' } },
      required: ['entity_id'],
    },
  },
  {
    name: 'ha_counter_control',
    description: 'Control a counter helper',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: { type: 'string', description: 'Counter entity ID' },
        action: { type: 'string', enum: ['increment', 'decrement', 'reset', 'set'], description: 'Action' },
        value: { type: 'number', description: 'Value for set action' },
      },
      required: ['entity_id', 'action'],
    },
  },
  {
    name: 'ha_timer_control',
    description: 'Control a timer helper',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: { type: 'string', description: 'Timer entity ID' },
        action: { type: 'string', enum: ['start', 'pause', 'cancel', 'finish', 'change'], description: 'Action' },
        duration: { type: 'string', description: 'Duration for start/change (HH:MM:SS)' },
      },
      required: ['entity_id', 'action'],
    },
  },

  // ==================== AREAS & DEVICES (5) ====================
  {
    name: 'ha_list_areas',
    description: 'List all areas/rooms',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'ha_list_devices',
    description: 'List all devices',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'ha_get_logbook',
    description: 'Get logbook entries',
    inputSchema: {
      type: 'object',
      properties: {
        start_time: { type: 'string', description: 'Start time' },
        end_time: { type: 'string', description: 'End time' },
        entity_id: { type: 'string', description: 'Filter by entity' },
      },
      required: ['start_time'],
    },
  },

  // ==================== ENTITY MANAGEMENT (4) ====================
  {
    name: 'ha_rename_entity',
    description: 'Rename an entity',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: { type: 'string', description: 'Entity ID' },
        name: { type: 'string', description: 'New friendly name' },
      },
      required: ['entity_id', 'name'],
    },
  },
  {
    name: 'ha_set_entity_icon',
    description: 'Set entity icon',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: { type: 'string', description: 'Entity ID' },
        icon: { type: 'string', description: 'Icon (mdi:icon-name)' },
      },
      required: ['entity_id', 'icon'],
    },
  },
  {
    name: 'ha_disable_entity',
    description: 'Disable or enable an entity',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: { type: 'string', description: 'Entity ID' },
        disabled: { type: 'boolean', description: 'true=disable, false=enable' },
      },
      required: ['entity_id', 'disabled'],
    },
  },
  {
    name: 'ha_assign_entity_area',
    description: 'Assign entity to an area',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: { type: 'string', description: 'Entity ID' },
        area_id: { type: 'string', description: 'Area ID (null to remove)' },
      },
      required: ['entity_id'],
    },
  },

  // ==================== TEMPLATE & EVENTS (4) ====================
  {
    name: 'ha_render_template',
    description: 'Evaluate a Jinja2 template',
    inputSchema: {
      type: 'object',
      properties: {
        template: { type: 'string', description: 'Jinja2 template string' },
      },
      required: ['template'],
    },
  },
  {
    name: 'ha_fire_event',
    description: 'Fire a custom event',
    inputSchema: {
      type: 'object',
      properties: {
        event_type: { type: 'string', description: 'Event type name' },
        event_data: { type: 'object', description: 'Event data' },
      },
      required: ['event_type'],
    },
  },
  {
    name: 'ha_list_events',
    description: 'List available event types',
    inputSchema: { type: 'object', properties: {} },
  },

  // ==================== BACKUP (4) ====================
  {
    name: 'ha_list_backups',
    description: 'List available backups (requires Supervisor)',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'ha_create_backup',
    description: 'Create a new backup',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Backup name' },
        partial: { type: 'boolean', description: 'Partial backup' },
        folders: { type: 'array', items: { type: 'string' }, description: 'Folders to include' },
        addons: { type: 'array', items: { type: 'string' }, description: 'Addons to include' },
      },
    },
  },
  {
    name: 'ha_delete_backup',
    description: 'Delete a backup',
    inputSchema: {
      type: 'object',
      properties: { slug: { type: 'string', description: 'Backup slug' } },
      required: ['slug'],
    },
  },
  {
    name: 'ha_restore_backup',
    description: 'Restore a backup (use with extreme caution)',
    inputSchema: {
      type: 'object',
      properties: { slug: { type: 'string', description: 'Backup slug' } },
      required: ['slug'],
    },
  },

  // ==================== CAMERA & TTS (5) ====================
  {
    name: 'ha_camera_snapshot',
    description: 'Get camera snapshot URL',
    inputSchema: {
      type: 'object',
      properties: { entity_id: { type: 'string', description: 'Camera entity ID' } },
      required: ['entity_id'],
    },
  },
  {
    name: 'ha_camera_stream',
    description: 'Get camera stream URL',
    inputSchema: {
      type: 'object',
      properties: { entity_id: { type: 'string', description: 'Camera entity ID' } },
      required: ['entity_id'],
    },
  },
  {
    name: 'ha_save_camera_snapshot',
    description: 'Save camera snapshot to file',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: { type: 'string', description: 'Camera entity ID' },
        filename: { type: 'string', description: 'Filename to save' },
      },
      required: ['entity_id', 'filename'],
    },
  },
  {
    name: 'ha_tts_speak',
    description: 'Text-to-speech on media player',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: { type: 'string', description: 'Media player entity ID' },
        message: { type: 'string', description: 'Message to speak' },
        language: { type: 'string', description: 'Language code (e.g., en, it)' },
      },
      required: ['entity_id', 'message'],
    },
  },

  // ==================== CALENDAR & TODO (8) ====================
  {
    name: 'ha_list_calendars',
    description: 'List all calendars',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'ha_get_calendar_events',
    description: 'Get calendar events',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: { type: 'string', description: 'Calendar entity ID' },
        start: { type: 'string', description: 'Start datetime' },
        end: { type: 'string', description: 'End datetime' },
      },
      required: ['entity_id', 'start', 'end'],
    },
  },
  {
    name: 'ha_create_calendar_event',
    description: 'Create a calendar event',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: { type: 'string', description: 'Calendar entity ID' },
        summary: { type: 'string', description: 'Event title' },
        start_datetime: { type: 'string', description: 'Start (YYYY-MM-DD HH:MM:SS)' },
        end_datetime: { type: 'string', description: 'End (YYYY-MM-DD HH:MM:SS)' },
        description: { type: 'string', description: 'Description' },
        location: { type: 'string', description: 'Location' },
      },
      required: ['entity_id', 'summary', 'start_datetime', 'end_datetime'],
    },
  },
  {
    name: 'ha_list_todo_lists',
    description: 'List all todo lists',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'ha_get_todo_items',
    description: 'Get items from a todo list',
    inputSchema: {
      type: 'object',
      properties: { entity_id: { type: 'string', description: 'Todo list entity ID' } },
      required: ['entity_id'],
    },
  },
  {
    name: 'ha_add_todo_item',
    description: 'Add item to todo list',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: { type: 'string', description: 'Todo list entity ID' },
        summary: { type: 'string', description: 'Item text' },
        due: { type: 'string', description: 'Due date (YYYY-MM-DD)' },
        description: { type: 'string', description: 'Description' },
      },
      required: ['entity_id', 'summary'],
    },
  },
  {
    name: 'ha_complete_todo_item',
    description: 'Mark todo item as complete',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: { type: 'string', description: 'Todo list entity ID' },
        item_uid: { type: 'string', description: 'Item UID' },
      },
      required: ['entity_id', 'item_uid'],
    },
  },
  {
    name: 'ha_remove_todo_item',
    description: 'Remove item from todo list',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: { type: 'string', description: 'Todo list entity ID' },
        item_uid: { type: 'string', description: 'Item UID' },
      },
      required: ['entity_id', 'item_uid'],
    },
  },

  // ==================== SHOPPING LIST (4) ====================
  {
    name: 'ha_get_shopping_list',
    description: 'Get shopping list items',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'ha_add_shopping_item',
    description: 'Add item to shopping list',
    inputSchema: {
      type: 'object',
      properties: { name: { type: 'string', description: 'Item name' } },
      required: ['name'],
    },
  },
  {
    name: 'ha_complete_shopping_item',
    description: 'Mark shopping item as complete',
    inputSchema: {
      type: 'object',
      properties: {
        item_id: { type: 'string', description: 'Item ID' },
        complete: { type: 'boolean', description: 'Complete status' },
      },
      required: ['item_id', 'complete'],
    },
  },
  {
    name: 'ha_clear_shopping_list',
    description: 'Clear completed shopping items',
    inputSchema: { type: 'object', properties: {} },
  },

  // ==================== PERSON & ZONE (5) ====================
  {
    name: 'ha_list_persons',
    description: 'List all persons',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'ha_list_zones',
    description: 'List all zones',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'ha_list_device_trackers',
    description: 'List all device trackers',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'ha_is_person_in_zone',
    description: 'Check if person/device is in a zone',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: { type: 'string', description: 'Person or device_tracker entity ID' },
        zone_entity_id: { type: 'string', description: 'Zone entity ID' },
      },
      required: ['entity_id', 'zone_entity_id'],
    },
  },

  // ==================== SUPERVISOR & ADDONS (8) ====================
  {
    name: 'ha_get_supervisor_info',
    description: 'Get Supervisor info (HAOS only)',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'ha_list_addons',
    description: 'List installed add-ons',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'ha_get_addon_info',
    description: 'Get add-on info',
    inputSchema: {
      type: 'object',
      properties: { slug: { type: 'string', description: 'Add-on slug' } },
      required: ['slug'],
    },
  },
  {
    name: 'ha_start_addon',
    description: 'Start an add-on',
    inputSchema: {
      type: 'object',
      properties: { slug: { type: 'string', description: 'Add-on slug' } },
      required: ['slug'],
    },
  },
  {
    name: 'ha_stop_addon',
    description: 'Stop an add-on',
    inputSchema: {
      type: 'object',
      properties: { slug: { type: 'string', description: 'Add-on slug' } },
      required: ['slug'],
    },
  },
  {
    name: 'ha_restart_addon',
    description: 'Restart an add-on',
    inputSchema: {
      type: 'object',
      properties: { slug: { type: 'string', description: 'Add-on slug' } },
      required: ['slug'],
    },
  },
  {
    name: 'ha_get_addon_logs',
    description: 'Get add-on logs',
    inputSchema: {
      type: 'object',
      properties: { slug: { type: 'string', description: 'Add-on slug' } },
      required: ['slug'],
    },
  },

  // ==================== UPDATES (4) ====================
  {
    name: 'ha_list_updates',
    description: 'List available updates',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'ha_install_update',
    description: 'Install an update',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: { type: 'string', description: 'Update entity ID' },
        backup: { type: 'boolean', description: 'Create backup before update' },
      },
      required: ['entity_id'],
    },
  },
  {
    name: 'ha_skip_update',
    description: 'Skip an update version',
    inputSchema: {
      type: 'object',
      properties: { entity_id: { type: 'string', description: 'Update entity ID' } },
      required: ['entity_id'],
    },
  },

  // ==================== NOTIFICATIONS (4) ====================
  {
    name: 'ha_send_notification',
    description: 'Send a notification',
    inputSchema: {
      type: 'object',
      properties: {
        service: { type: 'string', description: 'Notification service' },
        message: { type: 'string', description: 'Message' },
        title: { type: 'string', description: 'Title' },
        data: { type: 'object', description: 'Extra data' },
      },
      required: ['service', 'message'],
    },
  },
  {
    name: 'ha_list_notification_services',
    description: 'List notification services',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'ha_create_persistent_notification',
    description: 'Create persistent notification in HA UI',
    inputSchema: {
      type: 'object',
      properties: {
        message: { type: 'string', description: 'Message' },
        title: { type: 'string', description: 'Title' },
        notification_id: { type: 'string', description: 'Notification ID' },
      },
      required: ['message'],
    },
  },
  {
    name: 'ha_dismiss_persistent_notification',
    description: 'Dismiss a persistent notification',
    inputSchema: {
      type: 'object',
      properties: { notification_id: { type: 'string', description: 'Notification ID' } },
      required: ['notification_id'],
    },
  },

  // ==================== MEDIA PLAYER (4) ====================
  {
    name: 'ha_media_control',
    description: 'Control media player',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: { type: 'string', description: 'Media player entity ID' },
        action: { type: 'string', enum: ['play', 'pause', 'stop', 'next', 'previous'] },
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
        entity_id: { type: 'string', description: 'Media player entity ID' },
        volume: { type: 'number', description: 'Volume 0-100' },
      },
      required: ['entity_id', 'volume'],
    },
  },
  {
    name: 'ha_media_status',
    description: 'Get media player status',
    inputSchema: {
      type: 'object',
      properties: { entity_id: { type: 'string', description: 'Media player entity ID' } },
      required: ['entity_id'],
    },
  },
  {
    name: 'ha_play_media',
    description: 'Play specific media',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: { type: 'string', description: 'Media player entity ID' },
        media_type: { type: 'string', description: 'Media type' },
        media_id: { type: 'string', description: 'Media ID or URL' },
      },
      required: ['entity_id', 'media_type', 'media_id'],
    },
  },

  // ==================== CONVERSATION (2) ====================
  {
    name: 'ha_conversation',
    description: 'Send text command to Home Assistant conversation/voice assistant',
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string', description: 'Command text' },
        language: { type: 'string', description: 'Language code' },
      },
      required: ['text'],
    },
  },

  // ==================== DASHBOARD (3) ====================
  {
    name: 'ha_list_dashboards',
    description: 'List Lovelace dashboards',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'ha_get_dashboard_config',
    description: 'Get dashboard configuration',
    inputSchema: {
      type: 'object',
      properties: { url_path: { type: 'string', description: 'Dashboard URL path (optional for default)' } },
    },
  },

  // ==================== ANALYTICS (5) ====================
  {
    name: 'ha_compare_entities',
    description: 'Compare statistics between entities',
    inputSchema: {
      type: 'object',
      properties: {
        entity_ids: { type: 'array', items: { type: 'string' }, description: 'Entities to compare' },
        start_time: { type: 'string', description: 'Start time' },
        end_time: { type: 'string', description: 'End time' },
      },
      required: ['entity_ids', 'start_time'],
    },
  },
  {
    name: 'ha_get_energy_summary',
    description: 'Get energy consumption summary',
    inputSchema: {
      type: 'object',
      properties: {
        start_time: { type: 'string', description: 'Start time' },
        end_time: { type: 'string', description: 'End time' },
      },
      required: ['start_time'],
    },
  },
  {
    name: 'ha_detect_anomalies',
    description: 'Detect anomalies in sensor data',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: { type: 'string', description: 'Sensor entity ID' },
        hours: { type: 'number', description: 'Hours to analyze' },
        threshold: { type: 'number', description: 'Std deviation threshold' },
      },
      required: ['entity_id'],
    },
  },
  {
    name: 'ha_get_daily_report',
    description: 'Generate daily report',
    inputSchema: {
      type: 'object',
      properties: { date: { type: 'string', description: 'Date (YYYY-MM-DD)' } },
    },
  },
  {
    name: 'ha_calculate_costs',
    description: 'Calculate energy costs',
    inputSchema: {
      type: 'object',
      properties: {
        entity_id: { type: 'string', description: 'Energy sensor entity ID' },
        start_time: { type: 'string', description: 'Start time' },
        end_time: { type: 'string', description: 'End time' },
        rate: { type: 'number', description: 'Price per kWh' },
        currency: { type: 'string', description: 'Currency (default: EUR)' },
      },
      required: ['entity_id', 'start_time', 'rate'],
    },
  },

  // ==================== GROUPS (3) ====================
  {
    name: 'ha_create_group',
    description: 'Create or update a group',
    inputSchema: {
      type: 'object',
      properties: {
        group_id: { type: 'string', description: 'Group ID (without group. prefix)' },
        name: { type: 'string', description: 'Group name' },
        entity_ids: { type: 'array', items: { type: 'string' }, description: 'Entities in group' },
      },
      required: ['group_id', 'entity_ids'],
    },
  },
  {
    name: 'ha_remove_group',
    description: 'Remove a group',
    inputSchema: {
      type: 'object',
      properties: { group_id: { type: 'string', description: 'Group ID' } },
      required: ['group_id'],
    },
  },
];

// ==================== HELPER FUNCTIONS ====================

function parseRelativeTime(timeString: string): string {
  const now = new Date();
  const match = timeString.match(/^(\d+)([hdwm])\s*ago$/i);
  if (!match) return timeString;
  const value = parseInt(match[1]);
  const unit = match[2].toLowerCase();
  switch (unit) {
    case 'h': now.setHours(now.getHours() - value); break;
    case 'd': now.setDate(now.getDate() - value); break;
    case 'w': now.setDate(now.getDate() - value * 7); break;
    case 'm': now.setMonth(now.getMonth() - value); break;
  }
  return now.toISOString();
}

function formatEntityState(state: any): string {
  const lines = [`Entity: ${state.entity_id}`, `State: ${state.state}`, `Last Updated: ${state.last_updated}`];
  if (state.attributes.friendly_name) lines.splice(1, 0, `Name: ${state.attributes.friendly_name}`);
  if (state.attributes.unit_of_measurement) lines[lines.length - 2] += ` ${state.attributes.unit_of_measurement}`;
  return lines.join('\n');
}

function calculateStats(values: number[]): { mean: number; min: number; max: number; std: number } {
  if (values.length === 0) return { mean: 0, min: 0, max: 0, std: 0 };
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
  return { mean, min, max, std: Math.sqrt(variance) };
}

// ==================== SERVER ====================

const server = new Server(
  { name: 'homeassistant-mcp', version: '3.0.0' },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools }));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      // ==================== READ ====================
      case 'ha_get_state': {
        const state = await haClient.getState((args as any).entity_id);
        return { content: [{ type: 'text', text: formatEntityState(state) + `\n\nAttributes:\n${JSON.stringify(state.attributes, null, 2)}` }] };
      }
      case 'ha_list_entities': {
        const states = (args as any).domain ? await haClient.getStatesByDomain((args as any).domain) : await haClient.getAllStates();
        const summary = states.map(s => `- ${s.entity_id} (${s.attributes.friendly_name || s.entity_id}): ${s.state}${s.attributes.unit_of_measurement ? ' ' + s.attributes.unit_of_measurement : ''}`).join('\n');
        return { content: [{ type: 'text', text: `Found ${states.length} entities:\n\n${summary}` }] };
      }
      case 'ha_search_entities': {
        const results = await haClient.searchEntities((args as any).pattern);
        return { content: [{ type: 'text', text: `Found ${results.length} matching entities:\n\n${results.map(e => formatEntityState(e)).join('\n\n---\n\n')}` }] };
      }
      case 'ha_get_statistics': {
        const { entity_ids, start_time, end_time, period = 'hour' } = args as any;
        const stats = await haClient.getStatistics(entity_ids, parseRelativeTime(start_time), end_time ? parseRelativeTime(end_time) : undefined, period);
        let output = `Statistics:\n`;
        for (const [id, data] of Object.entries(stats)) {
          output += `\n=== ${id} ===\n`;
          (data as any[]).slice(0, 10).forEach(s => {
            output += `${s.start}: mean=${s.mean?.toFixed(2)}, min=${s.min?.toFixed(2)}, max=${s.max?.toFixed(2)}\n`;
          });
        }
        return { content: [{ type: 'text', text: output }] };
      }
      case 'ha_get_history': {
        const { entity_ids, start_time, end_time } = args as any;
        const history = await haClient.getHistory(entity_ids, parseRelativeTime(start_time), end_time ? parseRelativeTime(end_time) : undefined);
        let output = `History:\n`;
        history.forEach((h, i) => {
          output += `\n=== ${entity_ids[i]} (${h.length} changes) ===\n`;
          h.slice(0, 20).forEach(s => { output += `${s.last_changed}: ${s.state}\n`; });
        });
        return { content: [{ type: 'text', text: output }] };
      }
      case 'ha_get_sensor_summary': {
        const { entity_id, hours = 24 } = args as any;
        const state = await haClient.getState(entity_id);
        const startTime = new Date(Date.now() - hours * 3600000).toISOString();
        const stats = await haClient.getStatistics([entity_id], startTime, undefined, 'hour');
        let output = `Sensor Summary: ${entity_id}\nName: ${state.attributes.friendly_name || entity_id}\nCurrent: ${state.state} ${state.attributes.unit_of_measurement || ''}\n`;
        const data = stats[entity_id];
        if (data?.length > 0) {
          const means = data.filter((s: any) => s.mean !== undefined).map((s: any) => s.mean);
          if (means.length > 0) {
            const calc = calculateStats(means);
            output += `\nStats (${hours}h): Avg=${calc.mean.toFixed(2)}, Min=${calc.min.toFixed(2)}, Max=${calc.max.toFixed(2)}`;
          }
        }
        return { content: [{ type: 'text', text: output }] };
      }

      // ==================== DEVICE CONTROL ====================
      case 'ha_call_service': {
        const { domain, service, data = {} } = args as any;
        const result = await haClient.callService(domain, service, data);
        return { content: [{ type: 'text', text: `Service ${domain}.${service} called. Affected: ${result.length} entities` }] };
      }
      case 'ha_turn_on': {
        await haClient.turnOn((args as any).entity_id);
        return { content: [{ type: 'text', text: `Turned ON: ${(args as any).entity_id}` }] };
      }
      case 'ha_turn_off': {
        await haClient.turnOff((args as any).entity_id);
        return { content: [{ type: 'text', text: `Turned OFF: ${(args as any).entity_id}` }] };
      }
      case 'ha_toggle': {
        await haClient.toggle((args as any).entity_id);
        return { content: [{ type: 'text', text: `Toggled: ${(args as any).entity_id}` }] };
      }
      case 'ha_set_light': {
        const { entity_id, ...options } = args as any;
        await haClient.setLight(entity_id, options);
        return { content: [{ type: 'text', text: `Light ${entity_id} updated` }] };
      }
      case 'ha_set_climate': {
        const { entity_id, ...options } = args as any;
        await haClient.setClimate(entity_id, options);
        return { content: [{ type: 'text', text: `Climate ${entity_id} updated` }] };
      }
      case 'ha_set_cover': {
        const { entity_id, action, position } = args as any;
        await haClient.setCover(entity_id, action, position);
        return { content: [{ type: 'text', text: `Cover ${entity_id} ${action}` }] };
      }
      case 'ha_lock_unlock': {
        const { entity_id, action } = args as any;
        await haClient.setLock(entity_id, action);
        return { content: [{ type: 'text', text: `Lock ${entity_id} ${action}ed` }] };
      }

      // ==================== AUTOMATIONS ====================
      case 'ha_list_automations': {
        const automations = await haClient.getAutomations();
        const list = automations.map(a => `[${a.state === 'on' ? 'ON' : 'OFF'}] ${a.attributes.friendly_name || a.entity_id} (${a.entity_id})`).join('\n');
        return { content: [{ type: 'text', text: `Found ${automations.length} automations:\n\n${list}` }] };
      }
      case 'ha_trigger_automation': {
        await haClient.triggerAutomation((args as any).entity_id);
        return { content: [{ type: 'text', text: `Automation triggered: ${(args as any).entity_id}` }] };
      }
      case 'ha_toggle_automation': {
        await haClient.toggleAutomation((args as any).entity_id, (args as any).enable);
        return { content: [{ type: 'text', text: `Automation ${(args as any).entity_id} ${(args as any).enable ? 'enabled' : 'disabled'}` }] };
      }
      case 'ha_create_automation': {
        const { alias, description, trigger, condition, action, mode } = args as any;
        const result = await haClient.createAutomation({ alias, description, trigger, condition, action, mode });
        return { content: [{ type: 'text', text: `Automation "${alias}" created. ID: ${result?.id || 'generated'}` }] };
      }
      case 'ha_update_automation': {
        const { automation_id, ...config } = args as any;
        await haClient.updateAutomation(automation_id, config as any);
        return { content: [{ type: 'text', text: `Automation ${automation_id} updated` }] };
      }
      case 'ha_delete_automation': {
        await haClient.deleteAutomation((args as any).automation_id);
        return { content: [{ type: 'text', text: `Automation ${(args as any).automation_id} deleted` }] };
      }
      case 'ha_get_automation_config': {
        const config = await haClient.getAutomationConfig((args as any).automation_id);
        return { content: [{ type: 'text', text: `Automation config:\n${JSON.stringify(config, null, 2)}` }] };
      }
      case 'ha_get_automation_trace': {
        const traces = await haClient.getAutomationTrace((args as any).automation_id);
        return { content: [{ type: 'text', text: `Automation traces (${traces.length}):\n${JSON.stringify(traces.slice(0, 5), null, 2)}` }] };
      }
      case 'ha_reload_automations': {
        await haClient.reloadAutomations();
        return { content: [{ type: 'text', text: 'Automations reloaded' }] };
      }

      // ==================== SCENES & SCRIPTS ====================
      case 'ha_list_scenes': {
        const scenes = await haClient.getScenes();
        return { content: [{ type: 'text', text: `Found ${scenes.length} scenes:\n\n${scenes.map(s => `- ${s.attributes.friendly_name || s.entity_id}`).join('\n')}` }] };
      }
      case 'ha_activate_scene': {
        await haClient.activateScene((args as any).entity_id);
        return { content: [{ type: 'text', text: `Scene activated: ${(args as any).entity_id}` }] };
      }
      case 'ha_create_scene': {
        const { scene_id, name, entity_ids } = args as any;
        await haClient.createScene(scene_id, name, entity_ids);
        return { content: [{ type: 'text', text: `Scene "${name}" created from current states` }] };
      }
      case 'ha_list_scripts': {
        const scripts = await haClient.getScripts();
        return { content: [{ type: 'text', text: `Found ${scripts.length} scripts:\n\n${scripts.map(s => `- ${s.entity_id} (${s.state})`).join('\n')}` }] };
      }
      case 'ha_run_script': {
        await haClient.runScript((args as any).entity_id, (args as any).variables);
        return { content: [{ type: 'text', text: `Script executed: ${(args as any).entity_id}` }] };
      }
      case 'ha_reload_scripts': {
        await haClient.reloadScripts();
        return { content: [{ type: 'text', text: 'Scripts reloaded' }] };
      }

      // ==================== CONFIGURATION ====================
      case 'ha_get_system_info': {
        const config = await haClient.getConfig();
        return { content: [{ type: 'text', text: `Home Assistant v${config.version}\nLocation: ${config.location_name}\nTimezone: ${config.time_zone}\nComponents: ${config.components?.length || 0}` }] };
      }
      case 'ha_check_config': {
        const result = await haClient.checkConfig();
        return { content: [{ type: 'text', text: `Config check: ${result.result}\n${result.errors || 'No errors'}` }] };
      }
      case 'ha_restart_ha': {
        await haClient.restartHA();
        return { content: [{ type: 'text', text: 'Home Assistant restart initiated' }] };
      }
      case 'ha_reload_config': {
        const domain = (args as any).domain;
        if (domain === 'all') await haClient.reloadAll();
        else if (domain === 'core') await haClient.reloadCoreConfig();
        else if (domain === 'automations') await haClient.reloadAutomations();
        else if (domain === 'scripts') await haClient.reloadScripts();
        else if (domain === 'scenes') await haClient.reloadScenes();
        else if (domain === 'groups') await haClient.reloadGroups();
        else await haClient.callService(domain.replace('input_', 'input_'), 'reload', {});
        return { content: [{ type: 'text', text: `Reloaded: ${domain}` }] };
      }
      case 'ha_list_integrations': {
        const entries = await haClient.getConfigEntries();
        return { content: [{ type: 'text', text: `Found ${entries.length} integrations:\n\n${entries.map(e => `- ${e.title} (${e.domain}) [${e.state}]`).join('\n')}` }] };
      }
      case 'ha_reload_integration': {
        await haClient.reloadConfigEntry((args as any).entry_id);
        return { content: [{ type: 'text', text: `Integration reloaded` }] };
      }
      case 'ha_get_error_log': {
        const log = await haClient.getErrorLog();
        return { content: [{ type: 'text', text: `Error Log:\n${(log as string).slice(-5000)}` }] };
      }
      case 'ha_check_connectivity': {
        const start = Date.now();
        const api = await haClient.checkApi();
        const config = await haClient.getConfig();
        return { content: [{ type: 'text', text: `Connected to Home Assistant v${config.version}\nLatency: ${Date.now() - start}ms\nAPI: ${api.message}` }] };
      }

      // ==================== INPUT HELPERS ====================
      case 'ha_set_input_boolean': {
        await haClient.setInputBoolean((args as any).entity_id, (args as any).value);
        return { content: [{ type: 'text', text: `Input boolean set to ${(args as any).value}` }] };
      }
      case 'ha_set_input_number': {
        await haClient.setInputNumber((args as any).entity_id, (args as any).value);
        return { content: [{ type: 'text', text: `Input number set to ${(args as any).value}` }] };
      }
      case 'ha_set_input_text': {
        await haClient.setInputText((args as any).entity_id, (args as any).value);
        return { content: [{ type: 'text', text: `Input text set` }] };
      }
      case 'ha_set_input_select': {
        await haClient.setInputSelect((args as any).entity_id, (args as any).option);
        return { content: [{ type: 'text', text: `Input select set to "${(args as any).option}"` }] };
      }
      case 'ha_set_input_datetime': {
        const { entity_id, datetime, date, time } = args as any;
        await haClient.setInputDatetime(entity_id, datetime, date, time);
        return { content: [{ type: 'text', text: `Input datetime updated` }] };
      }
      case 'ha_press_input_button': {
        await haClient.setInputButton((args as any).entity_id);
        return { content: [{ type: 'text', text: `Button pressed: ${(args as any).entity_id}` }] };
      }
      case 'ha_counter_control': {
        const { entity_id, action, value } = args as any;
        if (action === 'increment') await haClient.incrementCounter(entity_id);
        else if (action === 'decrement') await haClient.decrementCounter(entity_id);
        else if (action === 'reset') await haClient.resetCounter(entity_id);
        else if (action === 'set') await haClient.setCounterValue(entity_id, value);
        return { content: [{ type: 'text', text: `Counter ${action}` }] };
      }
      case 'ha_timer_control': {
        const { entity_id, action, duration } = args as any;
        if (action === 'start') await haClient.startTimer(entity_id, duration);
        else if (action === 'pause') await haClient.pauseTimer(entity_id);
        else if (action === 'cancel') await haClient.cancelTimer(entity_id);
        else if (action === 'finish') await haClient.finishTimer(entity_id);
        else if (action === 'change') await haClient.changeTimer(entity_id, duration);
        return { content: [{ type: 'text', text: `Timer ${action}` }] };
      }

      // ==================== AREAS & DEVICES ====================
      case 'ha_list_areas': {
        const areas = await haClient.getAreas();
        return { content: [{ type: 'text', text: `Found ${areas.length} areas:\n\n${areas.map(a => `- ${a.name} (${a.area_id})`).join('\n')}` }] };
      }
      case 'ha_list_devices': {
        const devices = await haClient.getDevices();
        return { content: [{ type: 'text', text: `Found ${devices.length} devices:\n\n${devices.slice(0, 50).map(d => `- ${d.name}${d.manufacturer ? ` (${d.manufacturer})` : ''}`).join('\n')}` }] };
      }
      case 'ha_get_logbook': {
        const { start_time, end_time, entity_id } = args as any;
        const entries = await haClient.getLogbook(parseRelativeTime(start_time), end_time ? parseRelativeTime(end_time) : undefined, entity_id);
        return { content: [{ type: 'text', text: `Logbook (${entries.length} entries):\n\n${entries.slice(0, 50).map(e => `[${new Date(e.when).toLocaleString()}] ${e.name}: ${e.message || e.state}`).join('\n')}` }] };
      }

      // ==================== ENTITY MANAGEMENT ====================
      case 'ha_rename_entity': {
        await haClient.updateEntityRegistry((args as any).entity_id, { name: (args as any).name });
        return { content: [{ type: 'text', text: `Entity renamed to "${(args as any).name}"` }] };
      }
      case 'ha_set_entity_icon': {
        await haClient.updateEntityRegistry((args as any).entity_id, { icon: (args as any).icon });
        return { content: [{ type: 'text', text: `Entity icon set to ${(args as any).icon}` }] };
      }
      case 'ha_disable_entity': {
        await haClient.updateEntityRegistry((args as any).entity_id, { disabled_by: (args as any).disabled ? 'user' : null });
        return { content: [{ type: 'text', text: `Entity ${(args as any).disabled ? 'disabled' : 'enabled'}` }] };
      }
      case 'ha_assign_entity_area': {
        await haClient.updateEntityRegistry((args as any).entity_id, { area_id: (args as any).area_id || null });
        return { content: [{ type: 'text', text: `Entity assigned to area` }] };
      }

      // ==================== TEMPLATE & EVENTS ====================
      case 'ha_render_template': {
        const result = await haClient.renderTemplate((args as any).template);
        return { content: [{ type: 'text', text: `Template result:\n${result}` }] };
      }
      case 'ha_fire_event': {
        await haClient.fireEvent((args as any).event_type, (args as any).event_data);
        return { content: [{ type: 'text', text: `Event fired: ${(args as any).event_type}` }] };
      }
      case 'ha_list_events': {
        const events = await haClient.getEvents();
        return { content: [{ type: 'text', text: `Available events:\n\n${events.slice(0, 50).map((e: any) => `- ${e.event}`).join('\n')}` }] };
      }

      // ==================== BACKUP ====================
      case 'ha_list_backups': {
        const backups = await haClient.getBackups();
        if (backups.length === 0) return { content: [{ type: 'text', text: 'No backups found (or Supervisor not available)' }] };
        return { content: [{ type: 'text', text: `Found ${backups.length} backups:\n\n${backups.map(b => `- ${b.name} (${b.slug}) - ${b.date}`).join('\n')}` }] };
      }
      case 'ha_create_backup': {
        const { name, partial, folders, addons } = args as any;
        const result = partial ? await haClient.createPartialBackup(name, folders, addons) : await haClient.createBackup(name);
        return { content: [{ type: 'text', text: `Backup creation initiated: ${result?.slug || 'in progress'}` }] };
      }
      case 'ha_delete_backup': {
        await haClient.deleteBackup((args as any).slug);
        return { content: [{ type: 'text', text: `Backup deleted` }] };
      }
      case 'ha_restore_backup': {
        await haClient.restoreBackup((args as any).slug);
        return { content: [{ type: 'text', text: `Backup restore initiated (system will restart)` }] };
      }

      // ==================== CAMERA & TTS ====================
      case 'ha_camera_snapshot': {
        const url = await haClient.getCameraSnapshot((args as any).entity_id);
        return { content: [{ type: 'text', text: `Camera snapshot URL:\n${url}` }] };
      }
      case 'ha_camera_stream': {
        const url = await haClient.getCameraStreamUrl((args as any).entity_id);
        return { content: [{ type: 'text', text: `Camera stream URL:\n${url}` }] };
      }
      case 'ha_save_camera_snapshot': {
        await haClient.cameraSnapshot((args as any).entity_id, (args as any).filename);
        return { content: [{ type: 'text', text: `Snapshot saved to ${(args as any).filename}` }] };
      }
      case 'ha_tts_speak': {
        await haClient.ttsSpeak((args as any).entity_id, (args as any).message, (args as any).language);
        return { content: [{ type: 'text', text: `TTS message sent` }] };
      }

      // ==================== CALENDAR & TODO ====================
      case 'ha_list_calendars': {
        const calendars = await haClient.getCalendars();
        return { content: [{ type: 'text', text: `Found ${calendars.length} calendars:\n\n${calendars.map(c => `- ${c.attributes.friendly_name || c.entity_id}`).join('\n')}` }] };
      }
      case 'ha_get_calendar_events': {
        const events = await haClient.getCalendarEvents((args as any).entity_id, (args as any).start, (args as any).end);
        return { content: [{ type: 'text', text: `Found ${events.length} events:\n\n${events.map(e => `- ${e.summary} (${e.start} - ${e.end})`).join('\n')}` }] };
      }
      case 'ha_create_calendar_event': {
        const { entity_id, summary, start_datetime, end_datetime, description, location } = args as any;
        await haClient.createCalendarEvent(entity_id, summary, start_datetime, end_datetime, description, location);
        return { content: [{ type: 'text', text: `Calendar event "${summary}" created` }] };
      }
      case 'ha_list_todo_lists': {
        const lists = await haClient.getTodoLists();
        return { content: [{ type: 'text', text: `Found ${lists.length} todo lists:\n\n${lists.map(l => `- ${l.attributes.friendly_name || l.entity_id}`).join('\n')}` }] };
      }
      case 'ha_get_todo_items': {
        const state = await haClient.getState((args as any).entity_id);
        return { content: [{ type: 'text', text: `Todo list: ${state.attributes.friendly_name || (args as any).entity_id}\nItems: ${state.state}` }] };
      }
      case 'ha_add_todo_item': {
        await haClient.addTodoItem((args as any).entity_id, (args as any).summary, (args as any).due, (args as any).description);
        return { content: [{ type: 'text', text: `Todo item added: ${(args as any).summary}` }] };
      }
      case 'ha_complete_todo_item': {
        await haClient.updateTodoItem((args as any).entity_id, (args as any).item_uid, undefined, 'completed');
        return { content: [{ type: 'text', text: `Todo item completed` }] };
      }
      case 'ha_remove_todo_item': {
        await haClient.removeTodoItem((args as any).entity_id, (args as any).item_uid);
        return { content: [{ type: 'text', text: `Todo item removed` }] };
      }

      // ==================== SHOPPING LIST ====================
      case 'ha_get_shopping_list': {
        const items = await haClient.getShoppingListItems();
        return { content: [{ type: 'text', text: `Shopping list (${items.length} items):\n\n${items.map((i: any) => `${i.complete ? '[x]' : '[ ]'} ${i.name}`).join('\n')}` }] };
      }
      case 'ha_add_shopping_item': {
        await haClient.addShoppingListItem((args as any).name);
        return { content: [{ type: 'text', text: `Added to shopping list: ${(args as any).name}` }] };
      }
      case 'ha_complete_shopping_item': {
        await haClient.updateShoppingListItem((args as any).item_id, undefined, (args as any).complete);
        return { content: [{ type: 'text', text: `Shopping item updated` }] };
      }
      case 'ha_clear_shopping_list': {
        await haClient.clearCompletedShoppingItems();
        return { content: [{ type: 'text', text: `Completed items cleared` }] };
      }

      // ==================== PERSON & ZONE ====================
      case 'ha_list_persons': {
        const persons = await haClient.getPersons();
        return { content: [{ type: 'text', text: `Found ${persons.length} persons:\n\n${persons.map(p => `- ${p.attributes.friendly_name || p.entity_id}: ${p.state}`).join('\n')}` }] };
      }
      case 'ha_list_zones': {
        const zones = await haClient.getZones();
        return { content: [{ type: 'text', text: `Found ${zones.length} zones:\n\n${zones.map(z => `- ${z.attributes.friendly_name || z.entity_id}`).join('\n')}` }] };
      }
      case 'ha_list_device_trackers': {
        const trackers = await haClient.getDeviceTrackers();
        return { content: [{ type: 'text', text: `Found ${trackers.length} device trackers:\n\n${trackers.map(t => `- ${t.attributes.friendly_name || t.entity_id}: ${t.state}`).join('\n')}` }] };
      }
      case 'ha_is_person_in_zone': {
        const inZone = await haClient.isInZone((args as any).entity_id, (args as any).zone_entity_id);
        return { content: [{ type: 'text', text: `${(args as any).entity_id} is ${inZone ? 'IN' : 'NOT in'} ${(args as any).zone_entity_id}` }] };
      }

      // ==================== SUPERVISOR & ADDONS ====================
      case 'ha_get_supervisor_info': {
        const info = await haClient.getSupervisorInfo();
        if (!info) return { content: [{ type: 'text', text: 'Supervisor not available (not HAOS)' }] };
        return { content: [{ type: 'text', text: `Supervisor Info:\n${JSON.stringify(info, null, 2)}` }] };
      }
      case 'ha_list_addons': {
        const addons = await haClient.getAddons();
        if (addons.length === 0) return { content: [{ type: 'text', text: 'No add-ons found (or Supervisor not available)' }] };
        return { content: [{ type: 'text', text: `Found ${addons.length} add-ons:\n\n${addons.map(a => `- ${a.name} (${a.slug}) [${a.state}]`).join('\n')}` }] };
      }
      case 'ha_get_addon_info': {
        const info = await haClient.getAddonInfo((args as any).slug);
        return { content: [{ type: 'text', text: `Add-on Info:\n${JSON.stringify(info, null, 2)}` }] };
      }
      case 'ha_start_addon': {
        await haClient.startAddon((args as any).slug);
        return { content: [{ type: 'text', text: `Add-on ${(args as any).slug} started` }] };
      }
      case 'ha_stop_addon': {
        await haClient.stopAddon((args as any).slug);
        return { content: [{ type: 'text', text: `Add-on ${(args as any).slug} stopped` }] };
      }
      case 'ha_restart_addon': {
        await haClient.restartAddon((args as any).slug);
        return { content: [{ type: 'text', text: `Add-on ${(args as any).slug} restarted` }] };
      }
      case 'ha_get_addon_logs': {
        const logs = await haClient.getAddonLogs((args as any).slug);
        return { content: [{ type: 'text', text: `Add-on logs:\n${(logs as string).slice(-3000)}` }] };
      }

      // ==================== UPDATES ====================
      case 'ha_list_updates': {
        const updates = await haClient.getUpdates();
        const available = updates.filter(u => u.state === 'on');
        return { content: [{ type: 'text', text: `Updates available: ${available.length}\n\n${available.map(u => `- ${u.attributes.friendly_name || u.entity_id}: ${u.attributes.installed_version} -> ${u.attributes.latest_version}`).join('\n')}` }] };
      }
      case 'ha_install_update': {
        await haClient.installUpdate((args as any).entity_id, undefined, (args as any).backup);
        return { content: [{ type: 'text', text: `Update installation started` }] };
      }
      case 'ha_skip_update': {
        await haClient.skipUpdate((args as any).entity_id);
        return { content: [{ type: 'text', text: `Update skipped` }] };
      }

      // ==================== NOTIFICATIONS ====================
      case 'ha_send_notification': {
        await haClient.sendNotification((args as any).service, (args as any).message, (args as any).title, (args as any).data);
        return { content: [{ type: 'text', text: `Notification sent via ${(args as any).service}` }] };
      }
      case 'ha_list_notification_services': {
        const services = await haClient.getNotificationServices();
        return { content: [{ type: 'text', text: `Notification services:\n\n${services.map(s => `- notify.${s}`).join('\n')}` }] };
      }
      case 'ha_create_persistent_notification': {
        await haClient.createPersistentNotification((args as any).message, (args as any).title, (args as any).notification_id);
        return { content: [{ type: 'text', text: `Persistent notification created` }] };
      }
      case 'ha_dismiss_persistent_notification': {
        await haClient.dismissPersistentNotification((args as any).notification_id);
        return { content: [{ type: 'text', text: `Notification dismissed` }] };
      }

      // ==================== MEDIA PLAYER ====================
      case 'ha_media_control': {
        await haClient.mediaControl((args as any).entity_id, (args as any).action);
        return { content: [{ type: 'text', text: `Media player: ${(args as any).action}` }] };
      }
      case 'ha_set_volume': {
        await haClient.setVolume((args as any).entity_id, (args as any).volume);
        return { content: [{ type: 'text', text: `Volume set to ${(args as any).volume}%` }] };
      }
      case 'ha_media_status': {
        const state = await haClient.getState((args as any).entity_id);
        let output = `Media Player: ${state.attributes.friendly_name || (args as any).entity_id}\nState: ${state.state}`;
        if (state.attributes.media_title) output += `\nNow Playing: ${state.attributes.media_title}`;
        if (state.attributes.volume_level !== undefined) output += `\nVolume: ${Math.round(state.attributes.volume_level * 100)}%`;
        return { content: [{ type: 'text', text: output }] };
      }
      case 'ha_play_media': {
        await haClient.playMedia((args as any).entity_id, (args as any).media_type, (args as any).media_id);
        return { content: [{ type: 'text', text: `Playing media` }] };
      }

      // ==================== CONVERSATION ====================
      case 'ha_conversation': {
        const result = await haClient.processConversation((args as any).text, (args as any).language);
        return { content: [{ type: 'text', text: `Response: ${result?.response?.speech?.plain?.speech || JSON.stringify(result)}` }] };
      }

      // ==================== DASHBOARD ====================
      case 'ha_list_dashboards': {
        const dashboards = await haClient.getDashboards();
        return { content: [{ type: 'text', text: `Found ${dashboards.length} dashboards:\n\n${dashboards.map((d: any) => `- ${d.title || d.url_path || 'default'}`).join('\n')}` }] };
      }
      case 'ha_get_dashboard_config': {
        const config = await haClient.getDashboardConfig((args as any).url_path);
        return { content: [{ type: 'text', text: `Dashboard config:\n${JSON.stringify(config, null, 2).slice(0, 5000)}` }] };
      }

      // ==================== ANALYTICS ====================
      case 'ha_compare_entities': {
        const { entity_ids, start_time, end_time } = args as any;
        const stats = await haClient.getStatistics(entity_ids, parseRelativeTime(start_time), end_time ? parseRelativeTime(end_time) : undefined, 'hour');
        let output = 'Entity Comparison:\n\n';
        for (const [id, data] of Object.entries(stats)) {
          const means = (data as any[]).filter(s => s.mean !== undefined).map(s => s.mean);
          if (means.length > 0) {
            const calc = calculateStats(means);
            output += `${id}: Mean=${calc.mean.toFixed(2)}, Min=${calc.min.toFixed(2)}, Max=${calc.max.toFixed(2)}\n`;
          }
        }
        return { content: [{ type: 'text', text: output }] };
      }
      case 'ha_get_energy_summary': {
        const { start_time, end_time } = args as any;
        const states = await haClient.getAllStates();
        const energySensors = states.filter(s => s.attributes.device_class === 'energy' || s.attributes.unit_of_measurement === 'kWh');
        let output = `Energy Summary:\n\n`;
        energySensors.slice(0, 10).forEach(s => {
          output += `- ${s.attributes.friendly_name || s.entity_id}: ${s.state} ${s.attributes.unit_of_measurement || 'kWh'}\n`;
        });
        return { content: [{ type: 'text', text: output }] };
      }
      case 'ha_detect_anomalies': {
        const { entity_id, hours = 24, threshold = 2 } = args as any;
        const history = await haClient.getHistory([entity_id], new Date(Date.now() - hours * 3600000).toISOString());
        const values = history[0]?.map(s => parseFloat(s.state)).filter(v => !isNaN(v)) || [];
        if (values.length < 3) return { content: [{ type: 'text', text: 'Insufficient data' }] };
        const stats = calculateStats(values);
        const anomalies = history[0]?.filter(s => {
          const v = parseFloat(s.state);
          return !isNaN(v) && Math.abs(v - stats.mean) / stats.std > threshold;
        }) || [];
        return { content: [{ type: 'text', text: `Anomaly Detection:\nMean: ${stats.mean.toFixed(2)}, Std: ${stats.std.toFixed(2)}\nAnomalies found: ${anomalies.length}\n\n${anomalies.slice(0, 10).map(a => `[${a.last_changed}] ${a.state}`).join('\n')}` }] };
      }
      case 'ha_get_daily_report': {
        const states = await haClient.getAllStates();
        const domains: Record<string, number> = {};
        states.forEach(s => { const d = s.entity_id.split('.')[0]; domains[d] = (domains[d] || 0) + 1; });
        const unavailable = states.filter(s => s.state === 'unavailable').length;
        const lowBattery = states.filter(s => (s.attributes.battery_level || s.attributes.battery) < 20).length;
        return { content: [{ type: 'text', text: `Daily Report:\nTotal entities: ${states.length}\nDomains: ${Object.keys(domains).length}\nUnavailable: ${unavailable}\nLow battery: ${lowBattery}\n\nTop domains:\n${Object.entries(domains).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([d, c]) => `- ${d}: ${c}`).join('\n')}` }] };
      }
      case 'ha_calculate_costs': {
        const { entity_id, start_time, end_time, rate, currency = 'EUR' } = args as any;
        const stats = await haClient.getStatistics([entity_id], parseRelativeTime(start_time), end_time ? parseRelativeTime(end_time) : undefined, 'day');
        const data = stats[entity_id] || [];
        let total = 0;
        (data as any[]).forEach(s => { total += s.sum || s.change || 0; });
        return { content: [{ type: 'text', text: `Energy Costs:\nConsumption: ${total.toFixed(2)} kWh\nRate: ${rate} ${currency}/kWh\nTotal: ${(total * rate).toFixed(2)} ${currency}` }] };
      }

      // ==================== GROUPS ====================
      case 'ha_create_group': {
        await haClient.setGroup((args as any).group_id, (args as any).entity_ids, (args as any).name);
        return { content: [{ type: 'text', text: `Group ${(args as any).group_id} created/updated` }] };
      }
      case 'ha_remove_group': {
        await haClient.removeGroup((args as any).group_id);
        return { content: [{ type: 'text', text: `Group ${(args as any).group_id} removed` }] };
      }

      default:
        return { content: [{ type: 'text', text: `Unknown tool: ${name}` }], isError: true };
    }
  } catch (error) {
    return { content: [{ type: 'text', text: `Error: ${error instanceof Error ? error.message : String(error)}` }], isError: true };
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error(`Home Assistant MCP Server v3.0.0 - ${tools.length} tools`);
  console.error(`Connected to: ${HA_URL}`);
}

main().catch(error => { console.error('Fatal:', error); process.exit(1); });
