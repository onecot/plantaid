import { User, Camera } from "lucide-react";

export function ProfilePictureSection({ profileImage, onImageUpload }) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
      <h2 className="text-xl text-gray-900 mb-6">Profile Picture</h2>

      <div className="flex items-center gap-6">
        <div className="relative">
          <div className="w-24 h-24 rounded-full bg-gray-200 overflow-hidden">
            {profileImage ? (
              <img
                src={profileImage}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-green-100">
                <User className="w-12 h-12 text-green-600" />
              </div>
            )}
          </div>
          <label
            htmlFor="profile-upload"
            className="absolute bottom-0 right-0 p-2 bg-green-600 text-white rounded-full cursor-pointer hover:bg-green-700 transition-colors"
          >
            <Camera className="w-4 h-4" />
            <input
              id="profile-upload"
              type="file"
              accept="image/*"
              onChange={onImageUpload}
              className="hidden"
            />
          </label>
        </div>
        <div>
          <p className="text-sm text-gray-600 mb-2">
            Upload a new profile picture. Max size: 5MB
          </p>
          <p className="text-xs text-gray-500">
            Supported formats: JPG, PNG, GIF
          </p>
        </div>
      </div>
    </div>
  );
}
