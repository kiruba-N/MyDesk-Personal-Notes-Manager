import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

function PasswordInput({
  leftIcon,
  wrapperClassName = "",
  inputClassName = "w-full rounded-lg border border-gray-300 px-4 py-3 pr-12 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100",
  buttonClassName = "absolute right-4 top-1/2 -translate-y-1/2 text-gray-500",
  iconSize = 20,
  toggleAriaLabel = "Toggle password visibility",
  ...inputProps
}) {
  const [showPassword, setShowPassword] = useState(false);

  const toggleButton = (
    <button
      type="button"
      onClick={() => setShowPassword((prev) => !prev)}
      aria-label={toggleAriaLabel}
      className={buttonClassName}
    >
      {showPassword ? <EyeOff size={iconSize} /> : <Eye size={iconSize} />}
    </button>
  );

  if (leftIcon) {
    return (
      <div
        className={
          wrapperClassName ||
          "flex items-center gap-3 rounded-lg border border-slate-200 px-3 focus-within:border-blue-500"
        }
      >
        {leftIcon}
        <input
          {...inputProps}
          type={showPassword ? "text" : "password"}
          className={inputClassName}
        />
        {toggleButton}
      </div>
    );
  }

  return (
    <div className={`relative ${wrapperClassName}`}>
      <input
        {...inputProps}
        type={showPassword ? "text" : "password"}
        className={inputClassName}
      />
      {toggleButton}
    </div>
  );
}

export default PasswordInput;

