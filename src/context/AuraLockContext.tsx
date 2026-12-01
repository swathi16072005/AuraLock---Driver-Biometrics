import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import {
  TelemetryPoint,
  EngineStatus,
  Gear,
  ThreatLevel,
  DriverProfile,
  ScenarioType,
  HardwareTelemetry,
  GreengrassState,
  AuditLogEntry,
  CanRawFrame,
  MitigationSequenceState,
} from '../types/auralock';
import {
  INITIAL_PROFILES,
  INITIAL_HARDWARE_TELEMETRY,
  INITIAL_GREENGRASS_STATE,
  INITIAL_AUDIT_LOGS,
} from '../data/mockData';
import { soundManager } from '../utils/soundEffects';

interface AuraLockContextType {
  // Telemetry & State
  telemetryHistory: TelemetryPoint[];
  currentTelemetry: TelemetryPoint;
  engineStatus: EngineStatus;
  activeScenario: ScenarioType;
  mitigationState: MitigationSequenceState;
  activeProfile: DriverProfile;
  profiles: DriverProfile[];
  hardwareTelemetry: HardwareTelemetry;
  greengrassState: GreengrassState;
  auditLogs: AuditLogEntry[];
  rawCanFrames: CanRawFrame[];
  isMuted: boolean;
  isPaused: boolean;

  // Manual Controls
  manualControls: {
    enabled: boolean;
    steering: number;
    throttle: number;
    brake: number;
  };

  // Actions
  setEngineStatus: (status: EngineStatus) => void;
  triggerScenario: (scenario: ScenarioType) => void;
  selectProfile: (profileId: string) => void;
  setManualControls: (controls: Partial<{ enabled: boolean; steering: number; throttle: number; brake: number }>) => void;
  togglePause: () => void;
  toggleMute: () => void;
  executeManualOverride: (pinCode: string) => boolean;
  deployGreengrassOta: () => void;
  clearAuditLogs: () => void;
  recalibrateBaseline: () => void;
  downloadCsvReport: () => void;
}

const AuraLockContext = createContext<AuraLockContextType | null>(null);

// Initial 30-second telemetry history generator
const generateInitialTelemetry = (): TelemetryPoint[] => {
  const points: TelemetryPoint[] = [];
  const now = Date.now();
  for (let i = 40; i >= 0; i--) {
    const t = now - i * 400;
    const timeFormatted = new Date(t).toLocaleTimeString('en-US', {
      hour12: false,
      minute: '2-digit',
      second: '2-digit',
    });
    const angle = Math.sin(i * 0.2) * 14 + (Math.random() * 4 - 2);
    const throttle = 32 + Math.cos(i * 0.15) * 8 + (Math.random() * 3 - 1.5);
    const brake = Math.max(0, Math.sin(i * 0.3 - 2) * 18);
    const speed = 56 + Math.sin(i * 0.1) * 4;

    points.push({
      id: `init-${i}`,
      timestamp: t,
      timeFormatted,
      steeringAngle: Math.round(angle * 10) / 10,
      throttlePosition: Math.round(throttle),
      brakePressure: Math.round(brake),
      vehicleSpeed: Math.round(speed),
      rpm: 2150 + Math.round(throttle * 18),
      gear: 'D4',
      lateralG: Math.round((Math.sin(i * 0.2) * 0.12) * 100) / 100,
      anomalyScore: 0.04 + Math.round((Math.random() * 0.03) * 100) / 100,
      confidenceMatch: 98.2 - Math.round((Math.random() * 0.8) * 10) / 10,
      threatLevel: 'NORMAL',
    });
  }
  return points;
};

