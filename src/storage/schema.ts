/**
 * Storage key + DB name constants. Versioned suffixes let us migrate later
 * without colliding with old player data.
 */
export const SETTINGS_KEY = 'culquest_settings_v1';
export const SAVE_KEY_PREFIX = 'culquest_save_v1_';
export const ANALYTICS_DB = 'culquest_analytics_v1';
export const ANALYTICS_DB_VERSION = 1;

export const STORE_ATTEMPTS = 'attempts';
export const STORE_SESSIONS = 'sessions';

export const SAVE_SLOT_COUNT = 3;
