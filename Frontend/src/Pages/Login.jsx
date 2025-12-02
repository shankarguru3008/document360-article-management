// Login component that validates user credentials and manages authentication
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../style.css";
import { loginUser } from "../Services/ClientService";

const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[A-Za-z]{2,}$/;
const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,25}$/;

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const [showEmailTip, setShowEmailTip] = useState(false);
  const [showPasswordTip, setShowPasswordTip] = useState(false);

  const [backendError, setBackendError] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    if (!email) setEmailError("");
    else if (!emailRegex.test(email))
      setEmailError("Please enter a valid business email address.");
    else setEmailError("");
  }, [email]);

  useEffect(() => {
    if (!password) setPasswordError("");
    else if (!passwordRegex.test(password))
      setPasswordError("Password does not meet the required criteria.");
    else setPasswordError("");
  }, [password]);

  const handleLogin = async (e) => {
    e.preventDefault();

    setBackendError("");
    setLoading(true);

    const result = await loginUser(email, password);

    if (result.success) {
      if (result.data?.token) {
        sessionStorage.setItem("a_t", result.data.token);
      }

      setSuccessMessage("Login Successful!");

      setTimeout(() => {
        setSuccessMessage("");
        navigate("/articles");
      }, 2000);
    } else {
      setBackendError(result.message);
    }

    setLoading(false);
  };

  return (
    <div className="table-wrapper">
      <table className="login-table">
        <tbody>
          <tr>
            <td>
              <div className="login-container">
                <h2>Login</h2>

                <form onSubmit={handleLogin}>
                  
                  {/* EMAIL */}
                  <div className="input-group">
                    <label>
                      Email{" "}
                      <span
                        className="info-icon"
                        onMouseEnter={() => !loading && setShowEmailTip(true)}
                        onMouseLeave={() => setShowEmailTip(false)}
                      >
                        ⓘ
                      </span>
                    </label>

                    {showEmailTip && !loading && (
                      <div className="tooltip-header">
                        Eg: <strong>john.doe@business.com</strong>
                      </div>
                    )}

                    <input
                      type="text"
                      value={email}
                      disabled={loading}
                      onChange={(e) => setEmail(e.target.value)}
                      className={emailError ? "invalid" : ""}
                    />

                    {emailError && <p className="error-text">{emailError}</p>}
                  </div>

                  {/* PASSWORD */}
                  <div className="input-group">
                    <label>
                      Password{" "}
                      <span
                        className="info-icon"
                        onMouseEnter={() =>
                          !loading && setShowPasswordTip(true)
                        }
                        onMouseLeave={() => setShowPasswordTip(false)}
                      >
                        ⓘ
                      </span>
                    </label>

                    {showPasswordTip && !loading && (
                      <div className="tooltip-header">
                        <ul className="password-list">
                          <li>8–25 characters</li>
                          <li>1 uppercase letter</li>
                          <li>1 lowercase letter</li>
                          <li>1 number</li>
                          <li>1 special character</li>
                        </ul>
                      </div>
                    )}

                    <input
                      type="password"
                      value={password}
                      disabled={loading}
                      onChange={(e) => setPassword(e.target.value)}
                      className={passwordError ? "invalid" : ""}
                    />

                    {passwordError && (
                      <p className="error-text">{passwordError}</p>
                    )}

                    {backendError && (
                      <p className="error-text">{backendError}</p>
                    )}
                  </div>

                  {/* LOGIN BUTTON */}
                  <button
                    type="submit"
                    disabled={
                      loading ||
                      emailError ||
                      passwordError ||
                      !email ||
                      !password
                    }
                    className="login-btn"
                  >
                    {loading ? "Logging in..." : "Login"}
                  </button>
                </form>

                {/* REGISTER LINK */}
                <p className="register-text">
                  New User?{" "}
                  <span
                    onClick={() => !loading && navigate("/register")}
                    className="register-link"
                    style={{
                      opacity: loading ? 0.5 : 1,
                      pointerEvents: loading ? "none" : "auto",
                    }}
                  >
                    Register here
                  </span>
                </p>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      {/* SUCCESS MESSAGE */}
      {successMessage && (
        <div className="floating-success">{successMessage}</div>
      )}
    </div>
  );
}