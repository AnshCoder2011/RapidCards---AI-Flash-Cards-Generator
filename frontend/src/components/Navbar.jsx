import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { LogOut, LayoutDashboard, PlusCircle, Upload } from "lucide-react";
import logo from "../assets/RapidCards_logo.png";
import defaultAvatar from "../assets/default_user.jpg";
import { motion, AnimatePresence } from "framer-motion";

export default function Navbar() {
  const { logout, user, setUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef();

  const [previewImage, setPreviewImage] = useState(
    user?.profileImage || defaultAvatar
  );

  useEffect(() => {
    const closeDropdown = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", closeDropdown);
    return () => document.removeEventListener("mousedown", closeDropdown);
  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewImage(reader.result);

      if (setUser) {
        setUser((prev) => ({
          ...prev,
          profileImage: reader.result,
        }));
      }

      // TODO: upload to backend if needed
    };
    reader.readAsDataURL(file);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="w-full fixed top-0 z-50 bg-gray-900 shadow-md p-4 flex justify-between items-center px-8 border-b border-gray-800">
      {/* Logo */}
      <div
        onClick={() => navigate("/")}
        className="flex items-center gap-2 cursor-pointer"
      >
        <img src={logo} alt="RapidCards" className="w-36 h-12 object-contain" />
      </div>

      {/* Nav Items */}
      <div className="flex items-center gap-6">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-white hover:text-purple-400 transition"
        >
          <LayoutDashboard className="w-5 h-5" />
          <span className="text-lg">Dashboard</span>
        </button>

        <button
          onClick={() => navigate("/flashcards/create")}
          className="flex items-center gap-2 text-white hover:text-purple-400 transition"
        >
          <PlusCircle className="w-5 h-5" />
          <span className="text-lg">Create Card</span>
        </button>

        {/* Profile */}
        <div className="relative" ref={profileRef}>
          <img
            src={previewImage}
            alt="Profile"
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="w-10 h-10 rounded-full border-2 border-purple-500 cursor-pointer hover:opacity-90 object-cover"
          />

          <AnimatePresence>
            {isProfileOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -10 }}
                transition={{ duration: 0.25, ease: "easeInOut" }}
                className="absolute right-0 mt-2 w-72 bg-gray-800 text-white rounded-md shadow-lg p-5 z-50 origin-top-right"
              >
                <div className="flex items-center gap-4 border-b border-gray-700 pb-4 mb-4">
                  <img
                    src={previewImage}
                    alt="User Avatar"
                    className="w-14 h-14 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-md font-semibold">
                      {user?.user?.name || "No Name"}
                    </p>
                    <p className="text-sm text-gray-400">
                      {user?.user?.email || "No Email"}
                    </p>
                  </div>
                </div>

                <div className="mb-4">
                  <label
                    htmlFor="profile-upload"
                    className="cursor-pointer flex items-center gap-2 text-purple-400 hover:text-purple-300"
                  >
                    <Upload className="w-5 h-5" />
                    <span>Upload Profile Picture</span>
                  </label>
                  <input
                    type="file"
                    id="profile-upload"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </div>

                <ul className="space-y-3 text-sm">
                  <li className="hover:text-purple-400 cursor-pointer">
                    📂 My Cards
                  </li>
                  <li className="hover:text-purple-400 cursor-pointer">
                    ⚙️ Settings
                  </li>
                  <li className="hover:text-purple-400 cursor-pointer">
                    🧠 AI Generator
                  </li>
                  <li className="hover:text-purple-400 cursor-pointer">
                    ❓ Help Center
                  </li>
                </ul>

                <div className="mt-6">
                  <button
                    onClick={handleLogout}
                    className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded-md transition"
                  >
                    Logout
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </nav>
  );
}
