'use client';

export default function Footer() {
    return (
        <footer className="bg-gradient-to-r from-gray-900 to-gray-800 text-white py-8">
            <div className="max-w-6xl mx-auto px-5">
                <div className="flex flex-col items-center gap-6">
                    {/* Social Links */}
                    <div className="flex gap-4">
                        <a
                            href="https://github.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-yellow-400 hover:text-black transition-all duration-300"
                        >
                            <i className="fab fa-github text-lg"></i>
                        </a>
                        <a
                            href="https://linkedin.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-yellow-400 hover:text-black transition-all duration-300"
                        >
                            <i className="fab fa-linkedin-in text-lg"></i>
                        </a>
                        <a
                            href="https://twitter.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-yellow-400 hover:text-black transition-all duration-300"
                        >
                            <i className="fab fa-twitter text-lg"></i>
                        </a>
                    </div>

                    {/* Credit Section */}
                    <div className="text-center">
                        <p className="text-gray-300">
                            Made with <span className="text-red-500 animate-pulse">❤️</span> by{' '}
                            <span className="text-yellow-400 font-semibold">Ayush Kumar Pandey</span>
                        </p>
                    </div>

                    {/* Copyright */}
                    <p className="text-gray-400 text-sm">
                        © {new Date().getFullYear()} GatePass System
                    </p>
                </div>
            </div>
        </footer>
    );
}
