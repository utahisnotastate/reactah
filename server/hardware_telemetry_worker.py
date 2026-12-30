from __future__ import annotations

import struct
import time
from collections import deque
from dataclasses import dataclass
from typing import Union

import numpy as np


@dataclass(frozen=True, slots=True)
class Ok:
    value: object


@dataclass(frozen=True, slots=True)
class Err:
    error: str


Result = Union[Ok, Err]


@dataclass(frozen=True, slots=True)
class CoreS3RingFrame:
    seq: int
    timestamp_ms: int
    i2c_port_a_mv: float
    entropy_whitened_u32: int
    crc16_valid: bool


def crc16_ccitt(data: bytes, poly: int = 0x1021, init: int = 0xFFFF) -> int:
    """Deterministic CRC16-CCITT (FALSE) checksum. Time: O(B), Space: O(1)."""
    crc = init
    for byte in data:
        crc ^= byte << 8
        for _ in range(8):
            crc = ((crc << 1) ^ poly) & 0xFFFF if (crc & 0x8000) else (crc << 1) & 0xFFFF
    return crc


class WorldAHardwareBridge:
    """Read-only World-A hardware ring buffer for M5Stack CoreS3 Port A I2C (G2/G1, 3.3V)
    + receive-only Nooelec NESDR SMArt v5 (100 kHz - 1.75 GHz).
    """

    def __init__(self, com_port: str = "COM5", baud: int = 115_200, ring_cap: int = 256) -> None:
        self.com_port = com_port
        self.baud = baud
        self._ring: deque[CoreS3RingFrame] = deque(maxlen=ring_cap)

    def ingest_framed_packet(self, raw_packet: bytes) -> Result:
        """Parses a 14-byte framed telemetry packet: `<I (seq), H (mV), I (entropy), H (reserved), H (crc16)>`.

        Complexity: Time O(1), Space O(1).
        """
        if len(raw_packet) != 14:
            return Err(f"Expected 14-byte hardware frame, received {len(raw_packet)} bytes.")
        payload, wire_crc = raw_packet[:12], struct.unpack("<H", raw_packet[12:14])[0]
        calc_crc = crc16_ccitt(payload)
        if calc_crc != wire_crc:
            return Err(f"CRC16 mismatch: wire=0x{wire_crc:04X} != calc=0x{calc_crc:04X}")

        seq, rail_mv, entropy_u32, _ = struct.unpack("<IHIH", payload)
        frame = CoreS3RingFrame(
            seq=seq,
            timestamp_ms=int(time.time() * 1000),
            i2c_port_a_mv=float(rail_mv),
            entropy_whitened_u32=entropy_u32,
            crc16_valid=True,
        )
        self._ring.append(frame)
        return Ok(frame)

    def latest_frame(self) -> CoreS3RingFrame | None:
        return self._ring[-1] if self._ring else None

    def summarize_nesdr_noise_floor(self, iq_samples: np.ndarray, fft_size: int = 1024) -> Result:
        """Computes Welch median PSD noise floor from receive-only Nooelec NESDR SMArt v5 IQ samples.

        Complexity: Time O(N log(fft_size)), Space O(fft_size).
        """
        if iq_samples.ndim != 1 or iq_samples.size < fft_size:
            return Err("Insufficient NESDR IQ samples for FFT window.")
        if not np.all(np.isfinite(iq_samples)):
            return Err("Non-finite IQ sample encountered.")

        window = np.hanning(fft_size)
        spec = np.fft.fftshift(np.fft.fft(iq_samples[:fft_size] * window))
        psd_db = 10.0 * np.log10(np.maximum(np.abs(spec) ** 2 / (fft_size * np.sum(window**2)), 1e-18))
        return Ok(
            {
                "device": "Nooelec_NESDR_SMArt_v5_0.5PPM",
                "median_noise_floor_dbfs": float(np.median(psd_db)),
                "peak_bin_dbfs": float(np.max(psd_db)),
                "dynamic_range_db": float(np.max(psd_db) - np.median(psd_db)),
            }
        )


def run_hardware_bridge_audit() -> None:
    bridge = WorldAHardwareBridge()
    payload = struct.pack("<IHIH", 1, 3305, 0xA55A2323, 0)
    wire = payload + struct.pack("<H", crc16_ccitt(payload))
    res = bridge.ingest_framed_packet(wire)
    assert isinstance(res, Ok) and isinstance(res.value, CoreS3RingFrame)
    assert res.value.i2c_port_a_mv == 3305.0 and res.value.crc16_valid

    bad_wire = payload + struct.pack("<H", crc16_ccitt(payload) ^ 0x00FF)
    bad_res = bridge.ingest_framed_packet(bad_wire)
    assert isinstance(bad_res, Err)

    rng = np.random.default_rng(23)
    iq = (rng.normal(size=2048) + 1j * rng.normal(size=2048)) * 0.01
    sdr_res = bridge.summarize_nesdr_noise_floor(iq)
    assert isinstance(sdr_res, Ok) and isinstance(sdr_res.value, dict)
    assert sdr_res.value["median_noise_floor_dbfs"] < -30.0


if __name__ == "__main__":
    run_hardware_bridge_audit()
    print("VERIFIED | CoreS3 CRC16 Ring Buffer PASS | NESDR SMArt v5 PSD Audit PASS")
