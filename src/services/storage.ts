export const CURRENT_SCHEMA_VERSION = 2;
export const GLOBAL_PREFIX = 'mujamma_global_';
export const WORKSPACE_PREFIX = 'mujamma_ws_';
export const LEGACY_PREFIX = 'mujamma_v1_';

/**
 * Synchronous deterministic dual 32-bit FNV-1a hash returning 16 lowercase hex chars.
 * Used to isolate each client's localStorage namespace by normalized email address.
 */
export function hashEmailDeterministic(input: string): string {
  const normalized = input.trim().toLowerCase();
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;

  for (let i = 0; i < normalized.length; i++) {
    const code = normalized.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= code + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }

  const part1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const part2 = (h2 >>> 0).toString(16).padStart(8, '0');
  return `${part1}${part2}`;
}

export function computeWorkspaceId(email?: string | null): string {
  const clean = email?.trim().toLowerCase() ?? '';
  if (!clean) return 'guest';
  return `u_${hashEmailDeterministic(clean)}`;
}

export function getWorkspacePrefix(workspaceId: string): string {
  return `${WORKSPACE_PREFIX}${workspaceId}_`;
}

// ───────────────────────── Global Session Storage ─────────────────────────

export function readGlobalStorage<T>(key: string, fallback: T): T {
  try {
    if (typeof window === 'undefined') return fallback;
    const raw = window.localStorage.getItem(`${GLOBAL_PREFIX}${key}`);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeGlobalStorage<T>(key: string, value: T): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(`${GLOBAL_PREFIX}${key}`, JSON.stringify(value));
  } catch {
    // Ignore storage quota / private-mode failures gracefully
  }
}

export function removeGlobalStorage(key: string): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.removeItem(`${GLOBAL_PREFIX}${key}`);
  } catch {
    // Ignore storage failures gracefully
  }
}

// ───────────────────────── Scoped Per-Client Workspace Storage ─────────────────────────

export function hasScopedStorageKey(workspaceId: string, key: string): boolean {
  try {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(`${getWorkspacePrefix(workspaceId)}${key}`) !== null;
  } catch {
    return false;
  }
}

export function readScopedStorage<T>(workspaceId: string, key: string, fallback: T): T {
  try {
    if (typeof window === 'undefined') return fallback;
    const raw = window.localStorage.getItem(`${getWorkspacePrefix(workspaceId)}${key}`);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeScopedStorage<T>(workspaceId: string, key: string, value: T): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(`${getWorkspacePrefix(workspaceId)}${key}`, JSON.stringify(value));
  } catch {
    // Ignore storage quota / private-mode failures gracefully
  }
}

export function removeScopedStorage(workspaceId: string, key: string): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.removeItem(`${getWorkspacePrefix(workspaceId)}${key}`);
  } catch {
    // Ignore storage failures gracefully
  }
}

export function listWorkspaceStoredKeys(workspaceId: string): string[] {
  try {
    if (typeof window === 'undefined') return [];
    const prefix = getWorkspacePrefix(workspaceId);
    const keys: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const fullKey = window.localStorage.key(i);
      if (fullKey && fullKey.startsWith(prefix)) {
        keys.push(fullKey.slice(prefix.length));
      }
    }
    return keys.sort();
  } catch {
    return [];
  }
}

// ───────────────────────── Non-Destructive Schema Migration ─────────────────────────

const LEGACY_KEY_MAP: [legacyKey: string, nextKey: string][] = [
  ['accounts', 'accounts'],
  ['active_account', 'active_account'],
  ['app_mode', 'app_mode'],
  ['theme', 'theme'],
  ['active_tab', 'active_tab'],
  ['active_platform', 'active_platform'],
  ['posts', 'posts'],
  ['hashtag_sets', 'hashtag_sets'],
  ['post_templates', 'post_templates'],
  ['credentials', 'credentials'],
  ['email_logs', 'email_logs'],
  ['notification_prefs', 'notification_prefs'],
  ['platform_settings', 'platform_settings'],
  ['appearance', 'appearance'],
  ['inbox_threads', 'inbox_threads'],
  ['ad_campaigns', 'ad_campaigns'],
  ['youtube_videos', 'youtube_videos'],
  ['custom_platform_links_v1', 'platform_links'],
  ['custom_platform_links_source_v1', 'platform_links_source'],
  ['smartlink_page_v2', 'smartlink_page'],
];

/**
 * Safely migrates any legacy keys into the workspace ONLY when the destination
 * key does not already exist, and bumps schema_version without ever deleting
 * or overwriting client channels, posts, credentials, or settings.
 */
export function migrateClientWorkspace(workspaceId: string): {
  schemaVersion: number;
  migratedFromLegacy: boolean;
} {
  let migratedFromLegacy = false;

  try {
    if (typeof window !== 'undefined') {
      if (workspaceId === 'guest' && !readGlobalStorage<boolean>('legacy_v1_migrated', false)) {
        for (const [legacyKey, nextKey] of LEGACY_KEY_MAP) {
          const oldFull = `${LEGACY_PREFIX}${legacyKey}`;
          const newFull = `${getWorkspacePrefix(workspaceId)}${nextKey}`;
          const oldRaw = window.localStorage.getItem(oldFull);
          if (oldRaw !== null && window.localStorage.getItem(newFull) === null) {
            window.localStorage.setItem(newFull, oldRaw);
            migratedFromLegacy = true;
          }
        }

        const oldWebhook = window.localStorage.getItem(`${LEGACY_PREFIX}publish_webhook_url`);
        const newWebhookKey = `${getWorkspacePrefix(workspaceId)}publish_webhook_url`;
        if (oldWebhook && window.localStorage.getItem(newWebhookKey) === null) {
          window.localStorage.setItem(newWebhookKey, JSON.stringify(oldWebhook));
          migratedFromLegacy = true;
        }

        writeGlobalStorage('legacy_v1_migrated', true);
      }

      const currentVersion = readScopedStorage<number>(workspaceId, 'schema_version', 0);
      if (currentVersion < CURRENT_SCHEMA_VERSION) {
        // Additive-only migration: never remove or overwrite existing client records.
        writeScopedStorage(workspaceId, 'schema_version', CURRENT_SCHEMA_VERSION);
      }
      if (!hasScopedStorageKey(workspaceId, 'workspace_initialized')) {
        writeScopedStorage(workspaceId, 'workspace_initialized', true);
      }
    }
  } catch {
    // Keep startup resilient even if storage access is restricted
  }

  return { schemaVersion: CURRENT_SCHEMA_VERSION, migratedFromLegacy };
}

// ───────────────────────── Legacy Guest-Scoped Wrappers ─────────────────────────

export function readStorage<T>(key: string, fallback: T): T {
  return readScopedStorage<T>('guest', key, fallback);
}

export function writeStorage<T>(key: string, value: T): void {
  writeScopedStorage<T>('guest', key, value);
}

export function removeStorage(key: string): void {
  removeScopedStorage('guest', key);
}
