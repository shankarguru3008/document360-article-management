// Handles user registration form and validation
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../style.css";
import { registerClient } from "../Services/ClientService";

const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[A-Za-z]{2,}$/;
const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,25}$/;

export default function Registration() {
  const navigate = useNavigate();

  // Form fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accessToken, setAccessToken] = useState("");

  // Validation errors
  const [nameError, setNameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [tokenError, setTokenError] = useState("");

  // UI state
  const [showPasswordTip, setShowPasswordTip] = useState(false);
  const [backendError, setBackendError] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  // Validates form before submission
  const isFormValid =
    name.trim() &&
    emailRegex.test(email) &&
    passwordRegex.test(password) &&
    accessToken.trim();

  const validateName = (value) => {
    setNameError(value.trim() ? "" : "Name is required");
  };

  const validateEmail = (value) => {
    if (!value.trim()) setEmailError("Email is required");
    else if (!emailRegex.test(value))
      setEmailError("Enter a valid business email");
    else setEmailError("");
  };

  const validatePassword = (value) => {
    if (!value.trim()) setPasswordError("Password is required");
    else if (!passwordRegex.test(value))
      setPasswordError("Password format is incorrect");
    else setPasswordError("");
  };

  const validateToken = (value) => {
    setTokenError(value.trim() ? "" : "Access token is required");
  };

  // Calls backend to register user
  const handleRegistration = async (e) => {
    e.preventDefault();
    if (!isFormValid) return;

    setBackendError("");
    setLoading(true);

    const result = await registerClient({
      name,
      email,
      password,
      accessToken,
    });

    if (result.success) {
      setSuccessMessage("Registration Successful!");
      setTimeout(() => {
        setSuccessMessage("");
        navigate("/login");
      }, 1500);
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
                <h2>Register</h2>

                <form onSubmit={handleRegistration}>

                  {/* Name */}
                  <div className="input-group">
                    <label>
                      Name <span className="red-star">*</span>
                    </label>
                    <input
                      type="text"
                      disabled={loading}
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        validateName(e.target.value);
                      }}
                      className={nameError ? "invalid" : ""}
                    />
                    {nameError && <p className="error-text">{nameError}</p>}
                  </div>

                  {/* Email */}
                  <div className="input-group">
                    <label>
                      Email <span className="red-star">*</span>
                    </label>
                    <input
                      type="text"
                      disabled={loading}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        validateEmail(e.target.value);
                      }}
                      className={emailError ? "invalid" : ""}
                    />
                    {emailError && <p className="error-text">{emailError}</p>}
                  </div>

                  {/* Password */}
                  <div className="input-group">
                    <label>
                      Password <span className="red-star">*</span>{" "}
                      <span
                        className="info-icon"
                        onMouseEnter={() => !loading && setShowPasswordTip(true)}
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
                      disabled={loading}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        validatePassword(e.target.value);
                      }}
                      className={passwordError ? "invalid" : ""}
                    />
                    {passwordError && (
                      <p className="error-text">{passwordError}</p>
                    )}
                  </div>

                  {/* Access Token */}
                  <div className="input-group">
                    <label>
                      Access Token <span className="red-star">*</span>
                    </label>
                    <input
                      type="text"
                      disabled={loading}
                      value={accessToken}
                      onChange={(e) => {
                        setAccessToken(e.target.value);
                        validateToken(e.target.value);
                      }}
                      className={tokenError ? "invalid" : ""}
                    />
                    {tokenError && <p className="error-text">{tokenError}</p>}
                  </div>

                  {/* Backend Error */}
                  {backendError && (
                    <p className="error-text">{backendError}</p>
                  )}

                  {/* Register */}
                  <button
                    type="submit"
                    disabled={loading || !isFormValid}
                    className="login-btn"
                  >
                    {loading ? "Registering..." : "Register"}
                  </button>
                </form>

                {/* Login Link */}
                <p className="register-text">
                  Already have an account?{" "}
                  <span
                    onClick={() => !loading && navigate("/login")}
                    className="register-link"
                  >
                    Login
                  </span>
                </p>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      {/* Success Message */}
      {successMessage && (
        <div className="floating-success">{successMessage}</div>
      )}
    </div>
  );
}