"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { fetchBlogPosts, BlogPost } from "@/utils/adminApi";

export default function BlogSection() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPosts = async () => {
      setLoading(true);
      const allPosts = await fetchBlogPosts();
      setPosts(allPosts.filter((p) => p.is_published));
      setLoading(false);
    };

    loadPosts();
  }, []);

  // Dynamically extract all unique categories from live published articles
  const categories = [
    "ALL",
    ...Array.from(new Set(posts.map((p) => p.category).filter(Boolean))),
  ];

  const filteredPosts = posts.filter((post) => {
    const matchesCategory =
      selectedCategory === "ALL" || post.category === selectedCategory;
    const matchesSearch =
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <section id="blog" className="py-20 lg:py-28 bg-white text-slate-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-[#f58220] text-xs sm:text-sm font-bold tracking-[0.2em] uppercase inline-block">
            OUR NEWS &amp; BLOG
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-black text-[#101e2e] tracking-tight leading-tight">
            Discover latest news and articles
          </h2>
        </div>

        {/* Filter Bar & Search Input */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 max-w-4xl mx-auto">
          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-[#f58220] text-white shadow-md shadow-orange-500/20"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Bar */}
          <div className="relative w-full sm:w-64 shrink-0">
            <input
              type="text"
              placeholder="Search articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 outline-none focus:ring-2 focus:ring-[#f58220] focus:bg-white"
            />
            <svg
              className="w-4 h-4 text-slate-400 absolute left-3 top-2.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* Blog Posts Grid */}
        {loading ? (
          <div className="py-20 text-center text-slate-400 font-extrabold text-xs uppercase tracking-wider">
            Loading blog articles...
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="py-20 text-center text-slate-400 font-extrabold text-xs uppercase tracking-wider">
            No matching blog articles found.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredPosts.map((post) => (
              <div
                key={post.id}
                className="rounded-[28px] bg-[#fcfdfe] border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 flex flex-col justify-between"
              >
                <div>
                  {/* Post Image Container */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                    <Image
                      src={post.image || "/images/about-experience.png"}
                      alt={post.title}
                      fill
                      className="object-cover transition-transform duration-500 hover:scale-105"
                    />
                    {/* Date Badge */}
                    <div className="absolute top-4 left-4 z-10">
                      <span className="inline-block px-3.5 py-1.5 rounded-lg bg-[#f58220] text-white text-[11px] font-extrabold tracking-wider uppercase shadow-md">
                        {post.published_date}
                      </span>
                    </div>

                    {/* Category Badge */}
                    <div className="absolute bottom-4 left-4 z-10">
                      <span className="inline-block px-2.5 py-1 rounded-md bg-[#0c1826]/80 backdrop-blur-xs text-white text-[10px] font-extrabold uppercase tracking-wider">
                        {post.category}
                      </span>
                    </div>
                  </div>

                  {/* Post Body */}
                  <div className="p-6">
                    {/* Meta Information */}
                    <div className="flex items-center gap-5 text-xs font-medium text-slate-500 mb-3">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[#f58220]">💬</span>
                        <span>{post.comments_count || 0}</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className="text-[#f58220]">👤</span>
                        <span>{post.author}</span>
                      </div>
                    </div>

                    {/* Title */}
                    <h3 className="text-base sm:text-lg font-bold text-[#101e2e] leading-snug hover:text-[#f58220] transition-colors mb-3">
                      <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                    </h3>

                    {/* Excerpt */}
                    <p className="text-xs text-slate-500 leading-relaxed mb-6 line-clamp-2">
                      {post.excerpt}
                    </p>

                    {/* Border Divider */}
                    <div className="border-t border-slate-100 pt-4">
                      <Link
                        href={`/blog/${post.slug}`}
                        className="inline-flex items-center gap-2 text-[#f58220] hover:text-[#e06d10] text-xs font-bold tracking-wider uppercase transition-colors group"
                      >
                        <span>READ MORE</span>
                        <svg
                          className="w-4 h-4 transition-transform group-hover:translate-x-1"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2.5}
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M14 5l7 7m0 0l-7 7m7-7H3"
                          />
                        </svg>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
