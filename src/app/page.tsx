import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-pink-600 to-orange-500">
      <div className="min-h-screen bg-black/20 flex items-center justify-center">
        <main className="max-w-4xl mx-auto px-6 py-12 text-center">
          {/* Hero Section */}
          <div className="mb-12">
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
              Instagram Stories
            </h1>
            <p className="text-xl md:text-2xl text-white/90 mb-8 max-w-2xl mx-auto">
              Experience the exact Instagram Stories UI with tap navigation, progress bars,
              view tracking, and responsive design.
            </p>
          </div>

          {/* Feature Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 text-white">
              <div className="text-3xl mb-3">👆</div>
              <h3 className="text-lg font-semibold mb-2">Tap Navigation</h3>
              <p className="text-sm text-white/80">
                Tap left/right or use swipe gestures to navigate through stories
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 text-white">
              <div className="text-3xl mb-3">📊</div>
              <h3 className="text-lg font-semibold mb-2">Progress Tracking</h3>
              <p className="text-sm text-white/80">
                Visual progress bars and view tracking with session storage
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 text-white">
              <div className="text-3xl mb-3">📱</div>
              <h3 className="text-lg font-semibold mb-2">Responsive Design</h3>
              <p className="text-sm text-white/80">
                Perfect on mobile, tablet, and desktop with Instagram-like UI
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              href="/stories"
              className="bg-white text-purple-600 px-8 py-4 rounded-full font-semibold text-lg hover:bg-gray-100 transition-colors shadow-lg"
            >
              View All Stories
            </Link>
            <Link
              href="/stories/demo"
              className="bg-transparent border-2 border-white text-white px-8 py-4 rounded-full font-semibold text-lg hover:bg-white/10 transition-colors"
            >
              Try Demo
            </Link>
          </div>

          {/* Technical Details */}
          <div className="mt-16 bg-white/5 backdrop-blur-sm rounded-lg p-8">
            <h2 className="text-2xl font-bold text-white mb-6">Built With Modern Tech</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-white/80">
              <div className="text-center">
                <div className="font-semibold">Next.js 14+</div>
                <div className="text-sm">App Router & SSR</div>
              </div>
              <div className="text-center">
                <div className="font-semibold">TypeScript</div>
                <div className="text-sm">Type Safety</div>
              </div>
              <div className="text-center">
                <div className="font-semibold">Tailwind CSS</div>
                <div className="text-sm">Responsive Design</div>
              </div>
              <div className="text-center">
                <div className="font-semibold">Session Storage</div>
                <div className="text-sm">View Tracking</div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-12 text-white/60 text-sm">
            <p>Complete Instagram Stories clone with all features implemented</p>
          </div>
        </main>
      </div>
    </div>
  );
}
