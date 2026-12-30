from __future__ import annotations

import numpy as np
import sympy as sp
from scipy.integrate import solve_bvp
from scipy.linalg import expm
from scipy.optimize import linear_sum_assignment


def verify_all_reactah_golden_master_invariants() -> dict[str, float]:
    """Complete zero-LLM symbolic + numerical proof-of-work covering Reactah Golden Master invariants."""
    # 1. LQ Causal Diamond BVP
    t, gam, q, T, x0 = sp.symbols("t gam q T x0", positive=True, real=True)
    omega = sp.sqrt(gam**2 + q)
    x_star = x0 * sp.sinh(omega * (T - t)) / sp.sinh(omega * T)
    w_star = sp.diff(x_star, t) + gam * x_star
    lam_star = -w_star
    H_star = sp.simplify(
        sp.Rational(1, 2) * w_star**2
        + sp.Rational(1, 2) * q * x_star**2
        + lam_star * (-gam * x_star + w_star)
    )
    assert sp.simplify(sp.diff(H_star, t)) == 0

    gam_v, q_v, T_v, x0_v = 0.8, 1.5, 1.0, 10.0
    om_v = np.sqrt(gam_v**2 + q_v)
    t_grid = np.linspace(0.0, T_v, 100)
    sol = solve_bvp(
        lambda _, y: np.vstack((-gam_v * y[0] - y[1], -q_v * y[0] + gam_v * y[1])),
        lambda ya, yb: np.array([ya[0] - x0_v, yb[0]]),
        t_grid,
        np.zeros((2, t_grid.size)),
    )
    assert sol.success
    bvp_err = float(np.max(np.abs(sol.y[0] - x0_v * np.sinh(om_v * (T_v - t_grid)) / np.sinh(om_v * T_v))))
    assert bvp_err < 1e-6

    # 2. Graph-Laplacian 4-Worker Sync
    A_sync = np.array([[0, 1, 1, 1], [1, 0, 1, 0], [1, 1, 0, 1], [1, 0, 1, 0]], dtype=np.float64)
    L_sync = np.diag(A_sync.sum(axis=1)) - A_sync
    fiedler = float(np.linalg.eigvalsh(L_sync)[1])
    x_init = np.array([1.0, 0.0, 0.4, 0.6])
    x_t = expm(-L_sync * 3.0) @ x_init
    assert abs(float(np.sum(x_t)) - float(np.sum(x_init))) < 1e-14
    assert float(np.linalg.norm(x_t - np.mean(x_init))) <= np.exp(-fiedler * 3.0) * np.linalg.norm(x_init - np.mean(x_init)) + 1e-14

    # 3. Minimum-Phase Cepstral Phase Recovery
    zeros_mp = np.array([0.65 * np.exp(1j * 0.7), 0.65 * np.exp(-1j * 0.7), -0.45, 0.40])
    h_true = np.poly(zeros_mp).real
    n_fft = 2048
    mag_only = np.abs(np.fft.fft(h_true, n=n_fft))
    c_real = np.fft.ifft(np.log(mag_only)).real
    c_causal = np.zeros(n_fft)
    c_causal[0] = c_real[0]
    c_causal[1 : n_fft // 2] = 2.0 * c_real[1 : n_fft // 2]
    c_causal[n_fft // 2] = c_real[n_fft // 2]
    h_rec = np.fft.ifft(np.exp(np.fft.fft(c_causal))).real
    cepstral_err = float(np.linalg.norm(h_rec[: len(h_true)] - h_true) / np.linalg.norm(h_true))
    assert cepstral_err < 1e-13

    # 4. Gromov-Wasserstein Zero-Energy Alignment
    rng = np.random.default_rng(23)
    n_gw = 12
    X_A = rng.normal(size=(n_gw, 4))
    D_A = np.linalg.norm(X_A[:, None, :] - X_A[None, :, :], axis=2)
    Q_orth, _ = np.linalg.qr(rng.normal(size=(4, 4)))
    P_true = np.eye(n_gw)[rng.permutation(n_gw)]
    X_B = P_true @ (X_A @ Q_orth.T + np.array([2.5, -1.3, 0.8, 4.1]))
    D_B = np.linalg.norm(X_B[:, None, :] - X_B[None, :, :], axis=2)
    _, UA = np.linalg.eigh(D_A)
    _, UB = np.linalg.eigh(D_B)
    r_i, c_i = linear_sum_assignment(np.sum(((UA**2)[:, None, :] - (UB**2)[None, :, :]) ** 2, axis=2))
    P_hat = np.zeros((n_gw, n_gw))
    P_hat[c_i, r_i] = 1.0
    assert np.array_equal(P_hat, P_true)
    Pi = P_hat.T / n_gw
    gw_res = abs(float((np.sum(D_A**2) + np.sum(D_B**2)) / (n_gw**2) - 2.0 * np.trace(D_A @ Pi @ D_B @ Pi.T)))
    assert gw_res < 1e-14

    # 5. Exact Analytical Spring Semigroup Invariance (60Hz == 240Hz == Exact)
    def step_spring(u: float, v: float, dt: float, w: float = 18.0, z: float = 0.78) -> tuple[float, float]:
        wd = w * np.sqrt(1.0 - z * z)
        e = np.exp(-z * w * dt)
        c, s = np.cos(wd * dt), np.sin(wd * dt)
        a_c, b_c = u, (v + z * w * u) / wd
        return float(e * (a_c * c + b_c * s)), float(
            e * ((-z * w * a_c + wd * b_c) * c + (-z * w * b_c - wd * a_c) * s)
        )

    u_60, v_60 = 100.0, 0.0
    for _ in range(60):
        u_60, v_60 = step_spring(u_60, v_60, 1.0 / 60.0)
    u_240, v_240 = 100.0, 0.0
    for _ in range(240):
        u_240, v_240 = step_spring(u_240, v_240, 1.0 / 240.0)
    u_exact, _ = step_spring(100.0, 0.0, 1.0)
    spring_err = max(abs(u_60 - u_exact), abs(u_240 - u_exact))
    assert spring_err < 1e-12

    # 6. Constrained Precision Fusion & Split Conformal Bound
    d = 4
    C = np.array([[1.0, 1.0, 1.0, 1.0]])
    Sigmas = [0.1 * (m @ m.T) + 0.2 * np.eye(d) for m in [rng.normal(size=(d, d)) for _ in range(3)]]
    Sig_u = np.linalg.inv(sum(np.linalg.inv(s) for s in Sigmas))
    S_inv = np.linalg.inv(C @ Sig_u @ C.T)
    P_f = np.eye(d) - Sig_u @ C.T @ S_inv @ C
    Sig_c = Sig_u - Sig_u @ C.T @ S_inv @ C @ Sig_u
    fusion_err = float(np.linalg.norm(P_f @ P_f - P_f, ord="fro"))
    assert fusion_err < 1e-13 and float(np.linalg.norm(C @ Sig_c, ord="fro")) < 1e-13

    n_cal, alpha = 99, sp.Rational(1, 10)
    cov = sp.Rational(sp.ceiling((n_cal + 1) * (1 - alpha)), n_cal + 1)
    assert (1 - alpha) <= cov < (1 - alpha) + sp.Rational(1, n_cal + 1)

    return {
        "bvp_err": bvp_err,
        "cepstral_err": cepstral_err,
        "gw_res": gw_res,
        "spring_err": spring_err,
        "fusion_err": fusion_err,
        "conformal_cov": float(cov),
    }


if __name__ == "__main__":
    r = verify_all_reactah_golden_master_invariants()
    print(
        f"ALL VERIFIED [REACTAH GOLDEN MASTER] | BVP={r['bvp_err']:.2e} | "
        f"Cepstral={r['cepstral_err']:.2e} | GW={r['gw_res']:.2e} | "
        f"Spring={r['spring_err']:.2e} | Fusion={r['fusion_err']:.2e} | "
        f"Conformal={r['conformal_cov']:.2f}"
    )
