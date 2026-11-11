"use client";

import { useState, useEffect, use } from "react";
import Image from "next/image";
import Link from "next/link";
import TopBar from "@/components/TopBar";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingActions from "@/components/FloatingActions";
import FeatureNewsletterSection from "@/components/FeatureNewsletterSection";
import { fetchBlogPostBySlug, BlogPost } from "@/utils/adminApi";

export default function BlogPostDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);

  const [isScrolled, setIsScrolled] = useState(false);
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);

  // Comment Form state
  const [commentName, setCommentName] = useState("");
  const [commentText, setCommentText] = useState("");
  const [commentSubmitted, setCommentSubmitted] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener("scroll", handleScroll);

    const loadPost = async () => {
      setLoading(true);
      const data = await fetchBlogPostBySlug(slug);
      setPost(data);
      setLoading(false);
    };

    loadPost();

    return () => window.removeEventListener("scroll", handleScroll);
  }, [slug]);

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCommentSubmitted(true);
    setTimeout(() => {
      setCommentSubmitted(false);
      setCommentName("");
      setCommentText("");
    }, 4000);
  };

  return (
    <main className="min-h-screen flex flex-col bg-white">
      {/* Dynamic Header */}
      <header className="fixed top-0 left-0 right-0 z-50 w-full transition-all duration-300">
        <div
          className={`transition-all duration-300 overflow-hidden ${
            isScrolled ? "max-h-0 opacity-0" : "max-h-12 opacity-100"
          }`}
        >
          <TopBar />
        </div>
        <Navbar cartCount={0} isScrolled={isScrolled} />
      </header>

      {/* Hero Banner Section */}
      <section className="relative overflow-hidden bg-[#0c1826] pt-36 pb-20 sm:pt-44 sm:pb-28">
        <div className="absolute inset-0 z-0">
          <Image
            src="https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=2000&q=80"
            alt="Blog Detail Background"
            fill
            priority
            className="object-cover object-center opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0c1826]/90 via-[#0c1826]/80 to-[#0c1826]" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          {post?.category && (
            <span className="inline-block px-3.5 py-1.5 rounded-full bg-[#f58220] text-white text-[11px] font-extrabold uppercase tracking-widest shadow-md">
              {post.category}
            </span>
          )}

          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
            {loading ? "Loading Article..." : post ? post.title : "Article Not Found"}
          </h1>

          {/* Post Author & Date Meta */}
          {post && (
            <div className="flex items-center justify-center gap-6 text-xs sm:text-sm font-semibold text-white/80">
              <span className="flex items-center gap-1.5">
                <span className="text-[#f58220]">👤</span> {post.author}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <span className="text-[#f58220]">📅</span> {post.published_date}
              </span>
            </div>
          )}

          {/* Breadcrumbs */}
          <div className="flex items-center justify-center gap-2 text-xs font-semibold text-white/70 uppercase tracking-wider pt-2">
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <span className="text-[#f58220]">•</span>
            <Link href="/blog" className="hover:text-white transition-colors">
              Blog
            </Link>
            <span className="text-[#f58220]">•</span>
            <span className="text-[#f58220] font-bold">Article</span>
          </div>
        </div>
      </section>

      {/* Main Article Detail Section */}
      <section className="py-16 sm:py-20 bg-[#f8fafc] text-slate-800 flex-1">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {loading ? (
            <div className="py-20 text-center text-slate-400 font-extrabold text-sm uppercase tracking-wider">
              Loading article contents...
            </div>
          ) : !post ? (
            <div className="py-20 text-center space-y-4">
              <h2 className="text-2xl font-black text-slate-900">Article Not Found</h2>
              <p className="text-xs text-slate-500">
                The requested blog post could not be found or may have been unpublished.
              </p>
              <Link
                href="/blog"
                className="inline-block px-6 py-3 rounded-2xl bg-[#f58220] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-orange-500/20"
              >
                ← Back to Blog
              </Link>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Back to Blog Button */}
              <div>
                <Link
                  href="/blog"
                  className="inline-flex items-center gap-2 text-xs font-extrabold text-[#f58220] hover:text-[#ea580c] uppercase tracking-wider transition-colors"
                >
                  <span>← Back to All Articles</span>
                </Link>
              </div>

              {/* Main Article Container */}
              <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 overflow-hidden">
                {/* Featured Image */}
                <div className="relative aspect-[16/9] w-full bg-slate-100">
                  <Image
                    src={post.image || "/images/about-experience.png"}
                    alt={post.title}
                    fill
                    priority
                    className="object-cover"
                  />
                </div>

                {/* Article Body Content */}
                <div className="p-6 sm:p-10 space-y-6">
                  {/* Excerpt Summary Box */}
                  <div className="p-4 rounded-2xl bg-orange-50/70 border border-orange-200 text-slate-800 font-extrabold text-xs sm:text-sm leading-relaxed">
                    💡 {post.excerpt}
                  </div>

                  {/* Render Body Paragraphs */}
                  <div className="prose prose-slate max-w-none text-slate-700 text-sm sm:text-base leading-relaxed space-y-4">
                    {post.content.split("\n\n").map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                  </div>

                  {/* Social Share Footer Bar */}
                  <div className="pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
                    <span className="text-xs font-black text-slate-400 uppercase tracking-wider">
                      SHARE THIS ARTICLE
                    </span>
                    <div className="flex items-center gap-2">
                      <button className="px-3.5 py-1.5 rounded-xl bg-blue-50 text-blue-600 border border-blue-200 font-extrabold text-xs uppercase hover:bg-blue-100 transition-colors cursor-pointer">
                        Facebook
                      </button>
                      <button className="px-3.5 py-1.5 rounded-xl bg-sky-50 text-sky-600 border border-sky-200 font-extrabold text-xs uppercase hover:bg-sky-100 transition-colors cursor-pointer">
                        Twitter / X
                      </button>
                      <button className="px-3.5 py-1.5 rounded-xl bg-slate-100 text-slate-700 border border-slate-200 font-extrabold text-xs uppercase hover:bg-slate-200 transition-colors cursor-pointer">
                        Copy Link
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Leave a Comment Form */}
              <div className="rounded-3xl bg-white shadow-xl border border-slate-200/80 p-6 sm:p-8 space-y-4">
                <h3 className="text-lg font-black text-[#101e2e]">Leave a Comment</h3>
                <p className="text-xs text-slate-500">
                  Join the discussion. Your email address will not be published.
                </p>

                {commentSubmitted ? (
                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-center font-bold text-xs">
                    ✓ Thank you! Your comment has been submitted for moderation.
                  </div>
                ) : (
                  <form onSubmit={handleCommentSubmit} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Your Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Enter your name"
                        value={commentName}
                        onChange={(e) => setCommentName(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none focus:bg-white focus:ring-2 focus:ring-[#f58220]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Comment <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        required
                        rows={4}
                        placeholder="Write your comment here..."
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium outline-none focus:bg-white focus:ring-2 focus:ring-[#f58220]"
                      />
                    </div>

                    <button
                      type="submit"
                      className="px-6 py-3 rounded-2xl bg-gradient-to-r from-[#f58220] to-[#ea580c] text-white font-extrabold text-xs uppercase tracking-wider shadow-md cursor-pointer"
                    >
                      Post Comment
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Newsletter */}
      <FeatureNewsletterSection />

      {/* Footer */}
      <Footer />

      {/* Floating Action Hub */}
      <FloatingActions />
    </main>
  );
}
