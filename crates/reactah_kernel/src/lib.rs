#![forbid(unsafe_code)]
#![deny(clippy::unwrap_used, clippy::expect_used, clippy::panic)]

//! Reactah Core Deterministic World-A Kernel (`reactah_kernel`).
//!
//! Implements:
//! - Layer 2: 4-Aspect POCS VRAM Budget Simplex Projection (`project_vram_budget_simplex`)
//! - Layer 8: 23rd Meta-Operator Split Conformal Observer (`ConformalGate`)
//! - Layer 10: Page's CUSUM Martingale Drift Sentinel (`CusumDriftSentinel`)
//! - UI Motion: Exact Closed-Form Analytical Damped Harmonic Oscillator (`advance_spring_exact`)
//!
//! Zero heap allocation on hot paths; zero `.unwrap()`, `.expect()`, or `panic!()`.

/// Explicit kernel error taxonomy — zero silent swallowing or panics.
#[derive(Debug, Clone, PartialEq)]
pub enum KernelError {
    EmptyCalibrationWindow,
    InvalidAlpha(f64),
    InvalidVariance(f64),
    InvalidBudget(f64),
    InvalidSpringParam(f64),
    NonFiniteInput,
    CapacityExceeded { capacity: usize, requested: usize },
}

/// Conformal calibration certificate emitted per generated frame or AI batch.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct ConformalCertificate {
    pub threshold_q_hat: f64,
    pub residual: f64,
    pub accepted: bool,
    pub coverage_lower_bound: f64,
    pub coverage_upper_bound: f64,
}

/// Fixed-capacity ring-buffer Split Conformal Observer (23rd Meta-Operator).
/// Stores calibration residuals strictly on the stack (zero heap churn in hot render loops).
#[derive(Debug, Clone)]
pub struct ConformalGate<const CAP: usize> {
    ring: [f64; CAP],
    scratch: [f64; CAP],
    len: usize,
    cursor: usize,
}

impl<const CAP: usize> ConformalGate<CAP> {
    /// Constructs an empty stack-allocated `ConformalGate`.
    ///
    /// Complexity: Time `O(CAP)`, Space `O(CAP)` stack memory.
    pub fn new() -> Result<Self, KernelError> {
        if CAP == 0 {
            return Err(KernelError::EmptyCalibrationWindow);
        }
        Ok(Self {
            ring: [0.0; CAP],
            scratch: [0.0; CAP],
            len: 0,
            cursor: 0,
        })
    }

    /// Returns the number of calibration residuals currently stored.
    pub fn len(&self) -> usize {
        self.len
    }

    /// Returns true if no calibration residuals have been pushed yet.
    pub fn is_empty(&self) -> bool {
        self.len == 0
    }

    /// Pushes a verified calibration residual into the fixed-capacity ring buffer.
    ///
    /// Complexity: Time `O(1)`, Space `O(1)`.
    pub fn push_calibration(&mut self, residual: f64) -> Result<(), KernelError> {
        if !residual.is_finite() || residual < 0.0 {
            return Err(KernelError::NonFiniteInput);
        }
        self.ring[self.cursor] = residual;
        self.cursor = (self.cursor + 1) % CAP;
        if self.len < CAP {
            self.len += 1;
        }
        Ok(())
    }

    /// Evaluates an unseen AI output residual against the exact finite-sample conformal quantile:
    /// `k = ceil((n + 1) * (1 - alpha))`.
    ///
    /// Complexity: Time `O(N)` expected (`O(N log N)` worst-case), Space `O(1)` auxiliary.
    pub fn certify(
        &mut self,
        test_residual: f64,
        alpha: f64,
    ) -> Result<ConformalCertificate, KernelError> {
        if self.len == 0 {
            return Err(KernelError::EmptyCalibrationWindow);
        }
        if !test_residual.is_finite() || test_residual < 0.0 {
            return Err(KernelError::NonFiniteInput);
        }
        if !alpha.is_finite() || alpha <= 0.0 || alpha >= 1.0 {
            return Err(KernelError::InvalidAlpha(alpha));
        }

        let n = self.len;
        let k_one_based = (((n + 1) as f64) * (1.0 - alpha)).ceil() as usize;
        let k_clamped = k_one_based.clamp(1, n);
        let k_idx = k_clamped - 1;

        self.scratch[..n].copy_from_slice(&self.ring[..n]);
        let (_, nth, _) = self.scratch[..n].select_nth_unstable_by(k_idx, |a, b| a.total_cmp(b));
        let q_hat = *nth;

        let lower = (k_clamped as f64) / ((n + 1) as f64);
        let upper = lower + 1.0 / ((n + 1) as f64);

        Ok(ConformalCertificate {
            threshold_q_hat: q_hat,
            residual: test_residual,
            accepted: test_residual <= q_hat,
            coverage_lower_bound: lower,
            coverage_upper_bound: upper,
        })
    }

