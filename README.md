# AuraLock — Continuous Driver Authentication via Edge Behavioral Biometrics

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-black?style=for-the-badge&logo=vercel)](https://auralock-driver-biometrics.vercel.app)

**AuraLock** is an edge-native, zero-trust automotive cybersecurity system that continuously verifies the driver behind the wheel using behavioral biometrics. Instead of relying solely on entry-point authentication (smart key fobs, UWB, or digital keys), AuraLock turns every driver's unique driving style into a living password by monitoring real-time CAN bus telemetry—with **zero new hardware** and **zero cloud dependency**.

> **Live Interactive Dashboard:** [https://auralock-driver-biometrics.vercel.app](https://auralock-driver-biometrics.vercel.app) *(No login required)*

---

## The Problem
Modern vehicle security stops at the door. With relay attacks, key cloning, and physical fob theft on the rise, once an unauthorized user starts the engine, traditional systems blindly trust them.
- **Entry-Only Security:** Smart keys, UWB digital keys, and phone apps only protect ignition entry.
- **Cloud Limitations:** Cloud-based monitoring fails in tunnels, rural areas, and network dead zones while introducing high latency and data privacy risks.
- **Hardware & Privacy Trade-offs:** In-cabin cameras raise privacy concerns and can be defeated by masks or low light; specialized ECG steering sensors add high OEM hardware costs.

---

## How AuraLock Works
AuraLock runs a lightweight, INT8-quantized **TensorFlow Lite** anomaly detection model directly on the vehicle's edge hardware (simulated via Raspberry Pi / automotive ECU).

1. **Behavioral Fingerprint:** Continuously extracts time-series features from existing CAN bus signals—**steering angle curves, brake pressure, and throttle/acceleration transients**.
2. **Ultra-Low-Latency Edge Inference:** Runs 100% locally in **~8.6 ms** (well under a 45 ms SLA) with **5-frame moving consensus** temporal smoothing to prevent false positives.
3. **Privacy-First & Offline:** All biometric data stays inside the vehicle. Zero cloud connectivity is required for authentication.
4. **Safe Anomaly Mitigation:** Detects unauthorized driving deviations in real time to trigger alerts, 2FA PIN verification, or a safe lockdown sequence.
5. **OTA Ready:** Pure software layer designed for over-the-air model updates via **AWS IoT Greengrass**.

---

## Key Dashboard Features (Try It Live)
Open the [Live Demo](https://auralock-driver-biometrics.vercel.app) to test the system in seconds:
- **Cockpit Monitor:** Real-time synchronized CAN bus waveforms (`500 kbps` stream), speed, powertrain RPM, ECU state, match confidence, and anomaly index.
- **One-Click Scenario Injection:** Toggle between **Scenario A (Authorized)**, **Scenario B (Critical Threat / Hijack)**, **Scenario C (Behavioral Drift)**, and **Scenario D (Policy Violation)** to watch the edge anomaly detector react in real time.
- **Driver Biometrics:** Switch driver profiles and inspect the behavioral fingerprint radar chart.
- **Threat Sandbox:** Inject custom telemetry deviations and observe live threshold responses.
- **Edge & Greengrass Hub:** Monitor simulated ECU hardware stats (CPU, RAM, inference latency) and OTA model versioning.
- **Audit Trail:** Searchable forensic log of security events and CAN broadcasts.

---

## Competitor Benchmarking

| Aspect | Digital Keys | Cabin Cameras (DMS) | ECG Steering Sensors | **AuraLock** |
| :--- | :---: | :---: | :---: | :---: |
| **Post-Entry Auth** | No | Partial | Yes | **Yes — Continuous** |
| **New Hardware** | No | Yes (IR Cams) | Yes (Steering) | **None (Software Only)** |
| **Privacy Risk** | Low | High | Medium | **Minimal (100% Local)** |
| **Works Offline** | Limited | Yes | Yes | **Yes** |
| **Defeated By** | Stolen phone/fob | Mask / low light | Gloves | **Hard (Behavioral)** |
| **OEM Cost** | Medium | High | Very High | **Software Only (OTA)** |

---

## Tech Stack
- **Edge AI & ML:** Python, TensorFlow / TensorFlow Lite (INT8 quantization, `<5 MB` target model)
- **Hardware / Edge Simulation:** Raspberry Pi (simulating an automotive ECU via `socketcan`)
- **Monitoring Dashboard:** React.js, TypeScript, Vite, Tailwind CSS
- **Cloud / OTA Updates:** AWS IoT Greengrass

---

## Run Locally

```bash
# 1. Clone the repository
git clone [https://github.com/swathi16072005/AuraLock---Driver-Biometrics.git](https://github.com/swathi16072005/AuraLock---Driver-Biometrics.git)
cd AuraLock---Driver-Biometrics

# 2. Install dependencies
npm install --legacy-peer-deps

# 3. Start the development server
npm run dev
