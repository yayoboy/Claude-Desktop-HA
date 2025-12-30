/**
 * Home Assistant API Client - Ultimate Edition
 * Handles all API communication with Home Assistant
 * Version 3.0.0 - Complete Management
 */

export interface HAConfig {
  url: string;
  token: string;
}

export interface EntityState {
  entity_id: string;
  state: string;
  attributes: Record<string, any>;
  last_changed: string;
  last_updated: string;
  context: {
    id: string;
    parent_id: string | null;
    user_id: string | null;
  };
}

export interface ServiceDomain {
  domain: string;
  services: Record<string, ServiceDefinition>;
}

export interface ServiceDefinition {
  name: string;
  description: string;
  fields: Record<string, any>;
  target?: any;
}

export interface Area {
  area_id: string;
  name: string;
  picture: string | null;
  aliases: string[];
}

export interface Device {
  id: string;
  name: string;
  name_by_user: string | null;
  manufacturer: string | null;
  model: string | null;
  area_id: string | null;
  disabled_by: string | null;
  entry_type: string | null;
}

export interface LogbookEntry {
  when: string;
  name: string;
  message: string;
  entity_id: string;
  state: string;
  icon: string;
}

export interface CalendarEvent {
  summary: string;
  start: string;
  end: string;
  description?: string;
  location?: string;
  uid?: string;
}

export interface ConfigEntry {
  entry_id: string;
  domain: string;
  title: string;
  source: string;
  state: string;
  supports_options: boolean;
  supports_remove_device: boolean;
  supports_unload: boolean;
  disabled_by: string | null;
}

export interface Backup {
  slug: string;
  name: string;
  date: string;
  size: number;
  protected: boolean;
  compressed: boolean;
  content: {
    homeassistant: boolean;
    addons: string[];
    folders: string[];
  };
}

export interface Addon {
  name: string;
  slug: string;
  description: string;
  version: string;
  installed: boolean;
  available: boolean;
  state: string;
  repository: string;
  icon: boolean;
  logo: boolean;
}

export interface Person {
  id: string;
  name: string;
  user_id: string | null;
  device_trackers: string[];
}

export interface Zone {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radius: number;
  icon: string;
  passive: boolean;
}

export interface TodoItem {
  uid: string;
  summary: string;
  status: string;
  due?: string;
  description?: string;
}

export interface AutomationConfig {
  id?: string;
  alias: string;
  description?: string;
  trigger: any[];
  condition?: any[];
  action: any[];
  mode?: string;
}

export interface TraceResult {
  run_id: string;
  state: string;
  script_execution: string;
  timestamp: {
    start: string;
    finish: string;
  };
  domain: string;
  item_id: string;
}

export class HomeAssistantClient {
  private baseUrl: string;
  private token: string;

