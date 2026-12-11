import React from "react";
import "./../../public/styles.css";
import { useNavigate } from "react-router-dom";
import { useContext } from "react";
import { UserContext } from "../context/userContext";
import axios from "axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  changeEmailSchema,
  changePasswordSchema,
} from "../../../shared/index.js";

function Settings() {
  const queryClient = useQueryClient();

  const { user, loadingUser, logout } = useContext(UserContext);
  const navigate = useNavigate();

  const {
    register: registerEmail,
    handleSubmit: handleSubmitEmail,
    formState: { errors: emailErrors },
    reset: resetEmailForm,
    setError: setEmailError,
    clearErrors: clearEmailErrors,
  } = useForm({
    resolver: zodResolver(changeEmailSchema),
    defaultValues: {
      newEmail: "",
      password: "",
    },
  });

  const {
    register: registerPassword,
    handleSubmit: handleSubmitPassword,
    formState: { errors: passwordErrors },
    reset: resetPasswordForm,
    setError: setPasswordError,
    clearErrors: clearPasswordErrors,
  } = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      newPassword: "",
      password: "",
    },
  });

  const { mutate: updateEmailMutation } = useMutation({
    mutationFn: async ({ newEmail, password }) => {
      const response = await axios.put(
        "/api/user/email",
        {
          newEmail,
          password,
        },
        {
          withCredentials: true,
        }
      );
      return response.data;
    },
    onSuccess: () => {
      alert("Email changed successfully!");
      resetEmailForm();
      queryClient.invalidateQueries({ queryKey: ["user"] });
    },
    onError: (err) => {
      const responseData = err.response?.data;

      if (responseData?.errors) {
        Object.keys(responseData.errors).forEach((field) => {
          const serverMessage = Array.isArray(responseData.errors[field])
            ? responseData.errors[field][0]
            : responseData.errors[field];

          setEmailError(field, {
            type: "server",
            message: serverMessage,
          });
        });
      } else {
        setEmailError("root", {
          type: "server",
          message: responseData?.message || "Error during email change",
        });
      }
    },
  });

  const { mutate: updatePasswordMutation } = useMutation({
    mutationFn: async ({ oldPassword, newPassword }) => {
      const response = await axios.put(
        "/api/user/password",
        {
          oldPassword,
          newPassword,
        },
        {
          withCredentials: true,
        }
      );
      return response.data;
    },
    onSuccess: () => {
      alert("Password changed successfully!");
      resetPasswordForm();
      queryClient.invalidateQueries({ queryKey: ["user"] });
    },

    onError: (err) => {
      const responseData = err.response?.data;

      if (responseData?.errors) {
        Object.keys(responseData.errors).forEach((field) => {
          const serverMessage = Array.isArray(responseData.errors[field])
            ? responseData.errors[field][0]
            : responseData.errors[field];

          setPasswordError(field, {
            type: "server",
            message: serverMessage,
          });
        });
      } else {
        setPasswordError("root", {
          type: "server",
          message: responseData?.message || "Error during password change",
        });
      }
    },
  });

  const { mutate: deleteAccountMutation } = useMutation({
    mutationFn: async () => {
      const response = await axios.delete("/api/user", {
        withCredentials: true,
      });
      return response.data;
    },
    onSuccess: () => {
      alert(`Your account: ${user.email} was successfully deleted.`);
      logout();
      navigate("/");
    },
  });

  const onUpdateEmailSubmit = (data) => {
    updateEmailMutation({
      password: data.password,
      newEmail: data.newEmail,
    });
  };

  const onUpdatePasswordSubmit = (data) => {
    updatePasswordMutation({
      oldPassword: data.oldPassword,
      newPassword: data.newPassword,
    });
  };

  async function deleteAccount() {
    if (
      !window.confirm(`Are you sure you want to delete ${user.email} account?`)
    )
      return;

    deleteAccountMutation();
  }

  const handlePasswordChange = (fieldName) => {
    if (passwordErrors[fieldName]) clearPasswordErrors(fieldName);
    if (passwordErrors.root) clearPasswordErrors("root");
  };

  const handleEmailChange = (fieldName) => {
    if (emailErrors[fieldName]) clearEmailErrors(fieldName);
    if (emailErrors.root) clearEmailErrors("root");
  };

  if (loadingUser) return null;

  return (
    <div className="settings-container">
      <h2 className="settings-title">
        <i className="fas fa-user-cog"></i> Account Settings
      </h2>

      <div className="settings-card">
        <h4>
          <i className="fas fa-info-circle"></i> Account info
        </h4>
        <p>
          <strong>added at: </strong>
          <span id="created">
            {new Date(user.created_at).toLocaleString("pl-PL")}
          </span>
        </p>
        <p>
          <strong>modified: </strong>
          <span id="updated">
            {new Date(user.updated_at).toLocaleString("pl-PL")}
          </span>
        </p>
      </div>

      <div className="settings-card">
        <h4>
          <i className="fas fa-envelope"></i> Change Email
        </h4>
        <form
          id="email-update"
          onSubmit={handleSubmitEmail(onUpdateEmailSubmit)}
        >
          <div className="settings-group">
            <label>New Email</label>
            <input
              type="email"
              id="new-email"
              autoComplete="new-email"
              {...registerEmail("newEmail", {
                onChange: () => {
                  handleEmailChange("newEmail");
                },
              })}
            />
            {emailErrors.newEmail && (
              <span className="error-text, field-error">
                {emailErrors.newEmail.message}
              </span>
            )}
          </div>

          <div className="settings-group">
            <label>Confirm Password</label>
            <input
              type="password"
              id="pass-confirm"
              autoComplete="current-password"
              {...registerEmail("password", {
                onChange: () => {
                  handleEmailChange("password");
                },
              })}
            />
            {emailErrors.password && (
              <span className="error-text. field-error">
                {emailErrors.password.message}
              </span>
            )}
          </div>

          {emailErrors.root && (
            <div className="error-alert, root-error">
              {emailErrors.root.message}
            </div>
          )}

          <button type="submit" className="btn-primary-custom">
            Change Email
          </button>
        </form>
      </div>

      <div className="settings-card">
        <h4>
          <i className="fas fa-key"></i> Change Password
        </h4>
        <form
          id="pass-update"
          onSubmit={handleSubmitPassword(onUpdatePasswordSubmit)}
        >
          <input
            type="text"
            name="username"
            value={user.email}
            autoComplete="username"
            style={{ display: "none" }}
            readOnly
          />

          <div className="settings-group">
            <label>Current Password</label>
            <input
              type="password"
              id="pass-old"
              autoComplete="current-password"
              {...registerPassword("oldPassword", {
                onChange: () => {
                  handlePasswordChange("oldPassword");
                },
              })}
            />
            {passwordErrors.oldPassword && (
              <span className="error-text, field-error">
                {passwordErrors.oldPassword.message}
              </span>
            )}
          </div>

          <div className="settings-group">
            <label>New Password</label>
            <input
              type="password"
              id="pass-new"
              autoComplete="new-password"
              {...registerPassword("newPassword", {
                onChange: () => {
                  handlePasswordChange("newPassword");
                },
              })}
            />

            {passwordErrors.newPassword && (
              <span className="error-text, field-error">
                {passwordErrors.newPassword.message}
              </span>
            )}
          </div>

          {passwordErrors.root && (
            <div className="error-alert, root-error">
              {passwordErrors.root.message}
            </div>
          )}

          <button type="submit" className="btn-primary-custom">
            Change Password
          </button>
        </form>
      </div>

      <div className="settings-card">
        <h4>
          <i className="fas fa-exclamation-triangle, warning-icon"></i> 
          Delete Account
        </h4>
        <p className="warning-text">
          Deleting your account is permanent. You will lose all your entries.
        </p>
        <button
          type="button"
          className="btn-danger-custom"
          onClick={deleteAccount}
        >
          Delete Account
        </button>
      </div>

      <button className="btn-back" onClick={() => navigate("/entries")}>
        <i className="fas fa-arrow-left"></i> Back to Entries
      </button>
    </div>
  );
}

export default Settings;