    /// Unoptimized reference oracle using full `O(N log N)` sort for differential verification.
    ///
    /// Complexity: Time `O(N log N)`, Space `O(CAP)`.
    pub fn certify_reference_oracle(
        &self,
        test_residual: f64,
        alpha: f64,
    ) -> Result<ConformalCertificate, KernelError> {
        if self.len == 0 {
            return Err(KernelError::EmptyCalibrationWindow);
        }
        if !test_residual.is_finite() || test_residual < 0.0 {
            return Err(KernelError::NonFiniteInput);
        }
        if !alpha.is_finite() || alpha <= 0.0 || alpha >= 1.0 {
            return Err(KernelError::InvalidAlpha(alpha));
        }

        let n = self.len;
        let mut sorted = [0.0; CAP];
        sorted[..n].copy_from_slice(&self.ring[..n]);
        sorted[..n].sort_by(|a, b| a.total_cmp(b));

        let k_one_based = (((n + 1) as f64) * (1.0 - alpha)).ceil() as usize;
        let k_clamped = k_one_based.clamp(1, n);
        let q_hat = sorted[k_clamped - 1];

        let lower = (k_clamped as f64) / ((n + 1) as f64);
        let upper = lower + 1.0 / ((n + 1) as f64);

        Ok(ConformalCertificate {
            threshold_q_hat: q_hat,
            residual: test_residual,
            accepted: test_residual <= q_hat,
            coverage_lower_bound: lower,
            coverage_upper_bound: upper,
        })
    }
}

/// Page's CUSUM Martingale Drift Sentinel (Layer 10).
#[derive(Debug, Clone, Copy)]
pub struct CusumDriftSentinel {
    mu_shift: f64,
    inv_sigma_sq: f64,
    threshold_h: f64,
    stat_s: f64,
}

impl CusumDriftSentinel {
    /// Initializes a CUSUM detector for null `N(0, sigma^2)` -> drift `N(mu_shift, sigma^2)`.
    ///
    /// Complexity: Time `O(1)`, Space `O(1)`.
    pub fn new(mu_shift: f64, sigma: f64, threshold_h: f64) -> Result<Self, KernelError> {
        if !mu_shift.is_finite() || !sigma.is_finite() || !threshold_h.is_finite() {
            return Err(KernelError::NonFiniteInput);
        }
        if sigma <= 0.0 || threshold_h <= 0.0 || mu_shift <= 0.0 {
            return Err(KernelError::InvalidVariance(sigma));
        }
        Ok(Self {
            mu_shift,
            inv_sigma_sq: 1.0 / (sigma * sigma),
            threshold_h,
            stat_s: 0.0,
        })
    }

    /// Consumes one scalar drift residual `x_k` and returns `true` if threshold `h` is crossed.
    ///
    /// Complexity: Time `O(1)`, Space `O(1)`.
    pub fn step(&mut self, residual_x: f64) -> Result<bool, KernelError> {
        if !residual_x.is_finite() {
            return Err(KernelError::NonFiniteInput);
        }
        let ell = (self.mu_shift * residual_x - 0.5 * self.mu_shift * self.mu_shift)
            * self.inv_sigma_sq;
        self.stat_s = (self.stat_s + ell).max(0.0);
        Ok(self.stat_s >= self.threshold_h)
    }

    /// Returns the current cumulative sum statistic `S_k`.
    pub fn stat(&self) -> f64 {
        self.stat_s
    }

    /// Resets sentinel state after `LazarusDaemon` heals the stream.
    ///
    /// Complexity: Time `O(1)`, Space `O(1)`.
    pub fn reset(&mut self) {
        self.stat_s = 0.0;
    }
}

/// Projects a component VRAM allocation vector onto `{x >= 0, sum(x) = budget_mb}`.
///
/// Complexity: Time `O(N log N)`, Space `O(CAP)`.
pub fn project_vram_budget_simplex<const CAP: usize>(
    weights: &[f64],
    budget_mb: f64,
    out: &mut [f64],
) -> Result<(), KernelError> {
    let n = weights.len();
    if n == 0 || n > CAP || out.len() != n {
        return Err(KernelError::CapacityExceeded {
            capacity: CAP,
            requested: n,
        });
    }
    if !budget_mb.is_finite() || budget_mb <= 0.0 {
        return Err(KernelError::InvalidBudget(budget_mb));
    }
    for &w in weights {
        if !w.is_finite() {
            return Err(KernelError::NonFiniteInput);
        }
    }

    let mut u = [0.0; CAP];
    u[..n].copy_from_slice(weights);
    u[..n].sort_by(|a, b| b.total_cmp(a));

    let mut cssv = 0.0;
    let mut rho = 0usize;
    for (j, &val) in u[..n].iter().enumerate() {
        cssv += val;
        let idx = (j + 1) as f64;
        if val - (cssv - budget_mb) / idx > 0.0 {
            rho = j + 1;
        }
    }
    let rho_sum: f64 = u[..rho].iter().sum();
    let theta = (rho_sum - budget_mb) / (rho as f64);

    for (dst, &src) in out.iter_mut().zip(weights.iter()) {
        *dst = (src - theta).max(0.0);
    }
    Ok(())
}