  constructor(config: HAConfig) {
    this.baseUrl = config.url.replace(/\/$/, '');
    this.token = config.token;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}/api${endpoint}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        'Authorization': `Bearer ${this.token}`,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Home Assistant API error (${response.status}): ${errorText || response.statusText}`);
    }

    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      return response.json();
    }
    return response.text() as unknown as T;
  }

  // ==================== STATE METHODS ====================

  async getState(entityId: string): Promise<EntityState> {
    return this.request(`/states/${entityId}`);
  }

  async getAllStates(): Promise<EntityState[]> {
    return this.request('/states');
  }

  async getStatesByDomain(domain: string): Promise<EntityState[]> {
    const states = await this.getAllStates();
    return states.filter(state => state.entity_id.startsWith(`${domain}.`));
  }

  async searchEntities(pattern: string): Promise<EntityState[]> {
    const states = await this.getAllStates();
    const regex = new RegExp(pattern, 'i');
    return states.filter(state =>
      regex.test(state.entity_id) ||
      regex.test(state.attributes.friendly_name || '')
    );
  }

  async getEntitiesByArea(areaId: string): Promise<EntityState[]> {
    const states = await this.getAllStates();
    return states.filter(state =>
      state.attributes.area_id === areaId ||
      (state.attributes.friendly_name || '').toLowerCase().includes(areaId.toLowerCase())
    );
  }

  // ==================== HISTORY & STATISTICS ====================

  async getStatistics(
    entityIds: string[],
    startTime: string,
    endTime?: string,
    period: string = 'hour'
  ): Promise<Record<string, any[]>> {
    const params = new URLSearchParams({
      start_time: startTime,
      statistic_ids: entityIds.join(','),
      period,
    });
    if (endTime) params.append('end_time', endTime);
    return this.request(`/history/statistics?${params}`);
  }

  async getHistory(
    entityIds: string[],
    startTime: string,
    endTime?: string
  ): Promise<EntityState[][]> {
    const params = new URLSearchParams({
      filter_entity_id: entityIds.join(','),
    });
    const timestamp = new Date(startTime).toISOString();
    params.append('end_time', endTime || new Date().toISOString());
    return this.request(`/history/period/${timestamp}?${params}`);
  }

  async getLogbook(
    startTime: string,
    endTime?: string,
    entityId?: string
  ): Promise<LogbookEntry[]> {
    const params = new URLSearchParams();
    if (endTime) params.append('end_time', endTime);
    if (entityId) params.append('entity', entityId);
    const timestamp = new Date(startTime).toISOString();
    return this.request(`/logbook/${timestamp}?${params}`);
  }

  // ==================== SERVICE CALLS ====================

  async callService(
    domain: string,
    service: string,
    data: Record<string, any> = {}
  ): Promise<EntityState[]> {
    return this.request(`/services/${domain}/${service}`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getServices(): Promise<ServiceDomain[]> {
    return this.request('/services');
  }

  async turnOn(entityId: string, data: Record<string, any> = {}): Promise<EntityState[]> {
    const domain = entityId.split('.')[0];
    return this.callService(domain, 'turn_on', { entity_id: entityId, ...data });
  }

  async turnOff(entityId: string, data: Record<string, any> = {}): Promise<EntityState[]> {
    const domain = entityId.split('.')[0];
    return this.callService(domain, 'turn_off', { entity_id: entityId, ...data });
  }

  async toggle(entityId: string): Promise<EntityState[]> {
    const domain = entityId.split('.')[0];
    return this.callService(domain, 'toggle', { entity_id: entityId });
  }

  // ==================== LIGHT CONTROL ====================

  async setLight(
    entityId: string,
    options: {
      brightness?: number;
      brightness_pct?: number;
      color_name?: string;
      rgb_color?: [number, number, number];
      hs_color?: [number, number];
      color_temp?: number;
      kelvin?: number;
      transition?: number;
      effect?: string;
    }
  ): Promise<EntityState[]> {
    return this.callService('light', 'turn_on', { entity_id: entityId, ...options });
  }

  // ==================== CLIMATE CONTROL ====================

  async setClimate(
    entityId: string,
    options: {
      temperature?: number;
      target_temp_high?: number;
      target_temp_low?: number;
      hvac_mode?: string;
      preset_mode?: string;
      fan_mode?: string;
      humidity?: number;
    }
  ): Promise<EntityState[]> {
    const { hvac_mode, ...serviceData } = options;
    if (hvac_mode) {
      await this.callService('climate', 'set_hvac_mode', { entity_id: entityId, hvac_mode });
    }
    if (Object.keys(serviceData).length > 0) {
      return this.callService('climate', 'set_temperature', { entity_id: entityId, ...serviceData });
    }
    return this.getState(entityId).then(state => [state]);
  }

  // ==================== COVER CONTROL ====================

  async setCover(
    entityId: string,
    action: 'open' | 'close' | 'stop' | 'set_position',
    position?: number
  ): Promise<EntityState[]> {
    if (action === 'set_position' && position !== undefined) {
      return this.callService('cover', 'set_cover_position', { entity_id: entityId, position });
    }
    return this.callService('cover', `${action}_cover`, { entity_id: entityId });
  }

  // ==================== LOCK CONTROL ====================

  async setLock(entityId: string, action: 'lock' | 'unlock'): Promise<EntityState[]> {
    return this.callService('lock', action, { entity_id: entityId });
  }

  // ==================== AUTOMATIONS ====================

  async getAutomations(): Promise<EntityState[]> {
    return this.getStatesByDomain('automation');
  }

  async triggerAutomation(entityId: string): Promise<EntityState[]> {
    return this.callService('automation', 'trigger', { entity_id: entityId });
  }

  async toggleAutomation(entityId: string, enable: boolean): Promise<EntityState[]> {
    const service = enable ? 'turn_on' : 'turn_off';
    return this.callService('automation', service, { entity_id: entityId });
  }

  async reloadAutomations(): Promise<void> {
    await this.callService('automation', 'reload', {});
  }

  async getAutomationConfig(automationId: string): Promise<any> {
    return this.request(`/config/automation/config/${automationId}`);
  }

  async createAutomation(config: AutomationConfig): Promise<any> {
    return this.request('/config/automation/config', {
      method: 'POST',
      body: JSON.stringify(config),
    });
  }

  async updateAutomation(automationId: string, config: AutomationConfig): Promise<any> {
    return this.request(`/config/automation/config/${automationId}`, {
      method: 'PUT',
      body: JSON.stringify(config),
    });
  }

  async deleteAutomation(automationId: string): Promise<void> {
    await this.request(`/config/automation/config/${automationId}`, {
      method: 'DELETE',
    });
  }

  async getAutomationTrace(automationId: string): Promise<TraceResult[]> {
    return this.request(`/trace/automation/${automationId}`);
  }

  // ==================== SCENES ====================

  async getScenes(): Promise<EntityState[]> {
    return this.getStatesByDomain('scene');
  }

  async activateScene(entityId: string): Promise<EntityState[]> {
    return this.callService('scene', 'turn_on', { entity_id: entityId });
  }

  async createScene(sceneId: string, name: string, entities: Record<string, any>): Promise<any> {
    return this.callService('scene', 'create', {
      scene_id: sceneId,
      snapshot_entities: Object.keys(entities),
    });
  }

  async reloadScenes(): Promise<void> {
    await this.callService('scene', 'reload', {});
  }

  // ==================== SCRIPTS ====================

  async getScripts(): Promise<EntityState[]> {
    return this.getStatesByDomain('script');
  }

  async runScript(entityId: string, variables?: Record<string, any>): Promise<EntityState[]> {
    return this.callService('script', 'turn_on', { entity_id: entityId, variables });
  }

  async reloadScripts(): Promise<void> {
    await this.callService('script', 'reload', {});
  }

  // ==================== MEDIA PLAYER ====================

  async mediaControl(
    entityId: string,
    action: 'play' | 'pause' | 'stop' | 'next' | 'previous'
  ): Promise<EntityState[]> {
    const serviceMap: Record<string, string> = {
      play: 'media_play',
      pause: 'media_pause',
      stop: 'media_stop',
      next: 'media_next_track',
      previous: 'media_previous_track',
    };
    return this.callService('media_player', serviceMap[action], { entity_id: entityId });
  }

  async setVolume(entityId: string, volume: number): Promise<EntityState[]> {
    return this.callService('media_player', 'volume_set', {
      entity_id: entityId,
      volume_level: volume / 100,
    });
  }

  async playMedia(entityId: string, mediaType: string, mediaId: string): Promise<EntityState[]> {
    return this.callService('media_player', 'play_media', {
      entity_id: entityId,
      media_content_type: mediaType,
      media_content_id: mediaId,
    });
  }

  async setMediaSource(entityId: string, source: string): Promise<EntityState[]> {
    return this.callService('media_player', 'select_source', {
      entity_id: entityId,
      source,
    });
  }

  // ==================== NOTIFICATIONS ====================

  async sendNotification(
    service: string,
    message: string,
    title?: string,
    data?: Record<string, any>
  ): Promise<any> {
    return this.callService('notify', service, { message, title, data });
  }

  async getNotificationServices(): Promise<string[]> {
    const services = await this.getServices();
    const notifyDomain = services.find(s => s.domain === 'notify');
    if (!notifyDomain) return [];
    return Object.keys(notifyDomain.services);
  }

  async createPersistentNotification(
    message: string,
    title?: string,
    notificationId?: string
  ): Promise<void> {
    await this.callService('persistent_notification', 'create', {
      message,
      title,
      notification_id: notificationId,
    });
  }

  async dismissPersistentNotification(notificationId: string): Promise<void> {
    await this.callService('persistent_notification', 'dismiss', {
      notification_id: notificationId,
    });
  }

  // ==================== SYSTEM INFO & CONFIG ====================

  async getConfig(): Promise<any> {
    return this.request('/config');
  }

  async checkApi(): Promise<{ message: string }> {
    return this.request('/');
  }

  async getErrorLog(): Promise<string> {
    return this.request('/error_log');
  }

  async checkConfig(): Promise<{ errors: string | null; result: string }> {
    return this.request('/config/core/check_config', { method: 'POST' });
  }

  async restartHA(): Promise<void> {
    await this.callService('homeassistant', 'restart', {});
  }

  async stopHA(): Promise<void> {
    await this.callService('homeassistant', 'stop', {});
  }

  async reloadCoreConfig(): Promise<void> {
    await this.callService('homeassistant', 'reload_core_config', {});
  }

  async reloadAll(): Promise<void> {
    await this.callService('homeassistant', 'reload_all', {});
  }

  async getConfigEntries(): Promise<ConfigEntry[]> {
    return this.request('/config/config_entries/entry');
  }

  async reloadConfigEntry(entryId: string): Promise<any> {
    return this.request(`/config/config_entries/entry/${entryId}/reload`, {
      method: 'POST',
    });
  }

  async disableConfigEntry(entryId: string, disabled: boolean): Promise<any> {
    return this.request(`/config/config_entries/entry/${entryId}/disable`, {
      method: 'POST',
      body: JSON.stringify({ disabled_by: disabled ? 'user' : null }),
    });
  }

  async deleteConfigEntry(entryId: string): Promise<any> {
    return this.request(`/config/config_entries/entry/${entryId}`, {
      method: 'DELETE',
    });
  }

  // ==================== AREAS & DEVICES ====================

  async getAreas(): Promise<Area[]> {
    try {
      const states = await this.getAllStates();
      const areaIds = new Set<string>();
      states.forEach(state => {
        if (state.attributes.area_id) {
          areaIds.add(state.attributes.area_id);
        }
      });
      return Array.from(areaIds).map(id => ({
        area_id: id,
        name: id.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        picture: null,
        aliases: [],
      }));
    } catch {
      return [];
    }
  }

  async getDevices(): Promise<Device[]> {
    try {
      const states = await this.getAllStates();
      const deviceMap = new Map<string, Device>();
      states.forEach(state => {
        const deviceId = state.attributes.device_id;
        if (deviceId && !deviceMap.has(deviceId)) {
          deviceMap.set(deviceId, {
            id: deviceId,
            name: state.attributes.friendly_name || deviceId,
            name_by_user: null,
            manufacturer: state.attributes.manufacturer || null,
            model: state.attributes.model || null,
            area_id: state.attributes.area_id || null,
            disabled_by: null,
            entry_type: null,
          });
        }
      });
      return Array.from(deviceMap.values());
    } catch {
      return [];
    }
  }

  // ==================== INPUT HELPERS ====================

  async setInputBoolean(entityId: string, value: boolean): Promise<EntityState[]> {
    const service = value ? 'turn_on' : 'turn_off';
    return this.callService('input_boolean', service, { entity_id: entityId });
  }

  async toggleInputBoolean(entityId: string): Promise<EntityState[]> {
    return this.callService('input_boolean', 'toggle', { entity_id: entityId });
  }

  async setInputNumber(entityId: string, value: number): Promise<EntityState[]> {
    return this.callService('input_number', 'set_value', { entity_id: entityId, value });
  }

  async incrementInputNumber(entityId: string): Promise<EntityState[]> {
    return this.callService('input_number', 'increment', { entity_id: entityId });
  }

  async decrementInputNumber(entityId: string): Promise<EntityState[]> {
    return this.callService('input_number', 'decrement', { entity_id: entityId });
  }

  async setInputText(entityId: string, value: string): Promise<EntityState[]> {
    return this.callService('input_text', 'set_value', { entity_id: entityId, value });
  }

  async setInputSelect(entityId: string, option: string): Promise<EntityState[]> {
    return this.callService('input_select', 'select_option', { entity_id: entityId, option });
  }

  async setInputSelectFirst(entityId: string): Promise<EntityState[]> {
    return this.callService('input_select', 'select_first', { entity_id: entityId });
  }

  async setInputSelectLast(entityId: string): Promise<EntityState[]> {
    return this.callService('input_select', 'select_last', { entity_id: entityId });
  }

  async setInputSelectNext(entityId: string): Promise<EntityState[]> {
    return this.callService('input_select', 'select_next', { entity_id: entityId });
  }

  async setInputSelectPrevious(entityId: string): Promise<EntityState[]> {
    return this.callService('input_select', 'select_previous', { entity_id: entityId });
  }

  async setInputDatetime(entityId: string, datetime?: string, date?: string, time?: string): Promise<EntityState[]> {
    const data: Record<string, any> = { entity_id: entityId };
    if (datetime) data.datetime = datetime;
    if (date) data.date = date;
    if (time) data.time = time;
    return this.callService('input_datetime', 'set_datetime', data);
  }

  async setInputButton(entityId: string): Promise<EntityState[]> {
    return this.callService('input_button', 'press', { entity_id: entityId });
  }

  // ==================== COUNTER ====================

  async incrementCounter(entityId: string): Promise<EntityState[]> {
    return this.callService('counter', 'increment', { entity_id: entityId });
  }

  async decrementCounter(entityId: string): Promise<EntityState[]> {
    return this.callService('counter', 'decrement', { entity_id: entityId });
  }

  async resetCounter(entityId: string): Promise<EntityState[]> {
    return this.callService('counter', 'reset', { entity_id: entityId });
  }

  async setCounterValue(entityId: string, value: number): Promise<EntityState[]> {
    return this.callService('counter', 'set_value', { entity_id: entityId, value });
  }

  // ==================== TIMER ====================

  async startTimer(entityId: string, duration?: string): Promise<EntityState[]> {
    const data: Record<string, any> = { entity_id: entityId };
    if (duration) data.duration = duration;
    return this.callService('timer', 'start', data);
  }

  async pauseTimer(entityId: string): Promise<EntityState[]> {
    return this.callService('timer', 'pause', { entity_id: entityId });
  }

  async cancelTimer(entityId: string): Promise<EntityState[]> {
    return this.callService('timer', 'cancel', { entity_id: entityId });
  }

  async finishTimer(entityId: string): Promise<EntityState[]> {
    return this.callService('timer', 'finish', { entity_id: entityId });
  }

  async changeTimer(entityId: string, duration: string): Promise<EntityState[]> {
    return this.callService('timer', 'change', { entity_id: entityId, duration });
  }

  // ==================== CALENDAR ====================

  async getCalendarEvents(entityId: string, start: string, end: string): Promise<CalendarEvent[]> {
    const params = new URLSearchParams({ start, end });
    return this.request(`/calendars/${entityId}?${params}`);
  }

  async getCalendars(): Promise<EntityState[]> {
    return this.getStatesByDomain('calendar');
  }

  async createCalendarEvent(
    entityId: string,
    summary: string,
    startDateTime: string,
    endDateTime: string,
    description?: string,
    location?: string
  ): Promise<void> {
    await this.callService('calendar', 'create_event', {
      entity_id: entityId,
      summary,
      start_date_time: startDateTime,
      end_date_time: endDateTime,
      description,
      location,
    });
  }

  async deleteCalendarEvent(entityId: string, uid: string, recurrenceId?: string): Promise<void> {
    await this.callService('calendar', 'delete_event', {
      entity_id: entityId,
      uid,
      recurrence_id: recurrenceId,
    });
  }

  // ==================== TODO ====================

  async getTodoLists(): Promise<EntityState[]> {
    return this.getStatesByDomain('todo');
  }

  async getTodoItems(entityId: string): Promise<TodoItem[]> {
    const result = await this.callService('todo', 'get_items', { entity_id: entityId });
    return (result as any)?.items || [];
  }

  async addTodoItem(entityId: string, summary: string, due?: string, description?: string): Promise<void> {
    await this.callService('todo', 'add_item', {
      entity_id: entityId,
      item: summary,
      due_date: due,
      description,
    });
  }

  async updateTodoItem(entityId: string, uid: string, summary?: string, status?: string, due?: string): Promise<void> {
    const data: Record<string, any> = { entity_id: entityId, item: uid };
    if (summary) data.rename = summary;
    if (status) data.status = status;
    if (due) data.due_date = due;
    await this.callService('todo', 'update_item', data);
  }

  async removeTodoItem(entityId: string, uid: string): Promise<void> {
    await this.callService('todo', 'remove_item', { entity_id: entityId, item: uid });
  }

  // ==================== SHOPPING LIST ====================

  async getShoppingListItems(): Promise<any[]> {
    return this.request('/shopping_list');
  }

  async addShoppingListItem(name: string): Promise<any> {
    return this.request('/shopping_list/item', {
      method: 'POST',
      body: JSON.stringify({ name }),
    });
  }

  async updateShoppingListItem(itemId: string, name?: string, complete?: boolean): Promise<any> {
    const data: Record<string, any> = {};
    if (name !== undefined) data.name = name;
    if (complete !== undefined) data.complete = complete;
    return this.request(`/shopping_list/item/${itemId}`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async clearCompletedShoppingItems(): Promise<void> {
    await this.callService('shopping_list', 'clear_completed_items', {});
  }

  // ==================== PERSON & ZONE ====================

  async getPersons(): Promise<EntityState[]> {
    return this.getStatesByDomain('person');
  }

  async getZones(): Promise<EntityState[]> {
    return this.getStatesByDomain('zone');
  }

  async getDeviceTrackers(): Promise<EntityState[]> {
    return this.getStatesByDomain('device_tracker');
  }

  async isInZone(entityId: string, zoneEntityId: string): Promise<boolean> {
    const entity = await this.getState(entityId);
    return entity.state === zoneEntityId.replace('zone.', '');
  }

  // ==================== CAMERA ====================

  async getCameraSnapshot(entityId: string): Promise<string> {
    const cameraName = entityId.replace('camera.', '');
    return `${this.baseUrl}/api/camera_proxy/${entityId}`;
  }

  async getCameraStreamUrl(entityId: string): Promise<string> {
    return `${this.baseUrl}/api/camera_proxy_stream/${entityId}`;
  }

  async recordCamera(entityId: string, duration: number, filename?: string): Promise<void> {
    await this.callService('camera', 'record', {
      entity_id: entityId,
      duration,
      filename,
    });
  }

  async cameraSnapshot(entityId: string, filename: string): Promise<void> {
    await this.callService('camera', 'snapshot', {
      entity_id: entityId,
      filename,
    });
  }

  // ==================== TTS ====================

  async ttsSpeak(entityId: string, message: string, language?: string): Promise<void> {
    await this.callService('tts', 'speak', {
      entity_id: entityId,
      message,
      language,
    });
  }

  async ttsClearCache(): Promise<void> {
    await this.callService('tts', 'clear_cache', {});
  }

  // ==================== TEMPLATE ====================

  async renderTemplate(template: string): Promise<string> {
    const result = await this.request<{ result: string }>('/template', {
      method: 'POST',
      body: JSON.stringify({ template }),
    });
    return result.result || result as unknown as string;
  }

  // ==================== EVENTS ====================

  async fireEvent(eventType: string, eventData?: Record<string, any>): Promise<void> {
    await this.request(`/events/${eventType}`, {
      method: 'POST',
      body: JSON.stringify(eventData || {}),
    });
  }

  async getEvents(): Promise<any[]> {
    return this.request('/events');
  }

  // ==================== BACKUP (Supervisor) ====================

  async getBackups(): Promise<Backup[]> {
    try {
      const result = await this.request<{ backups: Backup[] }>('/backups');
      return result.backups || [];
    } catch {
      return [];
    }
  }

  async createBackup(name?: string): Promise<any> {
    return this.request('/backups/new/full', {
      method: 'POST',
      body: JSON.stringify({ name: name || `Backup ${new Date().toISOString()}` }),
    });
  }

  async createPartialBackup(name?: string, folders?: string[], addons?: string[]): Promise<any> {
    return this.request('/backups/new/partial', {
      method: 'POST',
      body: JSON.stringify({ name, folders, addons }),
    });
  }

  async deleteBackup(slug: string): Promise<void> {
    await this.request(`/backups/${slug}`, { method: 'DELETE' });
  }

  async restoreBackup(slug: string): Promise<any> {
    return this.request(`/backups/${slug}/restore/full`, { method: 'POST' });
  }

  // ==================== SUPERVISOR & ADDONS ====================

  async getSupervisorInfo(): Promise<any> {
    try {
      return this.request('/hassio/supervisor/info');
    } catch {
      return null;
    }
  }

  async getAddons(): Promise<Addon[]> {
    try {
      const result = await this.request<{ addons: Addon[] }>('/hassio/addons');
      return result.addons || [];
    } catch {
      return [];
    }
  }

  async getAddonInfo(slug: string): Promise<any> {
    return this.request(`/hassio/addons/${slug}/info`);
  }

  async startAddon(slug: string): Promise<void> {
    await this.request(`/hassio/addons/${slug}/start`, { method: 'POST' });
  }

  async stopAddon(slug: string): Promise<void> {
    await this.request(`/hassio/addons/${slug}/stop`, { method: 'POST' });
  }

  async restartAddon(slug: string): Promise<void> {
    await this.request(`/hassio/addons/${slug}/restart`, { method: 'POST' });
  }

  async getAddonLogs(slug: string): Promise<string> {
    return this.request(`/hassio/addons/${slug}/logs`);
  }

  async installAddon(slug: string): Promise<void> {
    await this.request(`/hassio/addons/${slug}/install`, { method: 'POST' });
  }

  async uninstallAddon(slug: string): Promise<void> {
    await this.request(`/hassio/addons/${slug}/uninstall`, { method: 'POST' });
  }

  async updateAddon(slug: string): Promise<void> {
    await this.request(`/hassio/addons/${slug}/update`, { method: 'POST' });
  }

  // ==================== UPDATES ====================

  async getUpdates(): Promise<EntityState[]> {
    return this.getStatesByDomain('update');
  }

  async installUpdate(entityId: string, version?: string, backup?: boolean): Promise<void> {
    const data: Record<string, any> = { entity_id: entityId };
    if (version) data.version = version;
    if (backup !== undefined) data.backup = backup;
    await this.callService('update', 'install', data);
  }

  async skipUpdate(entityId: string): Promise<void> {
    await this.callService('update', 'skip', { entity_id: entityId });
  }

  async clearSkippedUpdate(entityId: string): Promise<void> {
    await this.callService('update', 'clear_skipped', { entity_id: entityId });
  }

  // ==================== CONVERSATION / VOICE ====================

  async processConversation(text: string, language?: string): Promise<any> {
    return this.request('/conversation/process', {
      method: 'POST',
      body: JSON.stringify({ text, language }),
    });
  }

  // ==================== LOVELACE DASHBOARDS ====================

  async getDashboards(): Promise<any[]> {
    try {
      return this.request('/lovelace/dashboards');
    } catch {
      return [];
    }
  }

  async getDashboardConfig(urlPath?: string): Promise<any> {
    const endpoint = urlPath ? `/lovelace/config/${urlPath}` : '/lovelace/config';
    return this.request(endpoint);
  }

  async saveDashboardConfig(config: any, urlPath?: string): Promise<void> {
    const endpoint = urlPath ? `/lovelace/config/${urlPath}` : '/lovelace/config';
    await this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(config),
    });
  }

  // ==================== ENTITY REGISTRY ====================

  async updateEntityRegistry(
    entityId: string,
    options: {
      name?: string;
      icon?: string;
      disabled_by?: string | null;
      hidden_by?: string | null;
      area_id?: string | null;
    }
  ): Promise<any> {
    return this.request(`/config/entity_registry/${entityId}`, {
      method: 'POST',
      body: JSON.stringify(options),
    });
  }

  async removeEntity(entityId: string): Promise<void> {
    await this.request(`/config/entity_registry/${entityId}`, {
      method: 'DELETE',
    });
  }

  // ==================== GROUPS ====================

  async setGroup(groupId: string, entityIds: string[], name?: string): Promise<void> {
    await this.callService('group', 'set', {
      object_id: groupId,
      entities: entityIds,
      name,
    });
  }

  async removeGroup(groupId: string): Promise<void> {
    await this.callService('group', 'remove', { object_id: groupId });
  }

  async reloadGroups(): Promise<void> {
    await this.callService('group', 'reload', {});
  }

  // ==================== HELPERS RELOAD ====================

  async reloadInputBooleans(): Promise<void> {
    await this.callService('input_boolean', 'reload', {});
  }

  async reloadInputNumbers(): Promise<void> {
    await this.callService('input_number', 'reload', {});
  }

  async reloadInputTexts(): Promise<void> {
    await this.callService('input_text', 'reload', {});
  }

  async reloadInputSelects(): Promise<void> {
    await this.callService('input_select', 'reload', {});
  }

  async reloadInputDatetimes(): Promise<void> {
    await this.callService('input_datetime', 'reload', {});
  }

  async reloadTimers(): Promise<void> {
    await this.callService('timer', 'reload', {});
  }

  async reloadCounters(): Promise<void> {
    await this.callService('counter', 'reload', {});
  }
}
