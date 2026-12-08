
CREATE TABLE IF NOT EXISTS rooms (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    icon TEXT NOT NULL DEFAULT 'house'
);

CREATE TABLE IF NOT EXISTS devices (
    id TEXT PRIMARY KEY,

    room_id TEXT NOT NULL,
    name TEXT NOT NULL,

    type TEXT NOT NULL
        CHECK (type IN ('light', 'fan', 'door', 'alarm')),

    is_on INTEGER NOT NULL DEFAULT 0
        CHECK (is_on IN (0, 1)),

    online INTEGER NOT NULL DEFAULT 0
        CHECK (online IN (0, 1)),

    mode TEXT NOT NULL DEFAULT 'manual'
        CHECK (mode IN ('manual', 'automatic')),

    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_updated TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (room_id)
        REFERENCES rooms(id)
);

CREATE TABLE IF NOT EXISTS sensor_readings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    temperature REAL NOT NULL,
    humidity REAL NOT NULL
        CHECK (humidity BETWEEN 0 AND 100),

    light_level INTEGER NOT NULL
        CHECK (light_level BETWEEN 0 AND 100),

    gas_level INTEGER NOT NULL
        CHECK (gas_level BETWEEN 0 AND 100),

    motion_detected INTEGER NOT NULL DEFAULT 0
        CHECK (motion_detected IN (0, 1)),

    gas_detected INTEGER NOT NULL DEFAULT 0
        CHECK (gas_detected IN (0, 1)),

    source TEXT NOT NULL DEFAULT 'simulation'
        CHECK (source IN ('simulation', 'esp32')),

    timestamp TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS activities (
    id TEXT PRIMARY KEY,

    title TEXT NOT NULL,
    description TEXT NOT NULL,

    severity TEXT NOT NULL DEFAULT 'info'
        CHECK (
            severity IN (
                'info',
                'success',
                'warning',
                'critical'
            )
        ),

    timestamp TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS automations (
    id TEXT PRIMARY KEY,

    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',

    enabled INTEGER NOT NULL DEFAULT 1
        CHECK (enabled IN (0, 1)),

    sensor TEXT NOT NULL
        CHECK (
            sensor IN (
                'temperature',
                'humidity',
                'lightLevel',
                'gasLevel',
                'motionDetected'
            )
        ),

    operator TEXT NOT NULL
        CHECK (operator IN ('greater', 'less', 'equal')),

    threshold REAL NOT NULL,

    device_id TEXT NOT NULL,

    action TEXT NOT NULL
        CHECK (action IN ('on', 'off')),

    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (device_id)
        REFERENCES devices(id)
        ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS scenes (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    icon TEXT NOT NULL DEFAULT 'layers',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS scene_actions (
    scene_id TEXT NOT NULL,
    device_id TEXT NOT NULL,

    is_on INTEGER NOT NULL
        CHECK (is_on IN (0, 1)),

    PRIMARY KEY (scene_id, device_id),

    FOREIGN KEY (scene_id)
        REFERENCES scenes(id)
        ON DELETE CASCADE,

    FOREIGN KEY (device_id)
        REFERENCES devices(id)
        ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,

    role TEXT NOT NULL DEFAULT 'viewer'
        CHECK (role IN ('admin', 'operator', 'viewer')),

    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_devices_room
    ON devices(room_id);

CREATE INDEX IF NOT EXISTS idx_devices_type
    ON devices(type);

CREATE INDEX IF NOT EXISTS idx_sensor_timestamp
    ON sensor_readings(timestamp);

CREATE INDEX IF NOT EXISTS idx_activities_timestamp
    ON activities(timestamp);

CREATE INDEX IF NOT EXISTS idx_activities_severity
    ON activities(severity);

CREATE INDEX IF NOT EXISTS idx_automations_device
    ON automations(device_id);