export const AuraLockProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [telemetryHistory, setTelemetryHistory] = useState<TelemetryPoint[]>(generateInitialTelemetry);
  const [engineStatus, setEngineStatus] = useState<EngineStatus>('RUNNING');
  const [activeScenario, setActiveScenario] = useState<ScenarioType>('NORMAL_COMMUTE');
  const [profiles, setProfiles] = useState<DriverProfile[]>(INITIAL_PROFILES);
  const [activeProfileId, setActiveProfileId] = useState<string>('p-swathi');
  const [hardwareTelemetry, setHardwareTelemetry] = useState<HardwareTelemetry>(INITIAL_HARDWARE_TELEMETRY);
  const [greengrassState, setGreengrassState] = useState<GreengrassState>(INITIAL_GREENGRASS_STATE);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [rawCanFrames, setRawCanFrames] = useState<CanRawFrame[]>([]);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  // Manual sliders
  const [manualControls, setManualControlsState] = useState({
    enabled: false,
    steering: 0,
    throttle: 35,
    brake: 0,
  });

  // Mitigation state
  const [mitigationState, setMitigationState] = useState<MitigationSequenceState>({
    isTriggered: false,
    step: 0,
    detectionLatencyMs: 0,
    hazardLightsActive: false,
    canLockoutBroadcast: false,
    alertBannerMessage: null,
    triggerTimestamp: null,
  });

  const activeProfile = profiles.find((p) => p.id === activeProfileId) || profiles[0];

  const currentTelemetry = telemetryHistory[telemetryHistory.length - 1] || {
    id: 'now',
    timestamp: Date.now(),
    timeFormatted: '00:00:00',
    steeringAngle: 0,
    throttlePosition: 30,
    brakePressure: 0,
    vehicleSpeed: 52,
    rpm: 2100,
    gear: 'D4' as Gear,
    lateralG: 0.05,
    anomalyScore: 0.04,
    confidenceMatch: 98.4,
    threatLevel: 'NORMAL' as ThreatLevel,
  };

  const tickIndexRef = useRef(0);
  const attackTickCountRef = useRef(0);

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    soundManager.setMuted(next);
  };

  const togglePause = () => {
    setIsPaused((prev) => !prev);
    soundManager.playClick();
  };

  const setManualControls = (controls: Partial<{ enabled: boolean; steering: number; throttle: number; brake: number }>) => {
    setManualControlsState((prev) => ({ ...prev, ...controls }));
    if (controls.enabled) {
      setActiveScenario('MANUAL_INJECT');
    }
  };

  const selectProfile = (profileId: string) => {
    soundManager.playClick();
    setActiveProfileId(profileId);
    // Add audit log
    const target = profiles.find((p) => p.id === profileId);
    if (target) {
      addAuditLog({
        driverProfile: target.name,
        anomalyScore: target.status === 'RESTRICTED' ? 0.12 : 0.03,
        confidenceMatch: target.baselineConfidence,
        vehicleSpeed: currentTelemetry.vehicleSpeed,
        gear: currentTelemetry.gear,
        actionExecuted: `PROFILE_SWITCH_ACTIVE -> ${target.name}`,
        canMessageBroadcast: '0x090 [PROFILE_KEY_LOADED]',
        severity: 'INFO',
        coordinates: '12.9716° N, 77.5946° E',
      });
    }
  };

  const addAuditLog = useCallback((entry: Omit<AuditLogEntry, 'id' | 'timestamp' | 'unixTime'>) => {
    const now = new Date();
    const newEntry: AuditLogEntry = {
      ...entry,
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: now.toLocaleTimeString('en-US', { hour12: false }),
      unixTime: Date.now(),
    };
    setAuditLogs((prev) => [newEntry, ...prev.slice(0, 49)]);
  }, []);

  // Trigger Scenario handler
  const triggerScenario = useCallback((scenario: ScenarioType) => {
    soundManager.playClick();
    setActiveScenario(scenario);
    attackTickCountRef.current = 0;

    if (scenario === 'NORMAL_COMMUTE') {
      setEngineStatus('RUNNING');
      setMitigationState({
        isTriggered: false,
        step: 0,
        detectionLatencyMs: 0,
        hazardLightsActive: false,
        canLockoutBroadcast: false,
        alertBannerMessage: null,
        triggerTimestamp: null,
      });
      addAuditLog({
        driverProfile: activeProfile.name,
        anomalyScore: 0.03,
        confidenceMatch: 98.8,
        vehicleSpeed: 52,
        gear: 'D4',
        actionExecuted: 'NORMAL_COMMUTE_ENGAGED',
        canMessageBroadcast: '0x018 [NORMAL_ENVELOPE]',
        severity: 'INFO',
        coordinates: '12.9716° N, 77.5946° E',
        detectionLatencyMs: 8.2,
      });
    } else if (scenario === 'RELAY_ATTACK_HIJACK') {
      // Begin attack sequence
      const measuredLatency = Math.round((24 + Math.random() * 14) * 10) / 10;
      setMitigationState({
        isTriggered: true,
        step: 1,
        detectionLatencyMs: measuredLatency,
        hazardLightsActive: false,
        canLockoutBroadcast: false,
        alertBannerMessage: 'Tripping Edge Biometric Threshold (<45ms)...',
        triggerTimestamp: Date.now(),
      });
      soundManager.playThreatAlarm();

      addAuditLog({
        driverProfile: 'UNRECOGNIZED_INTRUDER',
        anomalyScore: 0.94,
        confidenceMatch: 21.4,
        vehicleSpeed: 74,
        gear: 'D5',
        actionExecuted: 'ANOMALY_THRESHOLD_TRIPPED',
        canMessageBroadcast: '0x018 [THREAT_DETECT_BROADCAST]',
        severity: 'CRITICAL',
        coordinates: '12.9752° N, 77.6012° E',
        detectionLatencyMs: measuredLatency,
      });

      // Step 2 in 300ms: HUD Warning
      setTimeout(() => {
        setMitigationState((prev) => ({
          ...prev,
          step: 2,
          alertBannerMessage: 'Unrecognized Driver Behavior Detected - Authenticate Immediately',
        }));
      }, 400);

      // Step 3 in 900ms: Limp Mode
      setTimeout(() => {
        setEngineStatus('SAFE_LIMP_MODE');
        soundManager.playLimpModeAlert();
        setMitigationState((prev) => ({
          ...prev,
          step: 3,
          alertBannerMessage: 'SAFE LIMP-MODE ENGAGED (Max 20 km/h) · Steering Dampening Active',
        }));
        addAuditLog({
          driverProfile: 'UNRECOGNIZED_INTRUDER',
          anomalyScore: 0.96,
          confidenceMatch: 16.8,
          vehicleSpeed: 42,
          gear: 'D2',
          actionExecuted: 'SAFE_LIMP_MODE_INITIATED',
          canMessageBroadcast: '0x028 [SPEED_GOVERNOR_20KMH]',
          severity: 'CRITICAL',
          coordinates: '12.9768° N, 77.6030° E',
        });
      }, 1000);

      // Step 4 in 1800ms: Hazard Lights + CAN Cut-Off
      setTimeout(() => {
        setMitigationState((prev) => ({
          ...prev,
          step: 4,
          hazardLightsActive: true,
          canLockoutBroadcast: true,
          alertBannerMessage: 'HAZARDS FLASHING · CAN BUS ENGINE CUT-OFF BROADCAST (0x018 IMMOBILIZE)',
        }));
        addAuditLog({
          driverProfile: 'UNRECOGNIZED_INTRUDER',
          anomalyScore: 0.98,
          confidenceMatch: 12.2,
          vehicleSpeed: 20,
          gear: 'D1',
          actionExecuted: 'IMMOBILIZER_CUTOFF_BROADCAST',
          canMessageBroadcast: '0x018 [IMMOBILIZE_THROTTLE_LOCK]',
          severity: 'CRITICAL',
          coordinates: '12.9780° N, 77.6050° E',
        });
      }, 2000);
    } else if (scenario === 'DROWSY_DRIFT') {
      setEngineStatus('RUNNING');
      setMitigationState({
        isTriggered: true,
        step: 2,
        detectionLatencyMs: 38.6,
        hazardLightsActive: false,
        canLockoutBroadcast: false,
        alertBannerMessage: 'Advisory: Erratic Micro-Steering & Sluggish Response Detected. Take a break.',
        triggerTimestamp: Date.now(),
      });
      addAuditLog({
        driverProfile: activeProfile.name,
        anomalyScore: 0.68,
        confidenceMatch: 64.2,
        vehicleSpeed: 58,
        gear: 'D4',
        actionExecuted: 'DROWSY_DRIVER_ADVISORY_ISSUED',
        canMessageBroadcast: '0x320 [HMI_ALERT_DROWSY]',
        severity: 'WARNING',
        coordinates: '12.9716° N, 77.5946° E',
        detectionLatencyMs: 38.6,
      });
    } else if (scenario === 'VALET_BREACH') {
      setEngineStatus('SAFE_LIMP_MODE');
      soundManager.playLimpModeAlert();
      setMitigationState({
        isTriggered: true,
        step: 3,
        detectionLatencyMs: 18.2,
        hazardLightsActive: true,
        canLockoutBroadcast: false,
        alertBannerMessage: 'VALET BOUNDARY BREACH: Throttle spike above 40% in valet profile! Speed capped at 20 km/h.',
        triggerTimestamp: Date.now(),
      });
      addAuditLog({
        driverProfile: 'Valet Service Guard',
        anomalyScore: 0.79,
        confidenceMatch: 41.0,
        vehicleSpeed: 20,
        gear: 'D1',
        actionExecuted: 'VALET_ENVELOPE_ENFORCED',
        canMessageBroadcast: '0x028 [VALET_THROTTLE_RESTRICT]',
        severity: 'WARNING',
        coordinates: '12.9640° N, 77.5810° E',
        detectionLatencyMs: 18.2,
      });
    }
  }, [activeProfile, addAuditLog]);

  // Execute manual 2FA / PIN override to restore vehicle
  const executeManualOverride = (pinCode: string): boolean => {
    if (pinCode === '7788' || pinCode === '1234') {
      soundManager.playAuthSuccess();
      setEngineStatus('RUNNING');
      setActiveScenario('NORMAL_COMMUTE');
      setMitigationState({
        isTriggered: false,
        step: 0,
        detectionLatencyMs: 0,
        hazardLightsActive: false,
        canLockoutBroadcast: false,
        alertBannerMessage: null,
        triggerTimestamp: null,
      });
      addAuditLog({
        driverProfile: `${activeProfile.name} (Override)`,
        anomalyScore: 0.05,
        confidenceMatch: 98.9,
        vehicleSpeed: 25,
        gear: 'D2',
        actionExecuted: 'MANUAL_2FA_OVERRIDE_VERIFIED',
        canMessageBroadcast: '0x018 [IMMOBILIZE_RELEASE]',
        severity: 'INFO',
        coordinates: '12.9780° N, 77.6050° E',
      });
      return true;
    }
    soundManager.playThreatAlarm();
    return false;
  };

  // Greengrass OTA Deployment Simulator
  const deployGreengrassOta = () => {
    if (greengrassState.otaInProgress) return;
    soundManager.playClick();

    setGreengrassState((prev) => ({
      ...prev,
      otaInProgress: true,
      otaProgressPercent: 5,
      otaStep: 'Syncing with AWS IoT Core Shadow...',
    }));

    const timeouts = [
      setTimeout(() => {
        setGreengrassState((prev) => ({
          ...prev,
          otaProgressPercent: 28,
          otaStep: 'Downloading INT8 quantized model artifact: v2.4.2-edge-tflite (424 KB)...',
        }));
      }, 700),
      setTimeout(() => {
        setGreengrassState((prev) => ({
          ...prev,
          otaProgressPercent: 62,
          otaStep: 'Validating SHA-256 Checksum (7b8e...44a1) against Hardware Secure Element...',
        }));
      }, 1500),
      setTimeout(() => {
        setGreengrassState((prev) => ({
          ...prev,
          otaProgressPercent: 88,
          otaStep: 'Performing zero-downtime hot-swap in ECU memory (can0 queue uninterrupted)...',
        }));
      }, 2300),
      setTimeout(() => {
        soundManager.playOtaChime();
        setGreengrassState((prev) => ({
          ...prev,
          modelVersion: 'v2.4.2-edge-tflite',
          otaInProgress: false,
          otaProgressPercent: 100,
          otaStep: 'Deployment Completed Successfully · Active Inference Latency: 7.9 ms',
          lastSyncTime: 'Just now (OTA Greengrass deployment dep-car-090x verified)',
          components: prev.components.map((c) =>
            c.name === 'ml.auralock.infer.engine' ? { ...c, version: '2.4.2', lastHealthCheck: 'Real-time (<8ms cycle)' } : c
          ),
        }));
        addAuditLog({
          driverProfile: activeProfile.name,
          anomalyScore: 0.02,
          confidenceMatch: 99.4,
          vehicleSpeed: currentTelemetry.vehicleSpeed,
          gear: currentTelemetry.gear,
          actionExecuted: 'OTA_MODEL_HOTSWAP_V2.4.2_COMPLETE',
          canMessageBroadcast: '0x0A0 [MODEL_HOTSWAP_OK]',
          severity: 'INFO',
          coordinates: '12.9716° N, 77.5946° E',
        });
      }, 3200),
    ];

    return () => timeouts.forEach(clearTimeout);
  };

  const clearAuditLogs = () => {
    soundManager.playClick();
    setAuditLogs([]);
  };

  const recalibrateBaseline = () => {
    soundManager.playClick();
    setProfiles((prev) =>
      prev.map((p) =>
        p.id === activeProfileId
          ? {
              ...p,
              samplesCollected: Math.min(p.targetSamples, p.samplesCollected + 160),
              baselineConfidence: 99.1,
              notes: `Recalibrated on session drive. Current baseline confidence at 99.1%.`,
            }
          : p
      )
    );
    addAuditLog({
      driverProfile: activeProfile.name,
      anomalyScore: 0.02,
      confidenceMatch: 99.1,
      vehicleSpeed: currentTelemetry.vehicleSpeed,
      gear: currentTelemetry.gear,
      actionExecuted: 'BASELINE_FINGERPRINT_RECALIBRATED',
      canMessageBroadcast: '0x0C4 [RECALIBRATION_STORED]',
      severity: 'INFO',
      coordinates: '12.9716° N, 77.5946° E',
    });
  };

  const downloadCsvReport = () => {
    soundManager.playClick();
    const headers = ['Timestamp', 'DriverProfile', 'AnomalyScore', 'ConfidenceMatch%', 'Speed_KMH', 'Gear', 'ActionExecuted', 'CAN_Broadcast', 'Severity', 'Coordinates'];
    const rows = auditLogs.map((log) => [
      log.timestamp,
      `"${log.driverProfile}"`,
      log.anomalyScore.toFixed(3),
      log.confidenceMatch.toFixed(1),
      log.vehicleSpeed,
      log.gear,
      `"${log.actionExecuted}"`,
      `"${log.canMessageBroadcast}"`,
      log.severity,
      `"${log.coordinates}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `auralock_can_telemetry_audit_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Main simulation ticker (every 350ms)
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      tickIndexRef.current += 1;
      const tick = tickIndexRef.current;
      const now = Date.now();
      const timeFormatted = new Date(now).toLocaleTimeString('en-US', {
        hour12: false,
        minute: '2-digit',
        second: '2-digit',
      });

      let steering = 0;
      let throttle = 0;
      let brake = 0;
      let speed = 55;
      let rpm = 2200;
      let gear: Gear = 'D4';
      let lateralG = 0.04;
      let anomalyScore = 0.04;
      let confidenceMatch = 98.4;
      let threatLevel: ThreatLevel = 'NORMAL';

      if (manualControls.enabled) {
        // Manual slider input mode
        steering = manualControls.steering;
        throttle = manualControls.throttle;
        brake = manualControls.brake;
        speed = Math.max(0, Math.min(180, Math.round(throttle * 1.3 - brake * 0.8)));
        rpm = Math.round(800 + throttle * 45);
        lateralG = Math.round((steering / 180) * 0.8 * 100) / 100;

        // Calculate anomaly dynamically based on how violent the manual inputs are
        const jerkiness = Math.abs(steering) > 90 || (throttle > 85 && brake > 30);
        if (jerkiness) {
          anomalyScore = 0.82 + Math.random() * 0.15;
          confidenceMatch = 24.0 + Math.random() * 10;
          threatLevel = 'CRITICAL';
        } else if (Math.abs(steering) > 45 || throttle > 65) {
          anomalyScore = 0.45 + Math.random() * 0.15;
          confidenceMatch = 68.0 + Math.random() * 10;
          threatLevel = 'ELEVATED';
        } else {
          anomalyScore = 0.05 + Math.random() * 0.08;
          confidenceMatch = 96.0 + Math.random() * 3;
          threatLevel = 'NORMAL';
        }
      } else {
        // Pre-programmed scenarios
        switch (activeScenario) {
          case 'NORMAL_COMMUTE': {
            steering = Math.sin(tick * 0.12) * 16 + (Math.random() * 2 - 1);
            throttle = 34 + Math.cos(tick * 0.09) * 6 + (Math.random() * 2 - 1);
            brake = Math.max(0, Math.sin(tick * 0.2 - 1.4) * 14);
            speed = 54 + Math.sin(tick * 0.08) * 5;
            rpm = 2100 + Math.round(throttle * 14);
            gear = 'D4';
            lateralG = Math.round(Math.sin(tick * 0.12) * 0.14 * 100) / 100;
            anomalyScore = 0.03 + Math.round((Math.random() * 0.04) * 1000) / 1000;
            confidenceMatch = 98.6 - Math.round((Math.random() * 0.8) * 10) / 10;
            threatLevel = 'NORMAL';
            break;
          }

          case 'RELAY_ATTACK_HIJACK': {
            attackTickCountRef.current += 1;
            const attackTick = attackTickCountRef.current;

            // Violently alternating steering, sudden throttle surges, erratic brakes
            steering = Math.sin(attackTick * 0.85) * 145 + (Math.random() * 20 - 10);
            throttle = attackTick % 4 === 0 ? 100 : Math.random() > 0.4 ? 85 + Math.random() * 15 : 0;
            brake = attackTick % 5 === 0 ? 95 + Math.random() * 25 : Math.random() > 0.6 ? 70 : 0;
            lateralG = Math.round((steering / 180) * 0.95 * 100) / 100;

            anomalyScore = 0.89 + Math.round((Math.random() * 0.09) * 1000) / 1000;
            confidenceMatch = 18.0 + Math.round((Math.random() * 8.0) * 10) / 10;
            threatLevel = 'CRITICAL';

            if (engineStatus === 'SAFE_LIMP_MODE') {
              // Limp-mode governor is actively forcing speed down to <= 20 km/h
              speed = Math.max(12, Math.min(20, 18 + Math.sin(attackTick * 0.2) * 3));
              gear = 'D1';
              rpm = 1350 + Math.round(Math.random() * 150);
              throttle = Math.min(22, throttle); // Throttle restricted by ECU
            } else {
              speed = 76 + Math.sin(attackTick * 0.4) * 12;
              gear = 'D5';
              rpm = 4200 + Math.round(Math.random() * 300);
            }
            break;
          }

          case 'DROWSY_DRIFT': {
            // Long slow drift followed by abrupt jerk
            const phase = tick % 24;
            if (phase > 18) {
              // sudden panic correction
              steering = -55 + Math.random() * 15;
              throttle = 18;
              brake = 42;
              anomalyScore = 0.68;
            } else {
              steering = (phase - 9) * 4.2; // drifting out of lane
              throttle = 28 + Math.sin(tick * 0.05) * 4;
              brake = 0;
              anomalyScore = 0.52 + (phase / 24) * 0.18;
            }
            speed = 58 - (phase > 18 ? 12 : 0);
            gear = 'D4';
            rpm = 2300;
            lateralG = Math.round((steering / 180) * 0.4 * 100) / 100;
            confidenceMatch = Math.max(48, Math.round((1 - anomalyScore) * 100));
            threatLevel = anomalyScore > 0.65 ? 'ELEVATED' : 'NORMAL';
            break;
          }

          case 'VALET_BREACH': {
            steering = Math.sin(tick * 0.3) * 35;
            throttle = Math.min(35, 25 + Math.sin(tick * 0.2) * 10);
            brake = Math.max(0, Math.cos(tick * 0.25) * 18);
            speed = Math.max(12, Math.min(20, 16 + Math.sin(tick * 0.1) * 3));
            gear = 'D1';
            rpm = 1400;
            lateralG = 0.12;
            anomalyScore = 0.72;
            confidenceMatch = 52.0;
            threatLevel = 'ELEVATED';
            break;
          }
        }
      }

      // Add to sliding window telemetry
      const newPoint: TelemetryPoint = {
        id: `t-${tick}`,
        timestamp: now,
        timeFormatted,
        steeringAngle: Math.round(steering * 10) / 10,
        throttlePosition: Math.round(throttle),
        brakePressure: Math.round(brake),
        vehicleSpeed: Math.round(speed),
        rpm,
        gear,
        lateralG,
        anomalyScore: Math.min(1.0, Math.max(0.0, Math.round(anomalyScore * 1000) / 1000)),
        confidenceMatch: Math.min(100, Math.max(0, Math.round(confidenceMatch * 10) / 10)),
        threatLevel,
      };

      setTelemetryHistory((prev) => {
        const next = [...prev, newPoint];
        if (next.length > 55) {
          return next.slice(next.length - 55);
        }
        return next;
      });

      // Update hardware stats with organic live micro-fluctuations
      setHardwareTelemetry((prev) => ({
        ...prev,
        cpuLoadPercent: Math.round((22 + Math.sin(tick * 0.3) * 4 + (anomalyScore > 0.5 ? 8 : 0)) * 10) / 10,
        ramUsageMb: Math.round(218 + Math.sin(tick * 0.1) * 5),
        tempCelsius: Math.round((48.0 + (anomalyScore > 0.5 ? 2.4 : 0) + Math.sin(tick * 0.05) * 0.8) * 10) / 10,
        inferenceLatencyMs: Math.round((8.1 + Math.random() * 0.8) * 10) / 10,
        canRxFrames: prev.canRxFrames + Math.floor(Math.random() * 3) + 2,
        canTxFrames: prev.canTxFrames + Math.floor(Math.random() * 3) + 2,
        canBusLoadPercent: Math.round((30 + (anomalyScore > 0.5 ? 12 : 0) + Math.random() * 4) * 10) / 10,
      }));

      // Generate live scrolling CAN hex frames
      const framePool: Omit<CanRawFrame, 'id' | 'timestamp'>[] = [
        {
          canId: '0x0C4',
          channel: 'SAS_Steering',
          dlc: 8,
          dataHex: `${Math.abs(Math.round(steering)).toString(16).padStart(2, '0').toUpperCase()} 1F 00 ${(tick % 255).toString(16).padStart(2, '0').toUpperCase()} 8A 00 12 FF`,
          decoded: `Ang: ${Math.round(steering)}° | Rate: ${(Math.sin(tick) * 25).toFixed(1)}°/s`,
          isAnomaly: Math.abs(steering) > 90,
        },
        {
          canId: '0x1A0',
          channel: 'ECM_Throttle',
          dlc: 8,
          dataHex: `${Math.round(throttle).toString(16).padStart(2, '0').toUpperCase()} 44 2E ${(rpm & 0xff).toString(16).padStart(2, '0').toUpperCase()} ${((rpm >> 8) & 0xff).toString(16).padStart(2, '0').toUpperCase()} 00 1C 9D`,
          decoded: `Pedal: ${Math.round(throttle)}% | RPM: ${rpm}`,
          isAnomaly: throttle > 85,
        },
        {
          canId: '0x280',
          channel: 'ABS_Hydraulic',
          dlc: 6,
          dataHex: `${Math.round(brake).toString(16).padStart(2, '0').toUpperCase()} 00 ${(speed).toString(16).padStart(2, '0').toUpperCase()} 10 32 AA`,
          decoded: `Press: ${Math.round(brake)} bar | Spd: ${Math.round(speed)} km/h`,
          isAnomaly: brake > 80,
        },
        {
          canId: '0x018',
          channel: 'AURALOCK_SEC',
          dlc: 8,
          dataHex: `${(Math.round(anomalyScore * 100)).toString(16).padStart(2, '0').toUpperCase()} ${engineStatus === 'SAFE_LIMP_MODE' ? 'FF' : '00'} ${mitigationState.hazardLightsActive ? 'CC' : '11'} 4F 9A 02 01 00`,
          decoded: `Anomaly: ${anomalyScore.toFixed(2)} | Limp: ${engineStatus === 'SAFE_LIMP_MODE' ? 'ON' : 'OFF'}`,
          isAnomaly: anomalyScore > 0.65,
        },
      ];

      const selectedRaw = framePool[tick % framePool.length];
      const newRawFrame: CanRawFrame = {
        ...selectedRaw,
        id: `can-${tick}-${Math.random()}`,
        timestamp: timeFormatted,
      };

      setRawCanFrames((prev) => [newRawFrame, ...prev.slice(0, 14)]);
    }, 380);

    return () => clearInterval(interval);
  }, [isPaused, manualControls, activeScenario, engineStatus, mitigationState.hazardLightsActive]);

  return (
    <AuraLockContext.Provider
      value={{
        telemetryHistory,
        currentTelemetry,
        engineStatus,
        activeScenario,
        mitigationState,
        activeProfile,
        profiles,
        hardwareTelemetry,
        greengrassState,
        auditLogs,
        rawCanFrames,
        isMuted,
        isPaused,
        manualControls,
        setEngineStatus,
        triggerScenario,
        selectProfile,
        setManualControls,
        togglePause,
        toggleMute,
        executeManualOverride,
        deployGreengrassOta,
        clearAuditLogs,
        recalibrateBaseline,
        downloadCsvReport,
      }}
    >
      {children}
    </AuraLockContext.Provider>
  );
};

export const useAuraLock = () => {
  const context = useContext(AuraLockContext);
  if (!context) {
    throw new Error('useAuraLock must be used within an AuraLockProvider');
  }
  return context;
};
