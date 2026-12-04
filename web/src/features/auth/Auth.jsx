
/**
 * YardWise Authentication Component
 *
 * TODO:
 * - Implement user registration
 * - Implement user login
 * - Connect to Supabase Auth
 * - Add form validation
 * - Handle authentication errors
 */

const buttonStyle =
  "rounded-md border px-4 py-2.5 text-sm font-medium cursor-pointer hover:opacity-70 focus-visible:outline-2";

const inputStyle =
  "mt-2 block w-full rounded-md border px-3 py-2.5 text-sm";

function InputField({ label, className = "", ...props }) {
  return (
    <label className={`block text-sm font-medium ${className}`}>
      {label}
      <input className={inputStyle} {...props} />
    </label>
  );
}

export default function Auth() {
  return (
    <main class="flex-1 flex items-center justify-center p-6">
      <div class="w-full max-w-[380px]">
        <h1 className="text-3xl text-center font-semibold tracking-tight">
          Login
        </h1>

        {/* Need to code to send POST request to supabase and allow access  */}
        <form action="#" method="POST" class="space-y-5">
          
          <div>
            <label for="email" class="block text-xs font-medium mb-1.5 ml-1">
              Email
            </label>
            <InputField
              type="email"
              id="email"
              name="email"
              required
              class="w-full bg-white border border-neutral-400 rounded-md px-4 py-2 text-sm focus:outline-none focus:border-[#3f523e] focus:ring-1 focus:ring-[#3f523e]"
            />
          </div>

          {/* Need to update to toggle password visibility */}
          <div>
            <label for="password" class="block text-xs font-medium text-neutral-700 mb-1.5 ml-1">
              Password
            </label>
            <div class="relative">
              <InputField
                type="password"
                id="password"
                name="password"
                required
                class="w-full bg-white border border-neutral-400 rounded-md pl-4 pr-10 py-2 text-sm focus:outline-none focus:border-[#3f523e] focus:ring-1 focus:ring-[#3f523e]"
              />
              <button
                type="button"
                aria-label="Toggle password visibility"
                class="absolute inset-y-0 right-3 flex items-center text-neutral-600 hover:text-neutral-900"
              >
              </button>
            </div>
          </div>

          {/* Login button */}
          <div class="pt-1 ">
            <button
              type="submit"
              className={`${buttonStyle}`}
            >
              Log in
            </button>

            <div className="flex felx-wrap gap-2">
              <div>
                Don't have an account? 
              </div>
              <div className="font-bold">
                Sign Up
              </div>
            </div>
          </div>
        </form>
      </div>
    </main>
  );
}