/// Exact closed-form analytical damped harmonic oscillator step (semigroup invariant across 60Hz/120Hz/240Hz).
///
/// Complexity: Time `O(1)`, Space `O(1)`.
pub fn advance_spring_exact(
    u: f64,
    v: f64,
    dt: f64,
    omega0: f64,
    zeta: f64,
) -> Result<(f64, f64), KernelError> {
    if !u.is_finite() || !v.is_finite() || !dt.is_finite() || !omega0.is_finite() || !zeta.is_finite() {
        return Err(KernelError::NonFiniteInput);
    }
    if dt < 0.0 || omega0 <= 0.0 || zeta < 0.0 {
        return Err(KernelError::InvalidSpringParam(omega0));
    }
    let decay = (-zeta * omega0 * dt).exp();
    if (zeta - 1.0).abs() < 1e-4 {
        let b = v + omega0 * u;
        let u_next = decay * (u + b * dt);
        let v_next = decay * (b - omega0 * (u + b * dt));
        return Ok((u_next, v_next));
    }
    if zeta < 1.0 {
        let wd = omega0 * (1.0 - zeta * zeta).sqrt();
        let b = (v + zeta * omega0 * u) / wd;
        let c = (wd * dt).cos();
        let s = (wd * dt).sin();
        let u_next = decay * (u * c + b * s);
        let v_next = decay * ((-zeta * omega0 * u + wd * b) * c + (-zeta * omega0 * b - wd * u) * s);
        return Ok((u_next, v_next));
    }
    let a = omega0 * (zeta * zeta - 1.0).sqrt();
    let b = (v + zeta * omega0 * u) / a;
    let ch = (a * dt).cosh();
    let sh = (a * dt).sinh();
    let u_next = decay * (u * ch + b * sh);
    let v_next = decay * ((-zeta * omega0 * u + a * b) * ch + (-zeta * omega0 * b + a * u) * sh);
    Ok((u_next, v_next))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn differential_verify_conformal_and_simplex() -> Result<(), KernelError> {
        let mut gate = ConformalGate::<64>::new()?;
        let mut seed: u64 = 23_9772_4872;
        for _ in 0..64 {
            seed = seed
                .wrapping_mul(6364136223846793005)
                .wrapping_add(1442695040888963407);
            let u = ((seed >> 11) as f64) / ((1u64 << 53) as f64);
            let heavy_tail = 1.0 / (u + 0.05) - 0.95;
            gate.push_calibration(heavy_tail.abs())?;
        }

        for alpha in [0.05, 0.10, 0.20] {
            for probe in [0.1, 1.5, 5.0, 12.0] {
                let fast = gate.certify(probe, alpha)?;
                let oracle = gate.certify_reference_oracle(probe, alpha)?;
                assert_eq!(fast, oracle);
            }
        }

        let raw = [1800.0, -50.0, 4200.0, 900.0];
        let budget = 6144.0;
        let mut p1 = [0.0; 4];
        let mut p2 = [0.0; 4];
        project_vram_budget_simplex::<16>(&raw, budget, &mut p1)?;
        project_vram_budget_simplex::<16>(&p1, budget, &mut p2)?;

        let sum_p1: f64 = p1.iter().sum();
        assert!((sum_p1 - budget).abs() < 1e-9);
        for (a, b) in p1.iter().zip(p2.iter()) {
            assert!(*a >= 0.0);
            assert!((*a - *b).abs() < 1e-11);
        }

        let mut cusum = CusumDriftSentinel::new(0.8, 1.0, 6.0)?;
        let mut triggered = false;
        for _ in 0..40 {
            if cusum.step(1.2)? {
                triggered = true;
                break;
            }
        }
        assert!(triggered);
        assert!(cusum.stat() >= 6.0);
        cusum.reset();
        assert_eq!(cusum.stat(), 0.0);
        Ok(())
    }

    #[test]
    fn verify_exact_spring_semigroup_invariance() -> Result<(), KernelError> {
        let (mut u60, mut v60) = (100.0, 0.0);
        for _ in 0..60 {
            (u60, v60) = advance_spring_exact(u60, v60, 1.0 / 60.0, 18.0, 0.78)?;
        }
        let (mut u240, mut v240) = (100.0, 0.0);
        for _ in 0..240 {
            (u240, v240) = advance_spring_exact(u240, v240, 1.0 / 240.0, 18.0, 0.78)?;
        }
        let (u_exact, _) = advance_spring_exact(100.0, 0.0, 1.0, 18.0, 0.78)?;
        assert!((u60 - u_exact).abs() < 1e-11);
        assert!((u240 - u_exact).abs() < 1e-11);
        Ok(())
    }
}
