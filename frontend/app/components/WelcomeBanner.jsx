export default function WelcomeBanner() {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Welcome back, Nikhil! 👋</h1>
          <p className="text-gray-400 text-sm">
            Let's continue your interview preparation journey.
          </p>
        </div>
        {/* Optional illustration */}
        <div className="hidden md:block w-32 h-24 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-2xl" />
      </div>
    );
  }