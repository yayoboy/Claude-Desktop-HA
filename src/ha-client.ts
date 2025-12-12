/**
 * Home Assistant API Client - Extended Edition
 * Handles all API communication with Home Assistant
 * Version 2.0.0 - Full Control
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

export interface Automation {
  id: string;
  alias: string;
  description: string;
  state: string;
  last_triggered: string | null;
}

export interface Scene {
  id: string;
  name: string;
  entity_id: string;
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

    return response.json();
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

    if (endTime) {
      params.append('end_time', endTime);
    }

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
    return this.callService('light', 'turn_on', {
      entity_id: entityId,
      ...options,
    });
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
      await this.callService('climate', 'set_hvac_mode', {
        entity_id: entityId,
        hvac_mode,
      });
    }

    if (Object.keys(serviceData).length > 0) {
      return this.callService('climate', 'set_temperature', {
        entity_id: entityId,
        ...serviceData,
      });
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
      return this.callService('cover', 'set_cover_position', {
        entity_id: entityId,
        position,
      });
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

  // ==================== SCENES ====================

  async getScenes(): Promise<EntityState[]> {
    return this.getStatesByDomain('scene');
  }

  async activateScene(entityId: string): Promise<EntityState[]> {
    return this.callService('scene', 'turn_on', { entity_id: entityId });
  }

  // ==================== SCRIPTS ====================

  async getScripts(): Promise<EntityState[]> {
    return this.getStatesByDomain('script');
  }

  async runScript(entityId: string, variables?: Record<string, any>): Promise<EntityState[]> {
    return this.callService('script', 'turn_on', {
      entity_id: entityId,
      variables,
    });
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

  async playMedia(
    entityId: string,
    mediaType: string,
    mediaId: string
  ): Promise<EntityState[]> {
    return this.callService('media_player', 'play_media', {
      entity_id: entityId,
      media_content_type: mediaType,
      media_content_id: mediaId,
    });
  }

  // ==================== NOTIFICATIONS ====================

  async sendNotification(
    service: string,
    message: string,
    title?: string,
    data?: Record<string, any>
  ): Promise<any> {
    return this.callService('notify', service, {
      message,
      title,
      data,
    });
  }

  async getNotificationServices(): Promise<string[]> {
    const services = await this.getServices();
    const notifyDomain = services.find(s => s.domain === 'notify');
    if (!notifyDomain) return [];
    return Object.keys(notifyDomain.services);
  }

  // ==================== SYSTEM INFO ====================

  async getConfig(): Promise<any> {
    return this.request('/config');
  }

  async checkApi(): Promise<{ message: string }> {
    return this.request('/');
  }

  async getErrorLog(): Promise<string> {
    return this.request('/error_log');
  }

  // ==================== AREAS & DEVICES (via WebSocket simulation) ====================

  async getAreas(): Promise<Area[]> {
    // Areas are accessed via REST API template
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
    // Get unique devices from entity attributes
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

  // ==================== CALENDAR ====================

  async getCalendarEvents(
    entityId: string,
    start: string,
    end: string
  ): Promise<CalendarEvent[]> {
    const params = new URLSearchParams({ start, end });
    return this.request(`/calendars/${entityId}?${params}`);
  }

  async getCalendars(): Promise<EntityState[]> {
    return this.getStatesByDomain('calendar');
  }
}
