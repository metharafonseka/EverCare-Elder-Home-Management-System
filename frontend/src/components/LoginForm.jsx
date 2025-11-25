import React, { useState } from "react";
import { EnvelopeIcon, LockClosedIcon } from "@heroicons/react/24/outline";
import { Link } from "react-router-dom";

const LoginForm = ({ handleLogin, buttonText }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const onSubmit = (e) => {
    e.preventDefault();
    handleLogin(email, password);
  };

  return (
    <form
      onSubmit={onSubmit}
      className="max-w-md w-full mx-auto bg-white p-8 rounded-2xl shadow-2xl space-y-6"
    >
      <div className="relative">
        <EnvelopeIcon className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition duration-150"
          required
        />
      </div>
      <div className="relative">
        <LockClosedIcon className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition duration-150"
          required
        />
      </div>
      <div className="space-y-2">
        <button
          type="submit"
          className="w-full px-4 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold rounded-md hover:from-green-700 hover:to-emerald-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition duration-150"
        >
          {buttonText}
        </button>
        <div className="text-center">
          <Link
            to="/forgot-password"
            className="text-sm font-medium text-green-600 hover:text-green-700 transition duration-150"
          >
            Forgot Password?
          </Link>
        </div>
      </div>
    </form>
  );
};

export default LoginForm;