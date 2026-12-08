import { NotebookPen, Copyright } from "lucide-react";

function AuthSplitLayout({ title, subtitle, centerClassName = "", children }) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white">
      {/* LEFT SIDE - AUTH FORM */}
      <div className="flex flex-col px-8 py-8 sm:px-16 lg:px-20">
        {/* Logo */}
        <div className="flex items-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600">
            <NotebookPen className="text-white" size={24} />
          </div>

          <h1 className="ml-4 text-2xl font-bold text-black">
            MyDesk
          </h1>
        </div>

        {/* Form Container */}
        <div className={`flex flex-1 items-center justify-center ${centerClassName}`.trim()}>
          <div className="w-full max-w-md">
            <h2 className="mb-2 text-3xl font-bold text-gray-900">
              {title}
            </h2>

            <p className="mb-8 text-gray-500">
              {subtitle}
            </p>

            {children}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center text-sm text-gray-500">
          <Copyright size={15} />
          <p className="ml-1">
            2026 MyDesk. A personal workspace for your notes.
          </p>
        </div>
      </div>

      {/* RIGHT SIDE - INFORMATION */}
      <div className="hidden items-center justify-center bg-blue-50 p-12 lg:flex">
        <div className="max-w-lg">
          <h2 className="mb-5 text-4xl font-medium leading-tight text-gray-900">
            A quiet place for your notes and your account.
          </h2>

          <p className="mb-10 text-lg text-gray-600">
            Capture ideas, keep track of tasks and manage your profile
            - all from one simple workspace.
          </p>

          {/* Feature Cards */}
          <div>
            <div className="mr-10 rounded-xl border border-blue-100 bg-white p-6 shadow-sm">
              <h3 className="mb-2 font-semibold text-gray-900">
                Easy Note Management
              </h3>

              <p className="text-sm text-gray-500">
                Create, edit and organize your notes easily.
              </p>
            </div>

            <div className="ml-10 mt-4 rounded-xl border border-blue-100 bg-white p-6 shadow-sm">
              <h3 className="mb-2 font-semibold text-gray-900">
                Everything in One Place
              </h3>

              <p className="text-sm text-gray-500">
                Keep your important information accessible.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuthSplitLayout;

