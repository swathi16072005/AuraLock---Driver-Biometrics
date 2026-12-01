export type EngineStatus = 'RUNNING' | 'SAFE_LIMP_MODE' | 'ENGINE_LOCKED';

export type ThreatLevel = 'NORMAL' | 'ELEVATED' | 'CRITICAL';

export type Gear = 'P' | 'R' | 'N' | 'D' | 'D1' | 'D2' | 'D3' | 'D4' | 'D5' | 'D6';

export interface TelemetryPoint {
  id: string;
  timestamp: number;
  timeFormatted: string;
  steeringAngle: number; // -180 to +180 deg
  throttlePosition: number; // 0 to 100%
  brakePressure: number; // 0 to 120 bar
  vehicleSpeed: number; // km/h
  rpm: number;
  gear: Gear;
  lateralG: number;
  anomalyScore: number; // 0.0 to 1.0
  confidenceMatch: number; // 0 to 100%
  threatLevel: ThreatLevel;
}

export interface MetricFingerprint {
  aggressionIndex: number; // 0 - 100
  corneringSmoothness: number; // 0 - 100
  brakingRampRate: number; // 0 - 100
  throttleLatency: number; // 0 - 100
  microSteeringJerk: number; // 0 - 100
  pedalTransitionVel: number; // 0 - 100
}

export interface DriverProfile {
  id: string;
  name: string;
  role: string;
  enrolledDate: string;
  status: 'ACTIVE' | 'ENROLLED' | 'RESTRICTED' | 'UNPROFILED';
  avatarInitials: string;
  baselineConfidence: number;
  baselineMetrics: MetricFingerprint;
  currentMetrics: MetricFingerprint;
  samplesCollected: number;
  targetSamples: number;
  quantizedModelSize: string;
  notes: string;
}

export type ScenarioType = 'NORMAL_COMMUTE' | 'RELAY_ATTACK_HIJACK' | 'DROWSY_DRIFT' | 'VALET_BREACH' | 'MANUAL_INJECT';

export interface ScenarioDefinition {
  id: ScenarioType;
  title: string;
  tag: string;
  description: string;
  expectedOutcome: string;
}

export interface HardwareTelemetry {
  cpuLoadPercent: number;
  ramUsageMb: number;
  ramTotalMb: number;
  tempCelsius: number;
  inferenceLatencyMs: number;
  edgeTpuStatus: 'ACTIVE' | 'STANDBY' | 'DEGRADED';
  canInterface: string;
  canBitrate: string;
  canRxFrames: number;
  canTxFrames: number;
  canDroppedFrames: number;
  canBusLoadPercent: number;
}

export interface GreengrassComponent {
  name: string;
  version: string;
  status: 'RUNNING' | 'UPDATING' | 'STARTING';
  lifecycle: 'HEALTHY' | 'SYNCED';
  lastHealthCheck: string;
}

export interface GreengrassState {
  modelVersion: string;
  lastSyncTime: string;
  deploymentId: string;
  isAutonomousEdge: boolean;
  otaInProgress: boolean;
  otaProgressPercent: number;
  otaStep: string;
  components: GreengrassComponent[];
}

export interface CanRawFrame {
  id: string;
  canId: string;
  channel: string;
  dlc: number;
  dataHex: string;
  decoded: string;
  timestamp: string;
  isAnomaly: boolean;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  unixTime: number;
  driverProfile: string;
  anomalyScore: number;
  confidenceMatch: number;
  vehicleSpeed: number;
  gear: Gear;
  actionExecuted: string;
  canMessageBroadcast: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  coordinates: string;
  detectionLatencyMs?: number;
}

export interface MitigationSequenceState {
  isTriggered: boolean;
  step: 0 | 1 | 2 | 3 | 4; // 0=idle, 1=threshold tripped, 2=hud warning, 3=limp mode, 4=engine lock
  detectionLatencyMs: number;
  hazardLightsActive: boolean;
  canLockoutBroadcast: boolean;
  alertBannerMessage: string | null;
  triggerTimestamp: number | null;
}
