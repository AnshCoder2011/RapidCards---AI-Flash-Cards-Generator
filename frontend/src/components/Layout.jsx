import Navbar from "./Navbar";

const Layout = ({ children }) => {
  return (
    <div className="min-h-screen bg-white dark:bg-[#111] text-black dark:text-white transition-all duration-300">
      <Navbar />
      <main className="p-4">{children}</main>
    </div>
  );
};

export default Layout;
