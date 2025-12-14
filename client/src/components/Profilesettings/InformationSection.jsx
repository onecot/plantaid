import { User, Mail, Save, Loader2 } from "lucide-react";

export function ProfileInformationSection({
  displayName,
  setDisplayName,
  email,
  errors,
  isSaving,
  onSave,
}) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
      <h2 className="text-xl text-gray-900 mb-6">Profile Information</h2>

      <div className="space-y-6">
        {/* Display Name */}
        <div>
          <label className="block text-sm text-gray-700 mb-2">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4" />
              Display Name
            </div>
          </label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none ${errors.displayName ? "border-red-500" : "border-gray-300"
              }`}
            placeholder="Enter your display name"
          />
          {errors.displayName && (
            <p className="text-sm text-red-600 mt-1">{errors.displayName}</p>
          )}
        </div>

        {/* Email (Read-only) */}
        <div>
          <label className="block text-sm text-gray-700 mb-2">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4" />
              Email Address
            </div>
          </label>
          <input
            type="email"
            value={email}
            disabled
            className="w-full px-4 py-2 border border-gray-200 rounded-lg bg-gray-100 text-gray-500 cursor-not-allowed"
            placeholder="your@email.com"
          />
          <p className="text-xs text-gray-500 mt-1">
            Email address cannot be changed at this time.
          </p>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            onClick={onSave}
            disabled={isSaving}
            className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Save Changes
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
